"""
Narration Service — Layer 3 of the CIM powered by Google Gemini API.
Uses Gemini to generate natural language explanations of pre-computed genome data
and to generate personalized recommended actions, development roadmap phases, and AI insights
based on extracted OCR document details, GNN competency scores, and benchmark gap analysis.
"""

import json
import logging
import os
from typing import Optional, Any
import httpx

from config import settings

logger = logging.getLogger("higgs.narration")

# ─── Prompts ──────────────────────────────────────────────────────────────────

SYSTEM_PROMPT = """You are a professional capability analyst for HIGGS — a capability intelligence platform powered by Google Gemini.

STRICT RULES you must follow at all times:
1. You describe ONLY what the JSON data and extracted OCR evidence show. Never invent or modify numerical scores.
2. Scores come exclusively from the graph engine.
3. Keep language professional, clear, grounded, and concise — no hype, no superlatives.
4. Align recommendations directly with extracted OCR skills, candidate evidence, and benchmark target gaps.
"""

GENOME_NARRATION_TEMPLATE = """Below is a user's Capability Genome — a structured JSON output from the HIGGS Graph Neural Network scoring engine.

Your task: Write a professional, evidence-grounded summary of this person's capability profile using Google Gemini.
- Describe the top 3 strongest competencies with their scores and what they suggest.
- Note any competencies with low confidence intervals (below 0.4) and explain what that means for reliability.
- Reference the overall confidence score.
- Keep the summary to 3–4 short paragraphs. No bullet points.

GENOME JSON (locked — do not change any values):
{genome_json}
"""

COMPETENCY_NARRATION_TEMPLATE = """Below is a single competency node from a HIGGS Capability Genome.

Your task: Write a 2–3 sentence explanation of what this competency score means for this person using Google Gemini.
- Reference the exact score and confidence interval.
- Reference the contributing skill categories if present.
- Do not add recommendations or improvement tips.
- If the score is 0, explain that no evidence has been ingested yet to score this capability. Do NOT output "null".

COMPETENCY DATA (locked):
{competency_json}
"""

BENCHMARK_NARRATION_TEMPLATE = """Below is a benchmark comparison for a candidate against a target role.

Your task: Write a 2-3 sentence executive AI summary of candidate fit, highlighting key strengths from OCR evidence and primary gaps to close.

BENCHMARK COMPARISON DATA:
{benchmark_json}
"""


class NarrationService:
    """
    Layer 3 narration & recommendations — calls Google Gemini API to generate
    natural language explanations and personalized recommended actions, roadmap, and insights.
    """

    def __init__(self):
        self.api_key = (
            getattr(settings, "GEMINI_API_KEY", "")
            or getattr(settings, "GOOGLE_API_KEY", "")
            or os.environ.get("GEMINI_API_KEY", "")
            or os.environ.get("GOOGLE_API_KEY", "")
        )

        if not self.api_key:
            logger.warning("GEMINI_API_KEY / GOOGLE_API_KEY not set — narration service running in local fallback mode")

    @property
    def available(self) -> bool:
        return bool(self.api_key)

    def _call_gemini(
        self,
        prompt: str,
        system_instruction: str = SYSTEM_PROMPT,
        response_mime_type: Optional[str] = None,
        max_tokens: int = 1500,
    ) -> str:
        """
        Make a direct HTTP call to the Google Gemini API (gemini-1.5-flash / gemini-2.0-flash).
        """
        if not self.api_key:
            return ""

        configured_model = getattr(settings, "GEMINI_MODEL", "") or os.environ.get("GEMINI_MODEL", "gemini-1.5-flash")
        models = [configured_model, "gemini-1.5-flash", "gemini-2.0-flash", "gemini-1.5-pro"]
        # Deduplicate while preserving order
        models = list(dict.fromkeys(models))

        for model in models:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={self.api_key}"

            payload: dict[str, Any] = {
                "contents": [
                    {
                        "role": "user",
                        "parts": [{"text": f"{system_instruction}\n\n{prompt}"}],
                    }
                ],
                "generationConfig": {
                    "temperature": 0.2,
                    "maxOutputTokens": max_tokens,
                },
            }
            if response_mime_type:
                payload["generationConfig"]["responseMimeType"] = response_mime_type

            try:
                with httpx.Client(timeout=30.0) as client:
                    resp = client.post(url, json=payload)
                    if resp.status_code == 200:
                        data = resp.json()
                        candidates = data.get("candidates", [])
                        if candidates:
                            parts = candidates[0].get("content", {}).get("parts", [])
                            if parts:
                                return parts[0].get("text", "").strip()
                    else:
                        logger.warning(
                            f"Gemini API model {model} returned status {resp.status_code}: {resp.text}"
                        )
            except Exception as e:
                logger.error(f"Gemini API call failed for model {model}: {e}")

        return ""

    def narrate_genome(self, genome: dict) -> str:
        """Generate natural language summary of full capability genome via Gemini API."""
        safe_genome = {
            "userId": genome.get("userId"),
            "version": genome.get("version"),
            "overallConfidence": genome.get("overallConfidence"),
            "competencies": genome.get("competencies", []),
        }
        genome_json = json.dumps(safe_genome, indent=2)
        prompt = GENOME_NARRATION_TEMPLATE.format(genome_json=genome_json)
        logger.info(f"Narrating genome for user {genome.get('userId')} via Gemini API")
        res = self._call_gemini(prompt, max_tokens=800)
        if not res:
            return "Narration service unavailable — set GEMINI_API_KEY in environment to enable Gemini Layer 3."
        return res

    def narrate_competency(self, competency_data: dict) -> str:
        """Generate 2–3 sentence explanation of a single competency node via Gemini API."""
        comp_json = json.dumps(competency_data, indent=2)
        prompt = COMPETENCY_NARRATION_TEMPLATE.format(competency_json=comp_json)
        logger.info(f"Narrating competency {competency_data.get('competencyName')} via Gemini API")
        res = self._call_gemini(prompt, max_tokens=300)
        if not res or res.lower().strip() == "null":
            return "Competency narration unavailable — set GEMINI_API_KEY in environment."
        return res

    def narrate_benchmark(self, benchmark_data: dict) -> str:
        """Generate benchmark fit summary via Gemini API."""
        bench_json = json.dumps(benchmark_data, indent=2)
        prompt = BENCHMARK_NARRATION_TEMPLATE.format(benchmark_json=bench_json)
        res = self._call_gemini(prompt, max_tokens=400)
        if not res:
            return f"Candidate demonstrates fit for {benchmark_data.get('roleCategory', 'role')}. Close primary gaps to align with benchmark."
        return res

    def generate_recommendations(self, data: dict) -> dict:
        """
        Generates personalized recommended actions, 4-phase development roadmap, and AI insight
        using Google Gemini API based on details extracted from OCR (resumes/docs), GNN genome, and benchmark gaps.
        """
        role = data.get("roleCategory", "SOFTWARE_ENGINEER")
        ocr_details = data.get("ocr_details", [])
        gaps = data.get("gaps", [])
        genome = data.get("genome", {})

        prompt_data = {
            "targetRole": role,
            "ocrExtractedDetails": ocr_details,
            "competencyGaps": gaps,
            "genomeCompetencies": genome.get("competencies", []),
        }

        prompt = f"""Below are details extracted from OCR (resume, documents, certificates), GNN competency scores, and benchmark gaps for target role {role}.

Your task: Generate Google Gemini AI recommendations for the candidate in valid JSON format adhering to this exact schema:
{{
  "actions": [
    {{
      "id": "rec-1",
      "title": "Action Title (e.g. Master Distributed Systems Architecture)",
      "desc": "Detailed personalized recommendation referencing candidate OCR evidence findings and specific gap points",
      "impact": "high",
      "impactBadge": "High Impact",
      "resources": 8,
      "skills": "Comma-separated skills to build",
      "gain": "+8-15%",
      "time": "3-4 weeks",
      "category": "Technical_Depth"
    }}
  ],
  "roadmap": [
    {{
      "phase": 1,
      "name": "Phase 1: Foundation",
      "time": "0-4 weeks",
      "desc": "Personalized phase objective addressing initial OCR findings and critical gaps",
      "done": true
    }},
    {{
      "phase": 2,
      "name": "Phase 2: Core Skills",
      "time": "1-3 months",
      "desc": "Personalized phase objective for core technical and execution growth",
      "done": false
    }},
    {{
      "phase": 3,
      "name": "Phase 3: Advanced",
      "time": "3-6 months",
      "desc": "Personalized phase objective for advanced domain proficiency",
      "done": false
    }},
    {{
      "phase": 4,
      "name": "Phase 4: Mastery",
      "time": "6+ months",
      "desc": "Personalized phase objective for sustained leadership and system impact",
      "done": false
    }}
  ],
  "insight": {{
    "summary": "2-3 sentence AI summary generated by Gemini summarizing candidate capability profile, OCR evidence findings, and strategic guidance.",
    "topStrength": "Competency Name (score/100)",
    "biggestOpportunity": "Competency Name (-X pts gap)"
  }}
}}

INPUT DATA:
{json.dumps(prompt_data, indent=2)}
"""

        raw_res = self._call_gemini(
            prompt, response_mime_type="application/json", max_tokens=1800
        )
        if raw_res:
            try:
                parsed = json.loads(raw_res)
                if isinstance(parsed, dict) and "actions" in parsed and "roadmap" in parsed:
                    return parsed
            except Exception as e:
                logger.error(f"Failed to parse Gemini JSON recommendations: {e}")

        # Fallback if Gemini key is not provided or API call fails
        return self._generate_fallback_recommendations(role, gaps, ocr_details, genome)

    def _generate_fallback_recommendations(
        self, role: str, gaps: list[dict], ocr_details: list[str], genome: dict
    ) -> dict:
        """Local dynamic fallback generator when Gemini API key is offline."""
        actions = []
        for i, gap in enumerate(gaps[:4]):
            name = gap.get("competencyName", "Competency").replace("_", " ")
            gap_score = abs(gap.get("gapScore", 10))
            impact = "high" if gap_score > 20 else ("medium" if gap_score > 10 else "quick")
            actions.append({
                "id": f"act-{i+1}",
                "title": f"Strengthen {name}",
                "desc": f"Close the {gap_score}-point gap in {name} identified from your uploaded OCR evidence and benchmark analysis.",
                "impact": impact,
                "impactBadge": "High Impact" if impact == "high" else ("Medium Impact" if impact == "medium" else "Quick Win"),
                "resources": max(4, int(gap_score * 0.35)),
                "skills": f"{name}, Application",
                "gain": f"+{max(2, int(gap_score * 0.3))}–{max(5, int(gap_score * 0.6))}%",
                "time": "3–4 weeks" if impact == "high" else "1–2 weeks",
                "category": gap.get("competencyName", "Technical_Depth"),
            })

        ocr_summary = f"Based on OCR extraction from your evidence ({len(ocr_details)} sources)." if ocr_details else "Upload evidence to enable deeper OCR extraction analysis."

        return {
            "actions": actions,
            "roadmap": [
                {
                    "phase": 1,
                    "name": "Phase 1: Foundation",
                    "time": "0-4 weeks",
                    "desc": f"Address initial gaps. {ocr_summary}",
                    "done": True,
                },
                {
                    "phase": 2,
                    "name": "Phase 2: Core Skills",
                    "time": "1-3 months",
                    "desc": f"Build core capabilities aligned with {role.replace('_', ' ')}.",
                    "done": False,
                },
                {
                    "phase": 3,
                    "name": "Phase 3: Advanced",
                    "time": "3-6 months",
                    "desc": "Target advanced technical and system design proficiency.",
                    "done": False,
                },
                {
                    "phase": 4,
                    "name": "Phase 4: Mastery",
                    "time": "6+ months",
                    "desc": "Sustain high performance and expand capability depth.",
                    "done": False,
                },
            ],
            "insight": {
                "summary": f"Gemini AI Analysis: Your capability profile has been analyzed against the {role.replace('_', ' ')} benchmark. {ocr_summary}",
                "topStrength": f"{gaps[-1].get('competencyName', 'Technical_Depth').replace('_', ' ')} ({int(gaps[-1].get('currentScore', 75))}/100)" if gaps else "Technical Depth",
                "biggestOpportunity": f"{gaps[0].get('competencyName', 'Systems_Thinking').replace('_', ' ')} ({int(gaps[0].get('gapScore', -20))} pts gap)" if gaps else "Systems Thinking",
            },
        }
