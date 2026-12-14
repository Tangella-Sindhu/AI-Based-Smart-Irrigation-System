import asyncio
import os

from fastapi import FastAPI, UploadFile, File, Form
from sqlalchemy import text
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.sarvam_service import translate_text
from app.sarvam_voice_service import speech_to_text, text_to_speech

from app.database import engine, Base
from app import models

from app.routes import auth
from app.routes import fields
from app.routes import weather
from app.routes import irrigation
from app.routes import locations
from app.routes import prediction
from app.routes import lookups
from app.routes import notifications
from app.routes import reports

from app.notification_scheduler import notification_scheduler


# ============================================================
# CREATE TABLES
# ============================================================

Base.metadata.create_all(bind=engine)


# ============================================================
# CREATE FASTAPI APP
# ============================================================

app = FastAPI(
    title="SmartIrrigation"
)


# ============================================================
# CORS
# ============================================================

frontend_url = os.getenv("FRONTEND_URL", "").rstrip("/")

allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

if frontend_url:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# REGISTER ALL ROUTERS
# ============================================================

app.include_router(auth.router)
app.include_router(fields.router)
app.include_router(weather.router)
app.include_router(irrigation.router)
app.include_router(locations.router)
app.include_router(prediction.router)
app.include_router(lookups.router)
app.include_router(notifications.router)
app.include_router(reports.router)


# ============================================================
# START NOTIFICATION SCHEDULER
# ============================================================

@app.on_event("startup")
async def start_notification_scheduler():
    asyncio.create_task(
        notification_scheduler()
    )


# ============================================================
# SARVAM TRANSLATION
# ============================================================

class TranslationRequest(BaseModel):
    text: str
    target_language: str


@app.post("/api/translate")
def translate_endpoint(
    payload: TranslationRequest
):
    translated_text = translate_text(
        payload.text,
        payload.target_language
    )

    return {
        "translated_text": translated_text
    }


# ============================================================
# SARVAM SPEECH TO TEXT
# ============================================================

@app.post("/api/speech-to-text")
async def speech_to_text_endpoint(
    audio: UploadFile = File(...),
    language: str = Form("unknown"),
):
    result = speech_to_text(
        audio.file,
        language,
    )

    return result


# ============================================================
# SARVAM TEXT TO SPEECH
# ============================================================

class TTSRequest(BaseModel):
    text: str
    language: str = "English"


@app.post("/api/text-to-speech")
def text_to_speech_endpoint(
    payload: TTSRequest,
):
    result = text_to_speech(
        payload.text,
        payload.language,
    )

    return result


# ============================================================
# HOME
# ============================================================

@app.get("/")
def home():
    return {
        "message": "Backend Running Successfully"
    }


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/health")
def health():

    try:

        with engine.connect() as connection:
            connection.execute(
                text("SELECT 1")
            )

        return {
            "backend": "Running",
            "database": "Connected"
        }

    except Exception as e:

        return {
            "backend": "Running",
            "database": "Disconnected",
            "error": str(e)
        }