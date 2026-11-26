"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { translateText } from "@/services/translationService";

const LanguageContext = createContext(null);

export const LANGUAGES = [
  { name: "English", code: "en" },
  { name: "Hindi", code: "hi" },
  { name: "Telugu", code: "te" },
  { name: "Tamil", code: "ta" },
  { name: "Kannada", code: "kn" },
  { name: "Marathi", code: "mr" },
  { name: "Gujarati", code: "gu" },
  { name: "Bengali", code: "bn" },
  { name: "Punjabi", code: "pa" },
  { name: "Malayalam", code: "ml" },
  { name: "Odia", code: "or" },
];

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState("English");

  // Prevent multiple translation jobs from running together.
  const translatingRef = useRef(false);

  // Stores original English text for translated DOM nodes.
  const translatedNodesRef = useRef(new Map());

  // Local cache for translations.
  const translationCacheRef = useRef(new Map());

  // Timer for React UI updates.
  const translationTimerRef = useRef(null);

  // ============================================================
  // LOAD SAVED LANGUAGE
  // ============================================================

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        return;
      }

      const user = JSON.parse(storedUser);

      if (user?.preferred_language) {
        setLanguageState(user.preferred_language);
      }
    } catch (error) {
      console.error(
        "Failed to load language preference:",
        error
      );
    }
  }, []);

  // ============================================================
  // SET LANGUAGE
  // ============================================================

  const setLanguage = (newLanguage) => {
    if (!newLanguage) {
      return;
    }

    setLanguageState(newLanguage);

    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const user = JSON.parse(storedUser);

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...user,
            preferred_language: newLanguage,
          })
        );
      }
    } catch (error) {
      console.error(
        "Failed to save language preference:",
        error
      );
    }
  };

  // ============================================================
  // RESTORE ORIGINAL ENGLISH TEXT
  // ============================================================

  const restoreOriginalText = () => {
    translatedNodesRef.current.forEach(
      (originalText, textNode) => {
        if (
          textNode &&
          textNode.isConnected
        ) {
          textNode.textContent = originalText;
        }
      }
    );

    translatedNodesRef.current.clear();
  };

  // ============================================================
  // CHECK WHETHER TEXT NODE SHOULD BE TRANSLATED
  // ============================================================

  const shouldTranslateNode = (textNode) => {
    if (
      !textNode ||
      !textNode.isConnected
    ) {
      return false;
    }

    const parent = textNode.parentElement;

    if (!parent) {
      return false;
    }

    if (!(parent instanceof HTMLElement)) {
      return false;
    }

    const tag =
      parent.tagName.toLowerCase();

    // Do not translate these.
    if (
      tag === "script" ||
      tag === "style" ||
      tag === "noscript" ||
      tag === "template" ||
      tag === "textarea"
    ) {
      return false;
    }

    // Do not translate form controls.
    if (
      tag === "input" ||
      tag === "select" ||
      tag === "option"
    ) {
      return false;
    }

    // Explicitly protected content.
    if (
      parent.hasAttribute(
        "data-no-translate"
      )
    ) {
      return false;
    }

    // Check parents for protected content.
    let current =
      parent.parentElement;

    while (current) {
      if (
        current.hasAttribute &&
        current.hasAttribute(
          "data-no-translate"
        )
      ) {
        return false;
      }

      const currentTag =
        current.tagName?.toLowerCase();

      if (
        currentTag === "script" ||
        currentTag === "style" ||
        currentTag === "noscript"
      ) {
        return false;
      }

      current =
        current.parentElement;
    }

    const text =
      textNode.textContent || "";

    const trimmed =
      text.trim();

    if (!trimmed) {
      return false;
    }

    // Ignore pure numbers/symbols.
    if (
      /^[\d\s%°.,:+\-*/()]+$/.test(
        trimmed
      )
    ) {
      return false;
    }

    return true;
  };

  // ============================================================
  // TRANSLATE PAGE
  // ============================================================

  const translatePage = async () => {
    if (
      typeof window === "undefined" ||
      translatingRef.current
    ) {
      return;
    }

    // ==========================================================
    // ENGLISH
    // ==========================================================

    if (language === "English") {
      restoreOriginalText();
      return;
    }

    translatingRef.current = true;

    try {
      // Always restore original English first.
      restoreOriginalText();

      const walker =
        document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT
        );

      const textNodes = [];

      let node;

      while (
        (node = walker.nextNode())
      ) {
        if (
          shouldTranslateNode(node)
        ) {
          textNodes.push(node);
        }
      }

      // ========================================================
      // PREPARE TRANSLATION JOBS
      // ========================================================

      const translationJobs =
        textNodes.map(
          async (textNode) => {
            if (
              !textNode ||
              !textNode.isConnected
            ) {
              return;
            }

            const originalText =
              textNode.textContent || "";

            const trimmed =
              originalText.trim();

            if (!trimmed) {
              return;
            }

            const cacheKey =
              `${language}::${trimmed}`;

            // --------------------------------------------------
            // CACHE
            // --------------------------------------------------

            let translated =
              translationCacheRef.current.get(
                cacheKey
              );

            // --------------------------------------------------
            // SARVAM
            // --------------------------------------------------

            if (!translated) {
              try {
                translated =
                  await translateText(
                    originalText,
                    language
                  );
              } catch (error) {
                console.error(
                  `Translation failed for "${trimmed}":`,
                  error
                );

                return;
              }

              if (translated) {
                translationCacheRef.current.set(
                  cacheKey,
                  translated
                );
              }
            }

            // --------------------------------------------------
            // APPLY
            // --------------------------------------------------

            if (
              translated &&
              translated !== originalText &&
              textNode.isConnected
            ) {
              translatedNodesRef.current.set(
                textNode,
                originalText
              );

              textNode.textContent =
                translated;
            }
          }
        );

      // ========================================================
      // RUN ALL TRANSLATIONS IN PARALLEL
      // ========================================================

      await Promise.all(
        translationJobs
      );
    } catch (error) {
      console.error(
        "Global Sarvam translation failed:",
        error
      );
    } finally {
      translatingRef.current = false;
    }
  };

  // ============================================================
  // TRANSLATE WHEN LANGUAGE CHANGES
  // ============================================================

  useEffect(() => {
    if (
      typeof window === "undefined"
    ) {
      return;
    }

    if (translationTimerRef.current) {
      clearTimeout(
        translationTimerRef.current
      );
    }

    translationTimerRef.current =
      setTimeout(() => {
        translatePage();
      }, 300);

    return () => {
      if (
        translationTimerRef.current
      ) {
        clearTimeout(
          translationTimerRef.current
        );
      }
    };
  }, [language]);

  // ============================================================
  // WATCH FOR NEW REACT UI
  // ============================================================

  useEffect(() => {
    if (
      typeof window === "undefined"
    ) {
      return;
    }

    const observer =
      new MutationObserver(() => {
        if (
          language === "English" ||
          translatingRef.current
        ) {
          return;
        }

        if (
          translationTimerRef.current
        ) {
          clearTimeout(
            translationTimerRef.current
          );
        }

        translationTimerRef.current =
          setTimeout(() => {
            translatePage();
          }, 700);
      });

    observer.observe(
      document.body,
      {
        childList: true,
        subtree: true,
      }
    );

    return () => {
      observer.disconnect();

      if (
        translationTimerRef.current
      ) {
        clearTimeout(
          translationTimerRef.current
        );
      }
    };
  }, [language]);

  // ============================================================
  // DIRECT TRANSLATION FUNCTION
  // ============================================================

  const translate = async (text) => {
    if (!text) {
      return text;
    }

    if (language === "English") {
      return text;
    }

    const cacheKey =
      `${language}::${text.trim()}`;

    const cached =
      translationCacheRef.current.get(
        cacheKey
      );

    if (cached) {
      return cached;
    }

    try {
      const translated =
        await translateText(
          text,
          language
        );

      if (translated) {
        translationCacheRef.current.set(
          cacheKey,
          translated
        );
      }

      return translated || text;
    } catch (error) {
      console.error(
        "Translation failed:",
        error
      );

      return text;
    }
  };

  // ============================================================
  // PROVIDER
  // ============================================================

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        translate,
        languages: LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// ============================================================
// HOOK
// ============================================================

export function useLanguage() {
  const context =
    useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage must be used inside LanguageProvider"
    );
  }

  return context;
}