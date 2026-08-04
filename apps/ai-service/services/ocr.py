"""
OCR Service — Layer 1 document extraction.
Supports both image URLs and PDFs (via pdf2image).
Includes a CertParser that extracts structured fields from raw OCR text.
"""

import re
import logging
from io import BytesIO
from typing import Optional

import httpx
import pytesseract
from PIL import Image

logger = logging.getLogger("higgs.ocr")

# ─── Known issuers confidence multiplier ─────────────────────────────────────
# Recognised certification issuers get full confidence; unknown → 0.7x
KNOWN_ISSUERS = {
    "amazon web services", "aws", "google", "google cloud", "microsoft",
    "azure", "coursera", "udemy", "linkedin learning", "comptia",
    "cisco", "oracle", "salesforce", "databricks", "mongodb", "hashicorp",
    "pmi", "scrum alliance", "istqb", "cncf",
}


class OCRService:
    """Extracts text from image URLs or PDF URLs using Tesseract."""

    async def extract_text_from_url(self, file_url: str) -> str:
        """
        Download a file (image or PDF) from a URL and run OCR.
        For PDFs, converts each page to an image and combines all text.
        Returns the raw extracted text string.
        """
        logger.info(f"Running OCR on: {file_url}")
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                response = await client.get(file_url)
                response.raise_for_status()

            content_type = response.headers.get("content-type", "")
            raw_bytes = response.content

            if "pdf" in content_type or file_url.lower().endswith(".pdf") or raw_bytes.startswith(b"%PDF"):
                return self._ocr_pdf(raw_bytes)
            else:
                return self._ocr_image(raw_bytes)

        except Exception as e:
            logger.error(f"OCR failed for {file_url}: {e}")
            return ""

    def extract_text_from_base64(self, b64_str: str) -> str:
        """Decode base64 string and extract text from image or PDF bytes."""
        try:
            import base64
            if "," in b64_str:
                b64_str = b64_str.split(",", 1)[1]
            raw_bytes = base64.b64decode(b64_str)
            if raw_bytes.startswith(b"%PDF"):
                return self._ocr_pdf(raw_bytes)
            else:
                return self._ocr_image(raw_bytes)
        except Exception as e:
            logger.error(f"Base64 OCR extraction failed: {e}")
            return ""

    def _ocr_image(self, raw_bytes: bytes) -> str:
        """Run Tesseract on a single image."""
        try:
            img = Image.open(BytesIO(raw_bytes))
            text = pytesseract.image_to_string(img, config="--psm 6")
            return text.strip()
        except Exception as e:
            logger.warning(f"Image OCR failed: {e}")
            return ""

    def _ocr_pdf(self, raw_bytes: bytes) -> str:
        """Extract text from PDF using pypdf / pdfplumber with fallback to regex and pytesseract."""
        text_pages: list[str] = []

        # 1. Try pypdf (fast, standard PDF text extractor)
        try:
            import pypdf
            reader = pypdf.PdfReader(BytesIO(raw_bytes))
            for page in reader.pages:
                t = page.extract_text()
                if t and t.strip():
                    text_pages.append(t.strip())
        except Exception as e:
            logger.debug(f"pypdf extraction notice: {e}")

        # 2. Try pdfplumber if pypdf got nothing
        if not text_pages:
            try:
                import pdfplumber
                with pdfplumber.open(BytesIO(raw_bytes)) as pdf:
                    for page in pdf.pages:
                        t = page.extract_text()
                        if t and t.strip():
                            text_pages.append(t.strip())
            except Exception as e:
                logger.debug(f"pdfplumber extraction notice: {e}")

        # 3. Try extracting text streams directly from PDF bytes
        if not text_pages:
            try:
                raw_str = raw_bytes.decode('latin-1', errors='ignore')
                bt_et_blocks = re.findall(r'BT\s*(.*?)\s*ET', raw_str, re.DOTALL)
                extracted_words = []
                for block in bt_et_blocks:
                    strings = re.findall(r'\((.*?)\)', block)
                    if strings:
                        extracted_words.extend([s.strip() for s in strings if len(s.strip()) > 1])
                if extracted_words:
                    text_pages.append(" ".join(extracted_words))
            except Exception as e:
                logger.debug(f"Direct PDF text stream parsing notice: {e}")

        # 4. Fallback to pdf2image + pytesseract OCR
        if not text_pages or len("\n".join(text_pages)) < 30:
            try:
                from pdf2image import convert_from_bytes
                images = convert_from_bytes(raw_bytes, dpi=200)
                for img in images:
                    page_text = pytesseract.image_to_string(img, config="--psm 6")
                    if page_text.strip():
                        text_pages.append(page_text.strip())
            except Exception as e:
                logger.warning(f"pdf2image/pytesseract OCR fallback warning: {e}")

        return "\n".join(text_pages).strip()


        return "\n\n".join(text_pages).strip()



# ─── Certificate Field Parser ─────────────────────────────────────────────────

class CertParser:
    """
    Extracts structured fields from raw OCR text of a certificate.
    Uses regex heuristics — field presence improves confidence scoring.
    """

    # Date patterns: "January 15, 2024", "2024-01-15", "01/15/2024"
    _DATE_RE = re.compile(
        r"\b(?:"
        r"(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|"
        r"Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
        r"\s+\d{1,2},?\s+\d{4}"
        r"|\d{4}-\d{2}-\d{2}"
        r"|\d{1,2}/\d{1,2}/\d{4}"
        r")\b",
        re.IGNORECASE,
    )

    # Credential / verification ID: alphanumeric strings that look like IDs
    _CRED_ID_RE = re.compile(
        r"(?:credential\s*id|certificate\s*(?:id|number)|verification\s*(?:id|code)|id)\s*[:\-]?\s*([A-Z0-9\-]{6,})",
        re.IGNORECASE,
    )

    def parse_fields(self, ocr_text: str) -> dict:
        """
        Parse raw OCR text and return a structured dict with extracted fields.
        Returns:
          issuer, credential_name, issue_date, expiry_date, credential_id,
          verified_issuer (bool), confidence_multiplier (float)
        """
        if not ocr_text:
            return self._empty_result()

        lines = [l.strip() for l in ocr_text.splitlines() if l.strip()]

        issuer = self._extract_issuer(lines, ocr_text)
        credential_name = self._extract_credential_name(lines, ocr_text)
        dates = self._DATE_RE.findall(ocr_text)
        issue_date = dates[0] if dates else None
        expiry_date = dates[1] if len(dates) > 1 else None
        cred_id_match = self._CRED_ID_RE.search(ocr_text)
        credential_id = cred_id_match.group(1) if cred_id_match else None

        verified_issuer = issuer is not None and issuer.lower() in KNOWN_ISSUERS
        # Confidence: full if verified issuer + has credential ID; reduced if unknown
        confidence_multiplier = 1.0 if verified_issuer else 0.7
        if credential_id:
            confidence_multiplier = min(confidence_multiplier + 0.1, 1.0)

        return {
            "issuer": issuer,
            "credential_name": credential_name,
            "issue_date": issue_date,
            "expiry_date": expiry_date,
            "credential_id": credential_id,
            "verified_issuer": verified_issuer,
            "confidence_multiplier": round(confidence_multiplier, 2),
        }

    def _extract_issuer(self, lines: list[str], text: str) -> Optional[str]:
        """Find the issuer by looking for known names in the text."""
        lower_text = text.lower()
        for issuer in sorted(KNOWN_ISSUERS, key=len, reverse=True):
            if issuer in lower_text:
                return issuer.title()
        # Fallback: look for "issued by" / "awarded by" patterns
        issued_by = re.search(r"(?:issued|awarded|certified|granted)\s+by\s+(.+)", text, re.IGNORECASE)
        if issued_by:
            candidate = issued_by.group(1).strip().split("\n")[0][:60]
            return candidate
        return None

    def _extract_credential_name(self, lines: list[str], text: str) -> Optional[str]:
        """
        The certificate name is usually the longest capitalised line near the top,
        or follows "certifies that" / "has successfully completed".
        """
        cert_pattern = re.search(
            r"(?:certifies?\s+that|has\s+successfully\s+completed|is\s+certified\s+as)\s+(.+)",
            text,
            re.IGNORECASE,
        )
        if cert_pattern:
            return cert_pattern.group(1).strip().split("\n")[0][:120]

        # Fallback: longest ALL-CAPS or Title Case line in first 10 lines
        for line in lines[:10]:
            if len(line) > 15 and (line.isupper() or line.istitle()):
                return line[:120]
        return None

    def _empty_result(self) -> dict:
        return {
            "issuer": None,
            "credential_name": None,
            "issue_date": None,
            "expiry_date": None,
            "credential_id": None,
            "verified_issuer": False,
            "confidence_multiplier": 0.7,
        }
