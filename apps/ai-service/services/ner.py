import logging
try:
    from transformers import pipeline
except Exception:
    pipeline = None

logger = logging.getLogger("higgs.ner")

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
            "Python", "JavaScript", "TypeScript", "React", "Node.js", "Docker", "Kubernetes",
            "AWS", "Machine Learning", "System Design", "Agile", "Leadership",
            "Project Management", "Data Analysis", "Communication", "Next.js", "GraphQL",
            "PostgreSQL", "Redis", "Java", "C++", "Tailwind CSS", "REST APIs", "Microservices"
        ]

        self.skill_ontology_map = {
            "python": ("Python", "skill:technical:python", "Technical_Depth"),
            "javascript": ("JavaScript", "skill:technical:javascript", "Technical_Depth"),
            "typescript": ("TypeScript", "skill:technical:typescript", "Technical_Depth"),
            "react": ("React", "skill:technical:react", "Technical_Depth"),
            "react.js": ("React", "skill:technical:react", "Technical_Depth"),
            "next.js": ("Next.js", "skill:technical:nextjs", "Technical_Depth"),
            "nextjs": ("Next.js", "skill:technical:nextjs", "Technical_Depth"),
            "node.js": ("Node.js", "skill:technical:nodejs", "Technical_Depth"),
            "nodejs": ("Node.js", "skill:technical:nodejs", "Technical_Depth"),
            "docker": ("Docker", "skill:technical:docker", "Technical_Depth"),
            "kubernetes": ("Kubernetes", "skill:technical:k8s", "Technical_Depth"),
            "aws": ("AWS Cloud", "skill:technical:cloud:aws", "Technical_Depth"),
            "amazon web services": ("AWS Cloud", "skill:technical:cloud:aws", "Technical_Depth"),
            "machine learning": ("Machine Learning", "skill:technical:ml", "Technical_Depth"),
            "system design": ("System Design", "skill:technical:system_design", "Systems_Thinking"),
            "architecture": ("System Architecture", "skill:technical:architecture", "Systems_Thinking"),
            "agile": ("Agile Methodology", "skill:execution:agile", "Execution_Capability"),
            "scrum": ("Agile Methodology", "skill:execution:agile", "Execution_Capability"),
            "leadership": ("Leadership", "skill:leadership:team", "Leadership_Collaboration"),
            "project management": ("Project Management", "skill:execution:pm", "Execution_Capability"),
            "data analysis": ("Data Analysis", "skill:technical:data_analysis", "Problem_Solving"),
            "communication": ("Communication", "skill:communication:verbal", "Communication"),
            "graphql": ("GraphQL", "skill:technical:graphql", "Technical_Depth"),
            "postgresql": ("PostgreSQL", "skill:technical:postgres", "Technical_Depth"),
            "postgres": ("PostgreSQL", "skill:technical:postgres", "Technical_Depth"),
            "redis": ("Redis", "skill:technical:redis", "Technical_Depth"),
            "microservices": ("Microservices", "skill:technical:microservices", "Systems_Thinking"),
            "rest api": ("REST APIs", "skill:technical:rest_api", "Technical_Depth"),
            "rest apis": ("REST APIs", "skill:technical:rest_api", "Technical_Depth"),
            "ci/cd": ("CI/CD Pipelines", "skill:technical:cicd", "Execution_Capability"),
            "git": ("Git Version Control", "skill:technical:git", "Technical_Depth"),
        }

    def extract_skills(self, text: str) -> list[dict]:
        """
        Extracts skills from text using zero-shot classification and keyword heuristics.
        Returns a list of skills that match with high confidence.
        """
        if not text or not text.strip():
            return []
            
        extracted_map: dict[str, dict] = {}
        lower_text = text.lower()

        # 1. Keyword Heuristic Extraction
        for key, (name, ref, cat) in self.skill_ontology_map.items():
            if key in lower_text:
                # Count occurrences for confidence weighting
                count = lower_text.count(key)
                conf = round(min(0.65 + count * 0.08, 0.95), 2)
                extracted_map[ref] = {
                    "skillName": name,
                    "ontologyRef": ref,
                    "category": cat,
                    "demonstratedConfidence": conf
                }

        # 2. Zero-Shot NLP Classifier (if available)
        if self.classifier:
            try:
                truncated_text = text[:1000]
                result = self.classifier(truncated_text, self.candidate_labels, multi_label=True)
                
                for label, score in zip(result["labels"], result["scores"]):
                    if score > 0.55:
                        ref = f"skill:inferred:{label.lower().replace(' ', '_')}"
                        cat = "Inferred_Technical" if label not in ["Leadership", "Communication", "Project Management", "Agile"] else "Inferred_Soft"
                        if ref not in extracted_map or score > extracted_map[ref]["demonstratedConfidence"]:
                            extracted_map[ref] = {
                                "skillName": label,
                                "ontologyRef": ref,
                                "category": cat,
                                "demonstratedConfidence": round(score, 2)
                            }
            except Exception as e:
                logger.error(f"Zero-shot NER extraction warning: {str(e)}")

        return list(extracted_map.values())

