import os
from typing import Set

from dotenv import load_dotenv
from sarvamai import SarvamAI


load_dotenv()


SUPPORTED_LANGUAGES: Set[str] = {
    "hi",
    "te",
    "ta",
    "kn",
    "mr",
    "gu",
    "bn",
    "pa",
    "ml",
    "or",
    "en",
}


LANGUAGE_CODES = {
    "hi": "hi-IN",
    "te": "te-IN",
    "ta": "ta-IN",
    "kn": "kn-IN",
    "mr": "mr-IN",
    "gu": "gu-IN",
    "bn": "bn-IN",
    "pa": "pa-IN",
    "ml": "ml-IN",
    "or": "od-IN",
    "en": "en-IN",
}


def translate_text(
    text: str,
    target_language_code: str,
) -> str:

    if text is None:
        return text

    code = (
        target_language_code or ""
    ).strip().lower()

    # English does not need translation.
    if code == "en":
        return text

    # Unsupported language.
    if code not in SUPPORTED_LANGUAGES:
        return text

    api_key = os.getenv("SARVAM_API_KEY")

    # No API key available.
    if not api_key:
        return text

    try:
        client = SarvamAI(
            api_subscription_key=api_key
        )

        response = client.text.translate(
            input=text,
            source_language_code="auto",
            target_language_code=LANGUAGE_CODES[code],
            model="mayura:v1",
        )

        translated_text = response.translated_text

        if (
            isinstance(translated_text, str)
            and translated_text.strip()
        ):
            return translated_text

        return text

    except Exception as error:
        print(
            "Sarvam translation failed:",
            error,
        )

        # Never break the application.
        return text