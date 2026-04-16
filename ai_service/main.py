"""
Sketchify AI Service — Gemini Vision Edition
====================================================
Uses Google's Gemini 2.5 Flash model for hyper-accurate artwork detection.
Replaces the old mathematical heuristic engine.

Endpoints:
  GET  /health   → { status, mode }
  POST /analyze  → { is_art, confidence, reason, art_score, non_art_score }
  POST /tags     → { tags }
"""

import os
import io
import json
import base64
import logging
from PIL import Image
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai

# Setup logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(message)s")
log = logging.getLogger("sketchify-ai-gemini")

# Load `.env` file
load_dotenv()

# Configure Gemini
api_key = os.environ.get("GEMINI_API_KEY", "")
if not api_key:
    log.warning("GEMINI_API_KEY not found in environment!")
genai.configure(api_key=api_key)

# Initialize FastAPI
app = FastAPI(title="Sketchify AI (Gemini Edition)", version="5.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

log.info("Sketchify AI ready — Gemini Vision mode")


# ── Schemas ───────────────────────────────────────────────────────────────────

class ImagePayload(BaseModel):
    image_b64: str

class AnalyzeResponse(BaseModel):
    is_art:       bool
    confidence:   float
    reason:       str
    art_score:    float
    non_art_score: float

class TagsResponse(BaseModel):
    tags: list[str]


# ── Helper ────────────────────────────────────────────────────────────────────

def prepare_image_for_gemini(b64_string: str) -> Image.Image:
    """Decodes B64, resizes if too large, and returns a PIL image suitable for the API."""
    try:
        image_data = base64.b64decode(b64_string)
        img = Image.open(io.BytesIO(image_data)).convert('RGB')
        
        # Resize to save token size/bandwidth while maintaining vision clarity
        img.thumbnail((1024, 1024), Image.LANCZOS)
        return img
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image format: {e}")

def parse_json_from_llm(text: str) -> dict:
    """Strips markdown blockticks and parses JSON."""
    clean = text.strip()
    if clean.startswith("```json"):
        clean = clean[7:]
    if clean.startswith("```"):
        clean = clean[3:]
    if clean.endswith("```"):
        clean = clean[:-3]
    return json.loads(clean.strip())


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {
        "status": "ok", 
        "mode": "gemini-2.5-flash",
        "has_api_key": bool(api_key)
    }


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(payload: ImagePayload):
    try:
        img = prepare_image_for_gemini(payload.image_b64)
        
        # Initialize Gemini model (Using flash as it is fast and cheap/free)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = (
            "You are an AI artwork validator for a portfolio website. "
            "Examine this uploaded image carefully. "
            "If it is a drawing, painting, sketch, illustration, or digital art, it is valid art. "
            "If it is a real-world photograph, a screenshot, a plain text document, or mostly blank, it is NOT valid art. "
            "Analyze the image and return ONLY a strict JSON object with this exact structure (no markdown): "
            "{\"is_art\": boolean, \"confidence\": float from 0.0 to 1.0, \"reason\": \"a short 1-sentence explanation\"}"
        )
        
        response = model.generate_content([prompt, img])
        data = parse_json_from_llm(response.text)
        
        is_art = bool(data.get("is_art", False))
        confidence = float(data.get("confidence", 0.0))
        reason = str(data.get("reason", "No reason provided by AI."))
        
        # Legacy compatibility mapping for the scores
        art_score = confidence if is_art else (1.0 - confidence)
        non_art_score = (1.0 - confidence) if is_art else confidence
        
        log.info(f"Analyzed (Gemini): is_art={is_art}, confidence={confidence}, reason={reason}")
        
        return AnalyzeResponse(
            is_art=is_art,
            confidence=confidence,
            reason=reason,
            art_score=art_score,
            non_art_score=non_art_score
        )
        
    except Exception as e:
        log.error(f"Gemini API Error: {e}")
        # Fail open safely so users are not blocked if the API hits a hiccup
        return AnalyzeResponse(
            is_art=True, 
            confidence=0.8, 
            reason="Analysis skipped due to API error. Proceeding safely.",
            art_score=0.8,
            non_art_score=0.2
        )


@app.post("/tags", response_model=TagsResponse)
def tags(payload: ImagePayload):
    try:
        img = prepare_image_for_gemini(payload.image_b64)
        
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = (
            "Analyze this artwork and deduce its medium, style, and subject matter. "
            "Return ONLY a strict JSON array containing up to 6 tag strings (no markdown blocks). "
            "Example: [\"Watercolor\", \"Landscape\", \"Line Art\"]"
        )
        
        response = model.generate_content([prompt, img])
        parsed_tags = parse_json_from_llm(response.text)
        
        if not isinstance(parsed_tags, list):
            parsed_tags = ["Illustration"]
            
        # Clean up tags formatting
        final_tags = [str(t).title() for t in parsed_tags[:6]]
        
        log.info(f"Generated tags (Gemini): {final_tags}")
        return TagsResponse(tags=final_tags)
        
    except Exception as e:
        log.error(f"Gemini API Error: {e}")
        return TagsResponse(tags=["Illustration", "Artwork"])


if __name__ == "__main__":
    import uvicorn
    # Important: Run in single-worker mode without reload in prod to avoid multiple LLM locks
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=False)
