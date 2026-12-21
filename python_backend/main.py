"""
CyberGuard Companion Python FastAPI Backend
Provides scikit-learn TF-IDF + Logistic Regression / Linear SVM inference
and Google Safe Browsing v4 threat intelligence lookups.
"""
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from ml_pipeline import CyberGuardMLPipeline
from safe_browsing import check_safe_browsing

app = FastAPI(
    title="CyberGuard Multilingual Scam Detection API",
    version="1.0.0",
    description="Research companion API supporting Sinhala, Tamil, English, Singlish, Tanglish, and code-mixed messages.",
)

pipeline = CyberGuardMLPipeline()


class MessageRequest(BaseModel):
    message: str = Field(..., min_length=3, max_length=5000)
    selected_language: str = "auto"


class UrlCheckRequest(BaseModel):
    url: str = Field(..., min_length=4, max_length=2048)


@app.get("/health")
def health():
    return {
        "ok": True,
        "model_trained": pipeline.is_trained,
        "model_architecture": pipeline.active_architecture,
    }


@app.post("/api/ml/predict")
def predict_message(payload: MessageRequest):
    if not pipeline.is_trained:
        return {
            "status": "preliminary_untrained",
            "message": "No external labelled dataset has been fitted yet. Call train() with verified train split data.",
            "probability_scam": None,
        }
    return pipeline.predict(payload.message)


@app.post("/api/threat-intel/check")
async def threat_intel_check(payload: UrlCheckRequest):
    try:
        return await check_safe_browsing(payload.url)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
