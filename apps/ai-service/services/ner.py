import logging
try:
    from transformers import pipeline
except ImportError:
    pipeline = None

logger = logging.getLogger("helix.ner")

class NERService:
    def __init__(self):
        logger.info("Initializing NER Service (HuggingFace pipeline)")
        if pipeline:
            try:
                self.classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
            except Exception as e:
                logger.error(f"Failed to load HF pipeline: {str(e)}")
                self.classifier = None
        else:
            logger.warning("transformers library not installed. Running in stub mode.")
            self.classifier = None
            
        # Target skill ontology to search for in text
        self.candidate_labels = [
            "Python", "JavaScript", "React", "Node.js", "Docker", "Kubernetes",
            "AWS", "Machine Learning", "System Design", "Agile", "Leadership",
            "Project Management", "Data Analysis", "Communication"
        ]

    def extract_skills(self, text: str) -> list[dict]:
        """
        Extracts skills from text using zero-shot classification.
        Returns a list of skills that match with high confidence.
        """
        if not self.classifier or not text.strip():
            return []
            
        # Truncate text to avoid exceeding max sequence length
        truncated_text = text[:1000]
        
        try:
            result = self.classifier(truncated_text, self.candidate_labels, multi_label=True)
            extracted = []
            
            for label, score in zip(result["labels"], result["scores"]):
                if score > 0.6:  # Threshold for confidence
                    extracted.append({
                        "skillName": label,
                        "ontologyRef": f"skill:inferred:{label.lower().replace(' ', '_')}",
                        "category": "Inferred_Technical" if label not in ["Leadership", "Communication", "Project Management", "Agile"] else "Inferred_Soft",
                        "demonstratedConfidence": round(score, 2)
                    })
                    
            return extracted
        except Exception as e:
            logger.error(f"NER extraction failed: {str(e)}")
            return []
