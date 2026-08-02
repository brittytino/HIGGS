"""
Extraction Service — Layer 1 of the CIM
Phase 1: Deterministic stub extraction per evidence type.
Phase 2: Replace each method with real models (NER, OCR, code embeddings).
"""

from typing import Any, Optional
import logging

logger = logging.getLogger("helix.extraction_service")

# Helix competency ontology skill mappings (Phase 1 stub version)
ONTOLOGY_MAPPINGS: dict[str, list[dict]] = {
    "CLOUDINARY_FILE": [
        {
            "skillName": "Resume Articulation",
            "ontologyRef": "skill:communication:resume_articulation",
            "category": "Communication",
            "demonstratedConfidence": 0.60,
        },
        {
            "skillName": "Career Narrative",
            "ontologyRef": "skill:communication:career_narrative",
            "category": "Communication",
            "demonstratedConfidence": 0.55,
        },
    ],
    "CERTIFICATION": [
        {
            "skillName": "Formal Knowledge Validation",
            "ontologyRef": "skill:technical:formal_certification",
            "category": "Technical_Depth",
            "demonstratedConfidence": 0.85,
        },
        {
            "skillName": "Self-Directed Learning",
            "ontologyRef": "skill:learning:self_directed",
            "category": "Learning_Adaptability",
            "demonstratedConfidence": 0.75,
        },
    ],
    "GITHUB": [
        {
            "skillName": "Version Control Proficiency",
            "ontologyRef": "skill:technical:version_control",
            "category": "Technical_Depth",
            "demonstratedConfidence": 0.90,
        },
        {
            "skillName": "Iterative Execution",
            "ontologyRef": "skill:execution:iterative_dev",
            "category": "Execution_Capability",
            "demonstratedConfidence": 0.80,
        },
        {
            "skillName": "Codebase Contribution",
            "ontologyRef": "skill:technical:code_contribution",
            "category": "Technical_Depth",
            "demonstratedConfidence": 0.85,
        },
    ],
    "PROJECT_DOC": [
        {
            "skillName": "Technical Communication",
            "ontologyRef": "skill:communication:technical_writing",
            "category": "Communication",
            "demonstratedConfidence": 0.75,
        },
        {
            "skillName": "Problem Framing",
            "ontologyRef": "skill:problem_solving:problem_framing",
            "category": "Problem_Solving",
            "demonstratedConfidence": 0.70,
        },
        {
            "skillName": "Business Context Awareness",
            "ontologyRef": "skill:business:context_awareness",
            "category": "Business_Thinking",
            "demonstratedConfidence": 0.60,
        },
    ],
    "EXPERIENCE": [
        {
            "skillName": "Professional Context",
            "ontologyRef": "skill:execution:professional_context",
            "category": "Execution_Capability",
            "demonstratedConfidence": 0.50,
        },
        {
            "skillName": "Team Collaboration",
            "ontologyRef": "skill:leadership:team_collaboration",
            "category": "Leadership_Collaboration",
            "demonstratedConfidence": 0.55,
        },
    ],
}

BASE_CONFIDENCE: dict[str, float] = {
    "CLOUDINARY_FILE": 0.60,
    "CERTIFICATION": 0.85,
    "GITHUB": 0.90,
    "PROJECT_DOC": 0.70,
    "EXPERIENCE": 0.45,  # self-reported, lowest base confidence
}


from services.ocr import OCRService
from services.ner import NERService
from services.embedding import EmbeddingService

class ExtractionService:
    """
    Phase 2: Real ML Extraction service.
    """
    def __init__(self):
        self.ocr_service = OCRService()
        self.ner_service = NERService()
        self.embedding_service = EmbeddingService()

    async def extract(self, request: Any) -> dict:
        source_type = request.sourceType

        if source_type == "CLOUDINARY_FILE":
            return await self._extract_resume(request)
        elif source_type == "CERTIFICATION":
            return await self._extract_certification(request)
        elif source_type == "GITHUB":
            return await self._extract_github(request)
        elif source_type == "PROJECT_DOC":
            return await self._extract_project_doc(request)
        elif source_type == "EXPERIENCE":
            return await self._extract_experience(request)
        else:
            return self._generic_stub(request)

    async def _extract_resume(self, request: Any) -> dict:
        """
        Phase 2: Use NER on resume metadata.
        """
        logger.info(f"Extracting resume features for {request.evidenceRecordId}")
        metadata = request.metadata or {}
        text_content = metadata.get("text_content", metadata.get("originalName", ""))
        
        extracted_skills = self.ner_service.extract_skills(text_content)
        
        return self._build_result(request, "CLOUDINARY_FILE", {
            "file_type": "resume", 
            "extracted_skills_count": len(extracted_skills)
        }, extracted_skills)

    async def _extract_certification(self, request: Any) -> dict:
        """
        Phase 2: Use OCR on certificate images.
        """
        logger.info(f"Extracting certification features for {request.evidenceRecordId}")
        metadata = request.metadata or {}
        image_url = metadata.get("url", "")
        
        extracted_text = ""
        if image_url:
            extracted_text = await self.ocr_service.extract_text_from_url(image_url)
            
        skills = self.ner_service.extract_skills(extracted_text) if extracted_text else []
            
        return self._build_result(request, "CERTIFICATION", {
            "ocr_success": bool(extracted_text),
            "text_length": len(extracted_text)
        }, skills)

    async def _extract_github(self, request: Any) -> dict:
        """
        Phase 2: Compute code embeddings.
        """
        logger.info(f"Extracting GitHub features for {request.evidenceRecordId}")
        repos = (request.metadata or {}).get("repos", [])
        
        # Simulate embedding the repo descriptions
        embeddings = []
        for repo in repos:
            desc = repo.get("description", "")
            if desc:
                vec = self.embedding_service.generate_embedding(desc)
                if vec:
                    embeddings.append(vec)
                    
        return self._build_result(request, "GITHUB", {
            "repo_count": len(repos),
            "embeddings_generated": len(embeddings)
        })

    async def _extract_project_doc(self, request: Any) -> dict:
        logger.info(f"Extracting project doc features for {request.evidenceRecordId}")
        metadata = request.metadata or {}
        text_content = metadata.get("text_content", "")
        skills = self.ner_service.extract_skills(text_content)
        
        return self._build_result(request, "PROJECT_DOC", {
            "sections_detected": ["problem_statement", "approach"],
        }, skills)

    async def _extract_experience(self, request: Any) -> dict:
        logger.info(f"Extracting experience features for {request.evidenceRecordId}")
        metadata = request.metadata or {}
        role = metadata.get("role", "Unknown")
        skills = self.ner_service.extract_skills(role)
        
        return self._build_result(request, "EXPERIENCE", {
            "role": role,
            "company": metadata.get("company", "Unknown"),
            "duration_months": metadata.get("duration_months", 0),
        }, skills)

    def _generic_stub(self, request: Any) -> dict:
        return self._build_result(request, request.sourceType, {"generic": True})

    def _build_result(self, request: Any, source_type: str, features: dict, dynamic_skills: list = None) -> dict:
        # Combine static ontology mapped skills with dynamically extracted ones
        static_skills = ONTOLOGY_MAPPINGS.get(source_type, [])
        combined_skills = static_skills.copy()
        
        if dynamic_skills:
            # Prevent duplicates by name
            existing_names = {s["skillName"] for s in static_skills}
            for ds in dynamic_skills:
                if ds["skillName"] not in existing_names:
                    combined_skills.append(ds)
                    
        base_confidence = BASE_CONFIDENCE.get(source_type, 0.5)

        return {
            "evidenceRecordId": request.evidenceRecordId,
            "baseConfidence": base_confidence,
            "extractedFeatures": features,
            "skills": combined_skills,
            "processingNotes": f"Phase 2 ML extraction applied for {source_type}.",
        }
