// ============================================================
// SARVAM VOICE SERVICE
// ============================================================

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";


// ============================================================
// SPEECH TO TEXT
// ============================================================

export async function speechToText(
  audioBlob,
  language
) {
  if (!audioBlob || audioBlob.size === 0) {
    throw new Error("No audio was recorded.");
  }

  if (!language) {
    throw new Error(
      "Language is required for speech-to-text."
    );
  }

  const formData = new FormData();

  formData.append(
    "audio",
    audioBlob,
    "microphone.webm"
  );

  formData.append(
    "language",
    language
  );

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/speech-to-text`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const errorText =
        await response.text();

      throw new Error(
        `Speech-to-text failed: ${response.status} ${errorText}`
      );
    }

    return await response.json();

  } catch (error) {
    console.error(
      "Speech-to-text error:",
      error
    );

    throw error;
  }
}


// ============================================================
// TEXT TO SPEECH
// ============================================================

export async function textToSpeech(
  text,
  language
) {
  if (!text || !text.trim()) {
    throw new Error(
      "No text provided."
    );
  }

  if (!language) {
    throw new Error(
      "Language is required for text-to-speech."
    );
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/text-to-speech`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          text: text.trim(),
          language: language,
        }),
      }
    );

    if (!response.ok) {
      const errorText =
        await response.text();

      throw new Error(
        `Text-to-speech failed: ${response.status} ${errorText}`
      );
    }

    return await response.json();

  } catch (error) {
    console.error(
      "Text-to-speech error:",
      error
    );

    throw error;
  }
}


// ============================================================
// PLAY SARVAM TTS AUDIO
// ============================================================

export function playBase64Audio(
  audioBase64
) {
  if (!audioBase64) {
    throw new Error(
      "No audio data received."
    );
  }

  const audio = new Audio(
    `data:audio/wav;base64,${audioBase64}`
  );

  return audio.play();
}