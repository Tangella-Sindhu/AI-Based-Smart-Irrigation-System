import os

from dotenv import load_dotenv
from sarvamai import SarvamAI


load_dotenv()


# ============================================================
# LANGUAGE NAME → SARVAM LANGUAGE CODE
# ============================================================

LANGUAGE_CODES = {
    "English": "en-IN",
    "Hindi": "hi-IN",
    "Telugu": "te-IN",
    "Tamil": "ta-IN",
    "Kannada": "kn-IN",
    "Marathi": "mr-IN",
    "Gujarati": "gu-IN",
    "Bengali": "bn-IN",
    "Punjabi": "pa-IN",
    "Malayalam": "ml-IN",
    "Odia": "od-IN",
}


# ============================================================
# LANGUAGE RESOLVER
# ============================================================

def resolve_language_code(language):

    if not language:
        raise ValueError(
            "Language is required."
        )

    language = str(language).strip()


    # --------------------------------------------------------
    # Already a full Sarvam language code
    # Example: te-IN, hi-IN
    # --------------------------------------------------------

    if language in LANGUAGE_CODES.values():
        return language


    # --------------------------------------------------------
    # Short language codes from frontend
    # Example: te → te-IN
    # --------------------------------------------------------

    SHORT_CODES = {
        "en": "en-IN",
        "hi": "hi-IN",
        "te": "te-IN",
        "ta": "ta-IN",
        "kn": "kn-IN",
        "mr": "mr-IN",
        "gu": "gu-IN",
        "bn": "bn-IN",
        "pa": "pa-IN",
        "ml": "ml-IN",
        "od": "od-IN",
    }

    if language.lower() in SHORT_CODES:
        return SHORT_CODES[language.lower()]


    # --------------------------------------------------------
    # Language name from frontend
    # Example: Telugu → te-IN
    # --------------------------------------------------------

    if language in LANGUAGE_CODES:
        return LANGUAGE_CODES[language]


    # --------------------------------------------------------
    # Case-insensitive language name lookup
    # Example: telugu / TELUGU / Telugu
    # --------------------------------------------------------

    normalized = language.lower()

    for name, code in LANGUAGE_CODES.items():

        if name.lower() == normalized:
            return code


    raise ValueError(
        f"Unsupported language: {language}"
    )


# ============================================================
# SARVAM CLIENT
# ============================================================

def get_client():

    api_key = os.getenv(
        "SARVAM_API_KEY"
    )

    if not api_key:
        raise RuntimeError(
            "SARVAM_API_KEY is not configured."
        )

    return SarvamAI(
        api_subscription_key=api_key
    )


# ============================================================
# SPEECH TO TEXT
# ============================================================

def speech_to_text(
    audio_file,
    language,
):

    if not audio_file:
        raise ValueError(
            "Audio file is required."
        )


    language_code = resolve_language_code(
        language
    )


    client = get_client()


    response = client.speech_to_text.transcribe(
        file=audio_file,
        model="saaras:v3",
        language_code=language_code,
        mode="transcribe",
    )


    return {
        "transcript": response.transcript,
        "language_code": response.language_code,
    }


# ============================================================
# TEXT TO SPEECH
# ============================================================

def text_to_speech(
    text: str,
    language,
):

    if not text or not text.strip():
        raise ValueError(
            "Text is required."
        )


    language_code = resolve_language_code(
        language
    )


    client = get_client()


    response = client.text_to_speech.convert(
        text=text.strip(),
        model="bulbul:v3",
        language_code=language_code,
        speaker="shubh",
    )


    if not response.audios:
        raise RuntimeError(
            "Sarvam returned no audio."
        )


    return {
        "audio_base64": response.audios[0],
        "language_code": language_code,
    }