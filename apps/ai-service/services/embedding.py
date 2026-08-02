import logging
try:
    from sentence_transformers import SentenceTransformer
except ImportError:
    SentenceTransformer = None

logger = logging.getLogger("helix.embedding")

class EmbeddingService:
    def __init__(self):
        logger.info("Initializing Embedding Service (sentence-transformers)")
        if SentenceTransformer:
            try:
                self.model = SentenceTransformer('all-MiniLM-L6-v2')
            except Exception as e:
                logger.error(f"Failed to load embedding model: {str(e)}")
                self.model = None
        else:
            logger.warning("sentence-transformers library not installed. Running in stub mode.")
            self.model = None

    def generate_embedding(self, text: str) -> list[float]:
        """
        Generates a vector embedding for the given text.
        Returns a list of floats (vector).
        """
        if not self.model or not text.strip():
            return []
            
        try:
            vector = self.model.encode(text)
            return vector.tolist()
        except Exception as e:
            logger.error(f"Embedding generation failed: {str(e)}")
            return []
            
    def compute_similarity(self, vec1: list[float], vec2: list[float]) -> float:
        """
        Computes cosine similarity between two vectors.
        """
        if not self.model or not vec1 or not vec2:
            return 0.0
            
        try:
            return float(self.model.similarity([vec1], [vec2])[0][0])
        except Exception as e:
            logger.error(f"Similarity computation failed: {str(e)}")
            return 0.0
