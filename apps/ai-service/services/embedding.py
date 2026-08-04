"""
Embedding Service — Layer 1 code understanding.
Uses sentence-transformers to embed text/code contexts.
Includes skill similarity matching against the HIGGS ontology.
"""

import logging
from typing import Optional

logger = logging.getLogger("higgs.embedding")

try:
    from sentence_transformers import SentenceTransformer
    import numpy as np
    _LIBS_AVAILABLE = True
except Exception:
    SentenceTransformer = None
    np = None
    _LIBS_AVAILABLE = False

# ─── HIGGS skill ontology — pre-defined skill descriptors for similarity match ─
# Each entry: (ontologyRef, skillName, category, description_text_for_embedding)
SKILL_ONTOLOGY_DESCRIPTORS = [
    # Technical depth
    ("skill:technical:python", "Python Programming", "Technical_Depth",
     "python programming language machine learning data science scripting automation"),
    ("skill:technical:javascript", "JavaScript / TypeScript", "Technical_Depth",
     "javascript typescript frontend backend web development node react"),
    ("skill:technical:systems_design", "System Design", "Technical_Depth",
     "distributed systems scalability architecture microservices databases"),
    ("skill:technical:cloud", "Cloud Infrastructure", "Technical_Depth",
     "aws gcp azure cloud infrastructure deployment serverless containers"),
    ("skill:technical:ml", "Machine Learning", "Technical_Depth",
     "machine learning deep learning neural networks model training pytorch tensorflow"),
    ("skill:technical:data", "Data Engineering", "Technical_Depth",
     "data pipelines sql databases etl analytics bigquery spark"),
    ("skill:technical:devops", "DevOps & CI/CD", "Technical_Depth",
     "docker kubernetes ci cd github actions terraform devops deployment"),
    ("skill:technical:security", "Security Engineering", "Technical_Depth",
     "security authentication encryption oauth jwt api security"),
    # Execution capability
    ("skill:execution:iterative_dev", "Iterative Development", "Execution_Capability",
     "agile iterative development sprint commits pull requests code review"),
    ("skill:execution:code_review", "Code Review", "Execution_Capability",
     "code review refactoring clean code best practices documentation"),
    ("skill:execution:consistency", "Consistent Execution", "Execution_Capability",
     "consistent commits active development long term project maintenance"),
    # Problem solving
    ("skill:problem_solving:debugging", "Debugging & Troubleshooting", "Problem_Solving",
     "debugging bug fixes issue resolution troubleshooting testing"),
    ("skill:problem_solving:algorithms", "Algorithms & Data Structures", "Problem_Solving",
     "algorithms data structures complexity leetcode competitive programming"),
    # Learning & adaptability
    ("skill:learning:new_tech", "Rapid Technology Adoption", "Learning_Adaptability",
     "learning new technology frameworks libraries experimenting prototyping"),
    # Communication
    ("skill:communication:technical_writing", "Technical Documentation", "Communication",
     "readme documentation technical writing api docs comments"),
    # Leadership
    ("skill:leadership:collaboration", "Open Source Collaboration", "Leadership_Collaboration",
     "open source contributions collaboration team projects issues pull requests"),
]


class EmbeddingService:
    """
    Generates vector embeddings for text/code contexts.
    Supports skill similarity matching against the HIGGS ontology.
    """

    def __init__(self):
        logger.info("Initializing Embedding Service (sentence-transformers)")
        self.model = None
        self._ontology_embeddings: Optional[list] = None
        self._np = np

        if _LIBS_AVAILABLE:
            try:
                # all-MiniLM-L6-v2 is fast and performs well for semantic similarity
                self.model = SentenceTransformer("all-MiniLM-L6-v2")
                logger.info("Embedding model loaded: all-MiniLM-L6-v2")
                # Pre-embed ontology descriptors once at startup
                self._pre_embed_ontology()
            except Exception as e:
                logger.error(f"Failed to load embedding model: {e}")
        else:
            logger.warning("sentence-transformers not installed — embedding service in stub mode")

    def _pre_embed_ontology(self) -> None:
        """Pre-compute embeddings for all ontology skill descriptors."""
        try:
            descriptors = [desc for _, _, _, desc in SKILL_ONTOLOGY_DESCRIPTORS]
            self._ontology_embeddings = self.model.encode(descriptors, convert_to_numpy=True)
            logger.info(f"Pre-embedded {len(descriptors)} ontology skill descriptors")
        except Exception as e:
            logger.error(f"Failed to pre-embed ontology: {e}")
            self._ontology_embeddings = None

    def generate_embedding(self, text: str) -> list[float]:
        """Generate a vector embedding for the given text. Returns [] if unavailable."""
        if not self.model or not text.strip():
            return []
        try:
            vector = self.model.encode(text)
            return vector.tolist()
        except Exception as e:
            logger.error(f"Embedding generation failed: {e}")
            return []

    def embed_code_context(self, context: dict) -> list[float]:
        """
        Generate an embedding from a structured GitHub repo context dict.
        Combines language stats, README text, commit messages, and description
        into a single rich text representation before embedding.

        context keys (all optional):
          language (str), languages (dict), description (str),
          readme (str), commit_messages (list[str]), topics (list[str])
        """
        if not self.model:
            return []

        parts: list[str] = []

        if context.get("description"):
            parts.append(f"Project: {context['description']}")

        if context.get("language"):
            parts.append(f"Primary language: {context['language']}")

        if context.get("languages"):
            lang_list = ", ".join(
                f"{lang} ({pct:.0f}%)" for lang, pct in
                sorted(context["languages"].items(), key=lambda x: -x[1])[:5]
            )
            parts.append(f"Languages: {lang_list}")

        if context.get("topics"):
            parts.append(f"Topics: {', '.join(context['topics'][:10])}")

        if context.get("readme"):
            # First 500 chars of README — rich signal for what the project does
            parts.append(f"README: {context['readme'][:500]}")

        if context.get("commit_messages"):
            # Sample up to 20 commit messages for cadence/pattern signal
            sample = context["commit_messages"][:20]
            parts.append(f"Recent commits: {' | '.join(sample)}")

        combined = "\n".join(parts)
        return self.generate_embedding(combined) if combined.strip() else []

    def match_skills_from_embedding(
        self,
        embedding: list[float],
        top_k: int = 5,
        threshold: float = 0.35,
    ) -> list[dict]:
        """
        Compare a code context embedding against pre-embedded ontology descriptors.
        Returns the top-k matching skills above the similarity threshold.

        Returns list of: { skillName, ontologyRef, category, demonstratedConfidence }
        """
        if not self.model or not embedding or self._ontology_embeddings is None:
            return []

        try:
            np = self._np
            vec = np.array(embedding, dtype=np.float32)
            vec_norm = vec / (np.linalg.norm(vec) + 1e-8)

            # Cosine similarity against all ontology descriptors
            onto_matrix = self._ontology_embeddings
            onto_norms = onto_matrix / (
                np.linalg.norm(onto_matrix, axis=1, keepdims=True) + 1e-8
            )
            similarities = onto_norms @ vec_norm  # shape: (N,)

            # Sort descending, take top_k above threshold
            top_indices = np.argsort(similarities)[::-1][:top_k]
            matched = []
            for idx in top_indices:
                score = float(similarities[idx])
                if score < threshold:
                    break
                ref, name, category, _ = SKILL_ONTOLOGY_DESCRIPTORS[idx]
                matched.append({
                    "skillName": name,
                    "ontologyRef": ref,
                    "category": category,
                    "demonstratedConfidence": round(min(score, 0.95), 3),
                })
            return matched

        except Exception as e:
            logger.error(f"Skill matching failed: {e}")
            return []

    def compute_similarity(self, vec1: list[float], vec2: list[float]) -> float:
        """Cosine similarity between two pre-computed embedding vectors."""
        if not _LIBS_AVAILABLE or not vec1 or not vec2:
            return 0.0
        try:
            np = self._np
            a = np.array(vec1, dtype=np.float32)
            b = np.array(vec2, dtype=np.float32)
            return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-8))
        except Exception as e:
            logger.error(f"Similarity computation failed: {e}")
            return 0.0
