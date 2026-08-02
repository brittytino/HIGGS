import logging
import pytesseract
from PIL import Image
import httpx
from io import BytesIO

logger = logging.getLogger("helix.ocr")

class OCRService:
    async def extract_text_from_url(self, image_url: str) -> str:
        """
        Downloads an image from a URL and runs Tesseract OCR to extract text.
        Returns the extracted text.
        """
        logger.info(f"Running OCR on image URL: {image_url}")
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(image_url)
                response.raise_for_status()
                
            img = Image.open(BytesIO(response.content))
            text = pytesseract.image_to_string(img)
            return text.strip()
        except Exception as e:
            logger.error(f"OCR failed for {image_url}: {str(e)}")
            return ""
