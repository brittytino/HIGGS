"""
Narration Service — Layer 3 of the CIM.
Uses the Claude API to generate natural language explanations of
pre-computed genome data. Claude is strictly constrained to describe
what the graph already shows — it cannot invent or modify scores.
"""

import json
import logging
from typing import Optional

from config import settings

logger = logging.getLogger("higgs.narration")

# ─── Optional Anthropic import ────────────────────────────────────────────────
try:
    import anthropic
    _ANTHROPIC_AVAILABLE = True
except ImportError:
    anthropic = None
    _ANTHROPIC_AVAILABLE = False

# ─── Prompts ──────────────────────────────────────────────────────────────────

SYSTEM_PROMPT = """You are a professional capability analyst for HIGGS — a capability intelligence platform.

STRICT RULES you must follow at all times:
1. You describe ONLY what the JSON data shows. Never invent, infer, or estimate scores beyond the data.
2. You NEVER generate, modify, or suggest a score. Scores come exclusively from the graph engine.
3. If the data is sparse, you say so clearly rather than filling in gaps.
4. Keep language professional, clear, and grounded — no hype, no superlatives.
5. Always cite specific competency names and their scores from the JSON when making statements.
6. Do not add recommendations, advice, or improvement plans unless specifically asked.
"""

GENOME_NARRATION_TEMPLATE = """Below is a user's Capability Genome — a structured JSON output from the HIGGS Graph Neural Network scoring engine.

Your task: Write a professional, evidence-grounded summary of this person's capability profile.
- Describe the top 3 strongest competencies with their scores and what they suggest.
- Note any competencies with low confidence intervals (below 0.4) and explain what that means for reliability.
- Reference the overall confidence score.
- Keep the summary to 3–4 short paragraphs. No bullet points.

GENOME JSON (locked — do not change any values):
{genome_json}
"""

COMPETENCY_NARRATION_TEMPLATE = """Below is a single competency node from a HIGGS Capability Genome.

Your task: Write a 2–3 sentence explanation of what this competency score means for this person.
- Reference the exact score and confidence interval.
- Reference the contributing skill categories if present.
- Do not add recommendations or improvement tips.

COMPETENCY DATA (locked):
{competency_json}
"""


class NarrationService:
    """
    Layer 3 narration — calls Claude to describe pre-computed genome JSON.
    Never passes scoring authority to the LLM.
    """

    def __init__(self):
        self._client: Optional[object] = None

        if not _ANTHROPIC_AVAILABLE:
            logger.warning("anthropic SDK not installed — narration service unavailable")
            return

        if not settings.ANTHROPIC_API_KEY:
            logger.warning("ANTHROPIC_API_KEY not set — narration service unavailable")
            return

        try:
            self._client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
            logger.info("Claude narration service initialised (claude-3-5-sonnet)")
        except Exception as e:
            logger.error(f"Failed to initialise Anthropic client: {e}")

    @property
    def available(self) -> bool:
        return self._client is not None

    def _call_claude(self, user_message: str, max_tokens: int = 600) -> str:
        """
        Make a single Claude API call.
        Returns the text response or an error string (never raises).
        """
        if not self._client:
            return "Narration service unavailable — check ANTHROPIC_API_KEY configuration."

        try:
            message = self._client.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=max_tokens,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": user_message}],
            )
            return message.content[0].text.strip()
        except Exception as e:
            logger.error(f"Claude API call failed: {e}")
            return f"Narration temporarily unavailable: {str(e)}"

    def narrate_genome(self, genome: dict) -> str:
        """
        Generate a natural language summary of the full capability genome.
        The genome dict is serialised to JSON and locked in the prompt.
        """
        # Strip any fields the LLM doesn't need (keep only scoring data)
        safe_genome = {
            "userId": genome.get("userId"),
            "version": genome.get("version"),
            "overallConfidence": genome.get("overallConfidence"),
            "competencies": genome.get("competencies", []),
        }
        genome_json = json.dumps(safe_genome, indent=2)
        prompt = GENOME_NARRATION_TEMPLATE.format(genome_json=genome_json)
        logger.info(f"Narrating genome for user {genome.get('userId')}")
        return self._call_claude(prompt, max_tokens=700)

    def narrate_competency(self, competency_data: dict) -> str:
        """
        Generate a 2–3 sentence explanation of a single competency node.
        """
        comp_json = json.dumps(competency_data, indent=2)
        prompt = COMPETENCY_NARRATION_TEMPLATE.format(competency_json=comp_json)
        logger.info(f"Narrating competency: {competency_data.get('competencyName')}")
        return self._call_claude(prompt, max_tokens=250)
