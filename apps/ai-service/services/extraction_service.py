"""
Extraction Service — Layer 1 of the CIM.
Routes each evidence type to its dedicated extraction pipeline:
  CLOUDINARY_FILE  → Cloudinary download → OCR/PDF text → NER
  CERTIFICATION    → Cloudinary download → OCR → CertParser → structured skills
  GITHUB           → language stats + README + commit cadence → code embeddings → ontology match
  PROJECT_DOC      → Cloudinary download → OCR/PDF text → NER
  EXPERIENCE       → role/description text → NER → ontology mapping
"""

import logging
from typing import Any, Optional

import httpx

from services.ocr import OCRService, CertParser
from services.ner import NERService
from services.embedding import EmbeddingService

logger = logging.getLogger("higgs.extraction_service")


# ─── Static base confidence per source type ───────────────────────────────────
BASE_CONFIDENCE: dict[str, float] = {
    "CLOUDINARY_FILE": 0.60,
    "CERTIFICATION":   0.85,
    "GITHUB":          0.90,
    "PROJECT_DOC":     0.70,
    "EXPERIENCE":      0.45,   # self-reported — lowest base confidence by design
}

# ─── Static fallback skills when extraction yields nothing ────────────────────
FALLBACK_SKILLS: dict[str, list[dict]] = {
    "CLOUDINARY_FILE": [
        {"skillName": "Resume Articulation",  "ontologyRef": "skill:communication:resume_articulation",
         "category": "Communication",         "demonstratedConfidence": 0.55},
    ],
    "CERTIFICATION": [
        {"skillName": "Formal Certification", "ontologyRef": "skill:technical:formal_certification",
         "category": "Technical_Depth",       "demonstratedConfidence": 0.70},
    ],
    "GITHUB": [
        {"skillName": "Version Control",      "ontologyRef": "skill:technical:git",
         "category": "Technical_Depth",       "demonstratedConfidence": 0.80},
    ],
    "PROJECT_DOC": [
        {"skillName": "Technical Communication", "ontologyRef": "skill:communication:technical_writing",
         "category": "Communication",            "demonstratedConfidence": 0.65},
    ],
    "EXPERIENCE": [
        {"skillName": "Professional Context", "ontologyRef": "skill:execution:professional_context",
         "category": "Execution_Capability",  "demonstratedConfidence": 0.45},
    ],
}


class ExtractionService:
    """Layer 1 evidence extraction — routes to type-specific pipelines."""

    def __init__(self):
        self.ocr_service = OCRService()
        self.cert_parser = CertParser()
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
            return self._build_result(request, request.sourceType, {"generic": True}, [])

    # ─── Resume / Cloudinary File ─────────────────────────────────────────────

    async def _extract_resume(self, request: Any) -> dict:
        """
        Download file from Cloudinary URL or parse base64 → OCR (image or PDF) → NER for skills.
        """
        logger.info(f"[RESUME] Extracting {request.evidenceRecordId}")
        metadata = request.metadata or {}

        # Prefer a direct URL, otherwise try to build from Cloudinary public_id
        file_url = metadata.get("secure_url") or metadata.get("url") or metadata.get("cloudinaryUrl") or ""
        if not file_url and request.cloudinaryId and not request.cloudinaryId.startswith("local_"):
            file_url = await self._build_cloudinary_url(request.cloudinaryId)

        text_content = ""
        if file_url:
            text_content = await self.ocr_service.extract_text_from_url(file_url)

        if not text_content and metadata.get("base64_data"):
            text_content = self.ocr_service.extract_text_from_base64(str(metadata.get("base64_data")))

        # Fallback: use filename or any text_content passed directly in metadata
        if not text_content:
            text_content = str(metadata.get("text_content") or metadata.get("original_filename") or metadata.get("filename") or "")

        skills = self.ner_service.extract_skills(text_content) if text_content else []

        return self._build_result(request, "CLOUDINARY_FILE", {
            "file_type": "resume",
            "filename": metadata.get("filename") or metadata.get("original_filename") or "Uploaded_Resume.pdf",
            "text_length": len(text_content),
            "ocr_applied": bool(file_url or metadata.get("base64_data")),
            "extracted_skills_count": len(skills),
            "preview_text": text_content[:200] if text_content else "",
        }, skills)


    # ─── Certification ────────────────────────────────────────────────────────

    async def _extract_certification(self, request: Any) -> dict:
        """
        Download cert image/PDF → OCR → CertParser → structured skill mapping.
        Confidence is adjusted by issuer verification result.
        """
        logger.info(f"[CERT] Extracting {request.evidenceRecordId}")
        metadata = request.metadata or {}

        file_url = metadata.get("secure_url") or metadata.get("url") or ""
        if not file_url and request.cloudinaryId:
            file_url = await self._build_cloudinary_url(request.cloudinaryId)

        ocr_text = ""
        if file_url:
            ocr_text = await self.ocr_service.extract_text_from_url(file_url)

        # Structured cert field extraction
        cert_fields = self.cert_parser.parse_fields(ocr_text)
        confidence_multiplier = cert_fields.get("confidence_multiplier", 0.8)

        # Build skill list from cert fields
        skills = self._cert_fields_to_skills(cert_fields, ocr_text)

        # Adjust base confidence by issuer verification
        base_conf = BASE_CONFIDENCE["CERTIFICATION"] * confidence_multiplier

        return {
            "evidenceRecordId": request.evidenceRecordId,
            "baseConfidence": round(base_conf, 3),
            "extractedFeatures": {
                "ocr_success": bool(ocr_text),
                "text_length": len(ocr_text),
                **cert_fields,
            },
            "skills": skills if skills else FALLBACK_SKILLS["CERTIFICATION"],
            "processingNotes": (
                f"OCR extraction applied. Issuer: {cert_fields.get('issuer', 'unknown')}. "
                f"Verified: {cert_fields.get('verified_issuer', False)}."
            ),
        }

    def _cert_fields_to_skills(self, cert_fields: dict, ocr_text: str) -> list[dict]:
        """
        Map parsed cert fields to ontology skill nodes.
        Also runs NER on cert text to pick up any additional skills mentioned.
        """
        skills = []
        issuer = (cert_fields.get("issuer") or "").lower()
        confidence = cert_fields.get("confidence_multiplier", 0.8)

        # Issuer-specific skill mappings
        issuer_skills = {
            "aws": [("AWS Cloud Practitioner", "skill:technical:cloud:aws", "Technical_Depth", 0.88)],
            "amazon web services": [("AWS Cloud Services", "skill:technical:cloud:aws", "Technical_Depth", 0.88)],
            "google": [("Google Cloud", "skill:technical:cloud:gcp", "Technical_Depth", 0.85)],
            "google cloud": [("Google Cloud Platform", "skill:technical:cloud:gcp", "Technical_Depth", 0.85)],
            "microsoft": [("Microsoft Azure", "skill:technical:cloud:azure", "Technical_Depth", 0.85)],
            "azure": [("Microsoft Azure", "skill:technical:cloud:azure", "Technical_Depth", 0.85)],
            "cisco": [("Networking Fundamentals", "skill:technical:networking", "Technical_Depth", 0.82)],
            "comptia": [("IT Fundamentals", "skill:technical:it_fundamentals", "Technical_Depth", 0.80)],
        }

        for key, mappings in issuer_skills.items():
            if key in issuer:
                for name, ref, cat, base_conf in mappings:
                    skills.append({
                        "skillName": name,
                        "ontologyRef": ref,
                        "category": cat,
                        "demonstratedConfidence": round(base_conf * confidence, 3),
                    })
                break

        # Always add Self-Directed Learning for any cert
        skills.append({
            "skillName": "Self-Directed Learning",
            "ontologyRef": "skill:learning:self_directed",
            "category": "Learning_Adaptability",
            "demonstratedConfidence": round(0.75 * confidence, 3),
        })

        # NER on raw text for additional skills
        ner_skills = self.ner_service.extract_skills(ocr_text[:1500])
        existing_refs = {s["ontologyRef"] for s in skills}
        for s in ner_skills:
            if s["ontologyRef"] not in existing_refs:
                skills.append(s)
                existing_refs.add(s["ontologyRef"])

        return skills

    # ─── GitHub ───────────────────────────────────────────────────────────────

    async def _extract_github(self, request: Any) -> dict:
        """
        Process GitHub metadata sent from NestJS:
          - repos list (name, description, language, languages dict, topics)
          - cadenceMetrics (commit frequency, refactor ratio, etc.)
          - README content (if fetched by NestJS)

        For each repo, build a code context dict → embed → match against ontology.
        Combine across all repos, deduplicate, boost multi-repo skills.
        """
        logger.info(f"[GITHUB] Extracting {request.evidenceRecordId}")
        metadata = request.metadata or {}
        repos = metadata.get("repos", [])
        cadence = metadata.get("cadenceMetrics") or {}

        all_skills: dict[str, dict] = {}   # ontologyRef → skill dict

        for repo in repos[:15]:  # cap at 15 repos for performance
            context = {
                "language":       repo.get("language"),
                "languages":      repo.get("languages", {}),
                "description":    repo.get("description", ""),
                "topics":         repo.get("topics", []),
                "readme":         repo.get("readme", ""),
                "commit_messages": repo.get("recentCommitMessages", []),
            }

            # Generate code-aware embedding for this repo
            embedding = self.embedding_service.embed_code_context(context)

            if embedding:
                # Match against ontology
                matched = self.embedding_service.match_skills_from_embedding(
                    embedding, top_k=5, threshold=0.32
                )
                for skill in matched:
                    ref = skill["ontologyRef"]
                    if ref in all_skills:
                        # Boost confidence if the same skill appears in multiple repos
                        all_skills[ref]["demonstratedConfidence"] = min(
                            all_skills[ref]["demonstratedConfidence"] + 0.05, 0.95
                        )
                    else:
                        all_skills[ref] = skill

        # Add cadence-derived skills
        cadence_skills = self._cadence_to_skills(cadence)
        for skill in cadence_skills:
            ref = skill["ontologyRef"]
            if ref not in all_skills:
                all_skills[ref] = skill

        final_skills = list(all_skills.values())
        if not final_skills:
            final_skills = FALLBACK_SKILLS["GITHUB"]

        return self._build_result(request, "GITHUB", {
            "repo_count": len(repos),
            "repos_processed": min(len(repos), 15),
            "cadence_metrics": cadence,
            "skills_extracted": len(final_skills),
        }, final_skills)

    def _cadence_to_skills(self, cadence: dict) -> list[dict]:
        """Map commit cadence metrics to execution/adaptability skill nodes."""
        skills = []
        if not cadence:
            return skills

        avg_commits = cadence.get("avgCommitsPerWeek", 0)
        if avg_commits > 0:
            skills.append({
                "skillName": "Iterative Development",
                "ontologyRef": "skill:execution:iterative_dev",
                "category": "Execution_Capability",
                "demonstratedConfidence": round(min(0.5 + avg_commits * 0.02, 0.92), 3),
            })

        refactor_ratio = cadence.get("refactorRatio", 0)
        if refactor_ratio > 0.05:
            skills.append({
                "skillName": "Code Review & Refactoring",
                "ontologyRef": "skill:execution:code_review",
                "category": "Execution_Capability",
                "demonstratedConfidence": round(min(0.5 + refactor_ratio, 0.90), 3),
            })

        msg_quality = cadence.get("commitMessageQuality", 0)
        if msg_quality > 0.2:
            skills.append({
                "skillName": "Consistent Execution",
                "ontologyRef": "skill:execution:consistency",
                "category": "Execution_Capability",
                "demonstratedConfidence": round(min(0.4 + msg_quality * 0.5, 0.88), 3),
            })

        return skills

    # ─── Project Document ─────────────────────────────────────────────────────

    async def _extract_project_doc(self, request: Any) -> dict:
        """
        Download project document → OCR/PDF → NER → section detection.
        """
        logger.info(f"[PROJECT_DOC] Extracting {request.evidenceRecordId}")
        metadata = request.metadata or {}

        file_url = metadata.get("secure_url") or metadata.get("url") or ""
        if not file_url and request.cloudinaryId:
            file_url = await self._build_cloudinary_url(request.cloudinaryId)

        text_content = ""
        if file_url:
            text_content = await self.ocr_service.extract_text_from_url(file_url)
        if not text_content:
            text_content = metadata.get("text_content", "")

        # Detect document sections
        sections = self._detect_doc_sections(text_content)

        skills = self.ner_service.extract_skills(text_content) if text_content else []
        if not skills:
            skills = FALLBACK_SKILLS["PROJECT_DOC"]

        return self._build_result(request, "PROJECT_DOC", {
            "text_length": len(text_content),
            "sections_detected": sections,
        }, skills)

    def _detect_doc_sections(self, text: str) -> list[str]:
        """Identify which standard sections appear in a project document."""
        section_keywords = {
            "problem_statement": ["problem", "challenge", "issue", "goal", "objective"],
            "approach":          ["approach", "methodology", "solution", "design", "architecture"],
            "outcome":           ["result", "outcome", "impact", "achieved", "delivered"],
            "metrics":           ["metric", "kpi", "performance", "%", "improved by", "reduced by"],
        }
        lower_text = text.lower()
        return [
            section for section, keywords in section_keywords.items()
            if any(kw in lower_text for kw in keywords)
        ]

    # ─── Experience ───────────────────────────────────────────────────────────

    async def _extract_experience(self, request: Any) -> dict:
        """
        Map role title + description text to ontology skill nodes via NER.
        Self-reported → lowest base confidence, boosted when corroborated.
        """
        logger.info(f"[EXPERIENCE] Extracting {request.evidenceRecordId}")
        metadata = request.metadata or {}

        role = metadata.get("role", "")
        company = metadata.get("company", "")
        description = metadata.get("description", "")
        duration_months = metadata.get("duration_months", 0)

        # Combine all text for NER
        combined_text = f"{role} {company} {description}".strip()
        skills = self.ner_service.extract_skills(combined_text) if combined_text else []

        # Tenure bonus: longer roles get slightly higher confidence
        tenure_bonus = min(duration_months * 0.005, 0.10)
        for skill in skills:
            skill["demonstratedConfidence"] = round(
                min(skill["demonstratedConfidence"] + tenure_bonus, 0.85), 3
            )

        if not skills:
            skills = FALLBACK_SKILLS["EXPERIENCE"]

        return self._build_result(request, "EXPERIENCE", {
            "role": role,
            "company": company,
            "duration_months": duration_months,
        }, skills)

    # ─── Cloudinary URL builder ────────────────────────────────────────────────

    async def _build_cloudinary_url(self, public_id: str) -> str:
        """Build a Cloudinary download URL from a public_id using config credentials."""
        try:
            from config import settings
            if settings.CLOUDINARY_CLOUD_NAME:
                return (
                    f"https://res.cloudinary.com/{settings.CLOUDINARY_CLOUD_NAME}"
                    f"/raw/upload/{public_id}"
                )
        except Exception:
            pass
        return ""

    # ─── Result builder ───────────────────────────────────────────────────────

    def _build_result(
        self,
        request: Any,
        source_type: str,
        features: dict,
        skills: list[dict],
    ) -> dict:
        return {
            "evidenceRecordId": request.evidenceRecordId,
            "baseConfidence": BASE_CONFIDENCE.get(source_type, 0.5),
            "extractedFeatures": features,
            "skills": skills,
            "processingNotes": f"Real extraction pipeline applied for {source_type}.",
        }
