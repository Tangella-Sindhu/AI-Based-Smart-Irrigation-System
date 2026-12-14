const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

// ============================================================
// LANGUAGE NAME → SARVAM LANGUAGE CODE
// ============================================================

const LANGUAGE_CODES = {
  English: "en",
  Hindi: "hi",
  Telugu: "te",
  Tamil: "ta",
  Kannada: "kn",
  Marathi: "mr",
  Gujarati: "gu",
  Bengali: "bn",
  Punjabi: "pa",
  Malayalam: "ml",
  Odia: "or",
};

// ============================================================
// CACHE SETTINGS
// ============================================================

const CACHE_KEY = "sarvam_translation_cache";

// In-memory cache for the current browser session.
const memoryCache = new Map();

// Requests currently being processed.
// Prevents duplicate requests for the same text.
const pendingRequests = new Map();

// ============================================================
// LOAD CACHE FROM LOCAL STORAGE
// ============================================================

function loadCache() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const stored = localStorage.getItem(CACHE_KEY);

    if (!stored) {
      return;
    }

    const parsed = JSON.parse(stored);

    if (!parsed || typeof parsed !== "object") {
      return;
    }

    Object.entries(parsed).forEach(
      ([key, value]) => {
        if (typeof value === "string") {
          memoryCache.set(key, value);
        }
      }
    );
  } catch (error) {
    console.error(
      "Failed to load translation cache:",
      error
    );
  }
}

// ============================================================
// SAVE CACHE TO LOCAL STORAGE
// ============================================================

function saveCache() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const cacheObject =
      Object.fromEntries(memoryCache);

    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify(cacheObject)
    );
  } catch (error) {
    console.error(
      "Failed to save translation cache:",
      error
    );
  }
}

// ============================================================
// INITIALIZE CACHE
// ============================================================

if (typeof window !== "undefined") {
  loadCache();
}

// ============================================================
// CACHE KEY
// ============================================================

function createCacheKey(
  text,
  languageCode
) {
  return `${languageCode}::${text}`;
}

// ============================================================
// TRANSLATE TEXT
// ============================================================

export async function translateText(
  text,
  targetLanguage
) {
  if (!text) {
    return text;
  }

  const languageCode =
    LANGUAGE_CODES[targetLanguage] ||
    targetLanguage;

  // English needs no translation.
  if (
    !languageCode ||
    languageCode === "en"
  ) {
    return text;
  }

  const trimmedText = text.trim();

  if (!trimmedText) {
    return text;
  }

  const cacheKey = createCacheKey(
    trimmedText,
    languageCode
  );

  // ==========================================================
  // 1. MEMORY CACHE
  // ==========================================================

  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey);
  }

  // ==========================================================
  // 2. EXISTING REQUEST
  // ==========================================================

  if (pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  // ==========================================================
  // 3. API REQUEST
  // ==========================================================

  const request = (async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/translate`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            text: trimmedText,
            target_language:
              languageCode,
          }),
        }
      );

      if (!response.ok) {
        console.error(
          "Translation API failed:",
          response.status
        );

        return text;
      }

      const data =
        await response.json();

      const translated =
        data.translated_text ||
        text;

      // ========================================================
      // SAVE SUCCESSFUL TRANSLATION
      // ========================================================

      if (
        translated &&
        translated !== text
      ) {
        memoryCache.set(
          cacheKey,
          translated
        );

        saveCache();
      }

      return translated;
    } catch (error) {
      console.error(
        "Translation failed:",
        error
      );

      return text;
    } finally {
      pendingRequests.delete(
        cacheKey
      );
    }
  })();

  pendingRequests.set(
    cacheKey,
    request
  );

  return request;
}

// ============================================================
// CLEAR TRANSLATION CACHE
// ============================================================

export function clearTranslationCache() {
  memoryCache.clear();

  pendingRequests.clear();

  if (typeof window !== "undefined") {
    localStorage.removeItem(
      CACHE_KEY
    );
  }
}

// ============================================================
// GET CACHE SIZE
// ============================================================

export function getTranslationCacheSize() {
  return memoryCache.size;
}
