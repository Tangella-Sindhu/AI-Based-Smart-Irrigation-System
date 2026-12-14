"use client";
import { useLanguage } from "@/context/LanguageContext";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { getAuthHeaders } from "@/lib/api";
import { translateText } from "@/services/translationService";

import {
  User,
  Phone,
  Mail,
  Languages,
  Pencil,
  Eye,
  EyeOff,
  Mic,
  MicOff,
} from "lucide-react";

export default function ProfilePage() {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);

  const [farmer, setFarmer] = useState({
    name: "",
    phone: "",
    email: "",
    language: "",
  });

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone_number: "",
    email: "",
    preferred_language: "English",
  });

  const [saving, setSaving] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const [showPwd, setShowPwd] = useState(false);
  const [listeningField, setListeningField] = useState(null);

  // ============================================================
  // SARVAM UI TRANSLATIONS
  // ============================================================

  const [translations, setTranslations] = useState({});

  const uiText = [
    "Farmer Profile",
    "View and manage your personal and farm information.",
    "Edit Profile",
    "Full name",
    "Phone number",
    "Email",
    "Preferred language",
    "Security",
    "Current password",
    "New password",
    "Confirm new password",
    "Cancel",
    "Change Password",
    "Changing...",
    "Save Profile",
    "Saving...",
    "Profile updated",
    "Password changed",
    "New passwords do not match",
    "Error saving profile",
    "Error changing password",
  ];

  useEffect(() => {
    let cancelled = false;

    async function translatePage() {
      const language = farmer.language || "English";

      if (language === "English") {
        setTranslations({});
        return;
      }

      try {
        const entries = await Promise.all(
          uiText.map(async (text) => {
            const translated = await translateText(
              text,
              language
            );

            return [text, translated];
          })
        );

        if (!cancelled) {
          setTranslations(
            Object.fromEntries(entries)
          );
        }
      } catch (error) {
        console.error(
          "Failed to translate Profile page:",
          error
        );

        if (!cancelled) {
          setTranslations({});
        }
      }
    }

    translatePage();

    return () => {
      cancelled = true;
    };
  }, [farmer.language]);

  const t = (text) =>
    translations[text] || text;

  // ============================================================
  // LOAD PROFILE
  // ============================================================

  const loadProfile = async () => {
    if (typeof window === "undefined") return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/auth/me`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const user = data.user || data;

        setFarmer({
          name: user.name || "",
          phone: user.phone_number || "",
          email: user.email || "",
          language:
            user.preferred_language || "English",
        });

        setLanguage(
          user.preferred_language || "English"
        );

        localStorage.setItem(
          "user",
          JSON.stringify(user)
        );

        return;
      }
    } catch (e) {
      console.error(
        "Failed to load profile from /auth/me",
        e
      );
    }

    // ============================================================
    // LOCAL STORAGE FALLBACK
    // ============================================================

    try {
      const stored = localStorage.getItem("user");

      if (stored) {
        const user = JSON.parse(stored);

        setFarmer({
          name: user.name || "",
          phone: user.phone_number || "",
          email: user.email || "",
          language:
            user.preferred_language || "English",
        });

        setLanguage(
          user.preferred_language || "English"
        );
      }
    } catch (e) {
      console.error(
        "Failed to load profile from local storage",
        e
      );
    }
  };

  // ============================================================
  // LOAD PROFILE ON PAGE LOAD
  // ============================================================

  useEffect(() => {
    loadProfile();
  }, []);

  // ============================================================
  // VOICE TO TEXT
  // ============================================================

  const getSpeechLanguage = () => {
    const languages = {
      English: "en-IN",
      Hindi: "hi-IN",
      Telugu: "te-IN",
      Tamil: "ta-IN",
      Kannada: "kn-IN",
      Marathi: "mr-IN",
      Gujarati: "gu-IN",
      Bengali: "bn-IN",
      Punjabi: "pa-IN",
      Malayalam: "ml-IN",
      Odia: "or-IN",
    };

    return (
      languages[profileForm.preferred_language] ||
      "en-IN"
    );
  };

  const handleVoiceInput = (field) => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error(
        "Voice input is not supported in this browser."
      );
      return;
    }

    if (listeningField) return;

    const recognition = new SpeechRecognition();

    recognition.lang = getSpeechLanguage();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListeningField(field);

    recognition.onresult = (event) => {
      const transcript =
        event.results[0][0].transcript.trim();

      setProfileForm((prev) => ({
        ...prev,
        [field]: transcript,
      }));
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        toast.error(
          "Microphone permission was denied."
        );
      } else if (event.error === "no-speech") {
        toast.error(
          "No speech detected. Please try speaking again."
        );
      } else if (event.error === "aborted") {
        return;
      } else {
        toast.error(
          "Unable to recognize speech."
        );
      }
    };

    recognition.onend = () => {
      setListeningField(null);
    };

    recognition.start();
  };

  // ============================================================
  // OPEN EDIT PROFILE
  // ============================================================

  const handleOpen = () => {
    setProfileForm({
      name: farmer.name || "",
      phone_number: farmer.phone || "",
      email: farmer.email || "",
      preferred_language:
        farmer.language || "English",
    });

    setOpen(true);
  };

  // ============================================================
  // SAVE PROFILE
  // ============================================================

  const handleSave = async () => {
    setSaving(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/auth/me`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify(profileForm),
        }
      );

      if (!res.ok) {
        const txt = await res.text();

        throw new Error(
          txt || "Failed to save profile"
        );
      }

      await res.json();

      // Immediately update the profile card
      setFarmer({
        name: profileForm.name || "",
        phone: profileForm.phone_number || "",
        email: profileForm.email || "",
        language:
          profileForm.preferred_language || "English",
      });

      setLanguage(
        profileForm.preferred_language || "English"
      );

      // Keep local storage synchronized
      try {
        const stored = localStorage.getItem("user");

        if (stored) {
          const user = JSON.parse(stored);

          localStorage.setItem(
            "user",
            JSON.stringify({
              ...user,
              name: profileForm.name,
              phone_number:
                profileForm.phone_number,
              email: profileForm.email,
              preferred_language:
                profileForm.preferred_language,
            })
          );
        }
      } catch (storageError) {
        console.error(
          "Failed to update local profile data:",
          storageError
        );
      }

      toast.success(t("Profile updated"));

      setOpen(false);
    } catch (e) {
      console.error(e);

      toast.error(
        e.message || "Error saving profile"
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // CHANGE PASSWORD
  // ============================================================

  const handleChangePassword = async () => {
    if (newPwd !== confirmPwd) {
      toast.error(t("New passwords do not match"));

      return;
    }

    setPwdLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/auth/change-password`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            current_password: currentPwd,
            new_password: newPwd,
          }),
        }
      );

      if (!res.ok) {
        const txt = await res.text();

        throw new Error(
          txt || "Failed to change password"
        );
      }

      toast.success(t("Password changed"));

      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
    } catch (e) {
      console.error(e);

      toast.error(
        e.message || "Error changing password"
      );
    } finally {
      setPwdLoading(false);
    }
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="flex min-h-screen page-bg">
      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-7xl space-y-6">

          {/* =====================================================
              GREEN HEADER
          ===================================================== */}

          <div
            className="
              rounded-3xl
              bg-gradient-to-r
              from-emerald-700
              via-green-600
              to-lime-500
              p-6
              text-white
              shadow-xl
              sm:p-8
            "
          >
            <h1 className="text-3xl font-bold sm:text-4xl">
              Farmer Profile
            </h1>

            <p className="mt-2 text-sm text-emerald-100 sm:text-base">
              View and manage your personal and farm information.
            </p>
          </div>

          {/* =====================================================
              PROFILE CARD
          ===================================================== */}

          <div
            className="
              rounded-3xl
              border
              border-slate-200
              bg-white
              p-5
              shadow-sm
              sm:p-8
              dark:border-slate-700
              dark:bg-slate-900
            "
          >
            <div
              className="
                flex
                flex-col
                gap-6
                sm:flex-row
                sm:items-start
                sm:justify-between
              "
            >

              {/* PROFILE INFORMATION */}

              <div
                className="
                  flex
                  flex-col
                  items-center
                  gap-6
                  sm:flex-row
                  sm:items-start
                "
              >

                <div
                  className="
                    flex
                    h-24
                    w-24
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-emerald-100
                    dark:bg-emerald-950/60
                  "
                >
                  <User
                    size={42}
                    className="
                      text-emerald-600
                      dark:text-emerald-400
                    "
                  />
                </div>

                <div
                  className="
                    space-y-3
                    text-center
                    sm:text-left
                  "
                >

                  <h2
                    className="
                      break-words
                      text-2xl
                      font-bold
                      text-slate-900
                      sm:text-3xl
                      dark:text-white
                    "
                  >
                    {farmer.name}
                  </h2>

                  <p
                    className="
                      flex
                      items-center
                      justify-center
                      gap-2
                      break-all
                      text-slate-600
                      sm:justify-start
                      dark:text-slate-300
                    "
                  >
                    <Phone
                      size={18}
                      className="
                        shrink-0
                        text-emerald-600
                        dark:text-emerald-400
                      "
                    />

                    {farmer.phone}
                  </p>

                  <p
                    className="
                      flex
                      items-center
                      justify-center
                      gap-2
                      break-all
                      text-slate-600
                      sm:justify-start
                      dark:text-slate-300
                    "
                  >
                    <Mail
                      size={18}
                      className="
                        shrink-0
                        text-emerald-600
                        dark:text-emerald-400
                      "
                    />

                    {farmer.email}
                  </p>

                  <p
                    className="
                      flex
                      items-center
                      justify-center
                      gap-2
                      text-slate-600
                      sm:justify-start
                      dark:text-slate-300
                    "
                  >
                    <Languages
                      size={18}
                      className="
                        shrink-0
                        text-emerald-600
                        dark:text-emerald-400
                      "
                    />

                    {farmer.language}
                  </p>

                </div>
              </div>

              {/* EDIT BUTTON */}

              <button
                onClick={handleOpen}
                className="
                  flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-emerald-600
                  px-5
                  py-3
                  font-medium
                  text-white
                  transition
                  hover:bg-emerald-700
                  sm:w-auto
                "
              >
                <Pencil size={18} />
                Edit Profile
              </button>

            </div>

            {/* =====================================================
                EDIT MODAL
            ===================================================== */}

            {open && (
              <div
                className="
                  fixed
                  inset-0
                  z-50
                  flex
                  items-center
                  justify-center
                  px-4
                "
              >

                {/* OVERLAY */}

                <div
                  className="
                    absolute
                    inset-0
                    bg-black/60
                    backdrop-blur-sm
                  "
                  onClick={() => setOpen(false)}
                />

                {/* MODAL */}

                <div
                  className="
                    relative
                    max-h-[90vh]
                    w-full
                    max-w-2xl
                    overflow-y-auto
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white
                    p-5
                    shadow-2xl
                    sm:p-6
                    dark:border-slate-700
                    dark:bg-slate-900
                  "
                >

                  <h3
                    className="
                      mb-4
                      text-xl
                      font-bold
                      text-slate-900
                      dark:text-white
                    "
                  >
                    Edit Profile
                  </h3>

                  {/* =================================================
                      PROFILE FIELDS
                  ================================================= */}

                  <div className="grid gap-4 md:grid-cols-2">

                    {/* FULL NAME */}

                    <div>
                      <label
                        className="
                          text-sm
                          font-medium
                          text-slate-700
                          dark:text-slate-300
                        "
                      >
                        Full name
                      </label>

                      <div className="relative mt-2">
                        <input
                          value={profileForm.name}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              name: e.target.value,
                            })
                          }
                          className="
                            w-full
                            rounded-xl
                            border
                            border-slate-300
                            bg-white
                            p-3
                            pr-12
                            text-slate-900
                            outline-none
                            transition
                            focus:border-emerald-500
                            focus:ring-2
                            focus:ring-emerald-500/20
                            dark:border-slate-600
                            dark:bg-slate-800
                            dark:text-white
                          "
                        />

                        <button
                          type="button"
                          onClick={() => handleVoiceInput("name")}
                          disabled={listeningField !== null}
                          className="
                            absolute
                            right-2
                            top-1/2
                            flex
                            -translate-y-1/2
                            items-center
                            justify-center
                            rounded-lg
                            p-2
                            text-emerald-600
                            transition
                            hover:bg-emerald-50
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            dark:text-emerald-400
                            dark:hover:bg-emerald-950
                          "
                          aria-label="Enter name using voice"
                        >
                          {listeningField === "name" ? (
                            <MicOff className="h-5 w-5" />
                          ) : (
                            <Mic className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* PHONE */}

                    <div>
                      <label
                        className="
                          text-sm
                          font-medium
                          text-slate-700
                          dark:text-slate-300
                        "
                      >
                        Phone number
                      </label>

                      <div className="relative mt-2">
                        <input
                          value={profileForm.phone_number}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              phone_number: e.target.value,
                            })
                          }
                          className="
                            w-full
                            rounded-xl
                            border
                            border-slate-300
                            bg-white
                            p-3
                            pr-12
                            text-slate-900
                            outline-none
                            transition
                            focus:border-emerald-500
                            focus:ring-2
                            focus:ring-emerald-500/20
                            dark:border-slate-600
                            dark:bg-slate-800
                            dark:text-white
                          "
                        />

                        <button
                          type="button"
                          onClick={() =>
                            handleVoiceInput("phone_number")
                          }
                          disabled={listeningField !== null}
                          className="
                            absolute
                            right-2
                            top-1/2
                            flex
                            -translate-y-1/2
                            items-center
                            justify-center
                            rounded-lg
                            p-2
                            text-emerald-600
                            transition
                            hover:bg-emerald-50
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            dark:text-emerald-400
                            dark:hover:bg-emerald-950
                          "
                          aria-label="Enter phone number using voice"
                        >
                          {listeningField === "phone_number" ? (
                            <MicOff className="h-5 w-5" />
                          ) : (
                            <Mic className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* EMAIL */}

                    <div>
                      <label
                        className="
                          text-sm
                          font-medium
                          text-slate-700
                          dark:text-slate-300
                        "
                      >
                        Email
                      </label>

                      <div className="relative mt-2">
                        <input
                          type="email"
                          value={profileForm.email}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              email: e.target.value,
                            })
                          }
                          className="
                            w-full
                            rounded-xl
                            border
                            border-slate-300
                            bg-white
                            p-3
                            pr-12
                            text-slate-900
                            outline-none
                            transition
                            focus:border-emerald-500
                            focus:ring-2
                            focus:ring-emerald-500/20
                            dark:border-slate-600
                            dark:bg-slate-800
                            dark:text-white
                          "
                        />

                        <button
                          type="button"
                          onClick={() => handleVoiceInput("email")}
                          disabled={listeningField !== null}
                          className="
                            absolute
                            right-2
                            top-1/2
                            flex
                            -translate-y-1/2
                            items-center
                            justify-center
                            rounded-lg
                            p-2
                            text-emerald-600
                            transition
                            hover:bg-emerald-50
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            dark:text-emerald-400
                            dark:hover:bg-emerald-950
                          "
                          aria-label="Enter email using voice"
                        >
                          {listeningField === "email" ? (
                            <MicOff className="h-5 w-5" />
                          ) : (
                            <Mic className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* =================================================
                        PREFERRED LANGUAGE
                    ================================================= */}

                    <div>
                      <label
                        className="
                          text-sm
                          font-medium
                          text-slate-700
                          dark:text-slate-300
                        "
                      >
                        Preferred language
                      </label>

                      <select
                        value={
                          profileForm.preferred_language
                        }
                        onChange={(e) => {
                          const selectedLanguage =
                            e.target.value;

                          setProfileForm({
                            ...profileForm,
                            preferred_language:
                              selectedLanguage,
                          });

                          setLanguage(selectedLanguage);
                        }}
                        className="
                          mt-2
                          w-full
                          rounded-xl
                          border
                          border-slate-300
                          bg-white
                          p-3
                          text-slate-900
                          outline-none
                          transition
                          focus:border-emerald-500
                          focus:ring-2
                          focus:ring-emerald-500/20
                          dark:border-slate-600
                          dark:bg-slate-800
                          dark:text-white
                        "
                      >
                        <option value="English">
                          English
                        </option>

                        <option value="Hindi">
                          Hindi
                        </option>

                        <option value="Telugu">
                          Telugu
                        </option>

                        <option value="Tamil">
                          Tamil
                        </option>

                        <option value="Kannada">
                          Kannada
                        </option>

                        <option value="Marathi">
                          Marathi
                        </option>

                        <option value="Gujarati">
                          Gujarati
                        </option>

                        <option value="Bengali">
                          Bengali
                        </option>

                        <option value="Punjabi">
                          Punjabi
                        </option>

                        <option value="Malayalam">
                          Malayalam
                        </option>

                        <option value="Odia">
                          Odia
                        </option>
                      </select>
                    </div>

                  </div>

                  {/* =====================================================
                      SECURITY
                  ===================================================== */}

                  <div className="mt-6">

                    <h4
                      className="
                        text-lg
                        font-semibold
                        text-slate-900
                        dark:text-white
                      "
                    >
                      Security
                    </h4>

                    <div
                      className="
                        mt-3
                        grid
                        gap-3
                        md:grid-cols-2
                      "
                    >

                      {/* CURRENT PASSWORD */}

                      <div>
                        <label
                          className="
                            text-sm
                            font-medium
                            text-slate-700
                            dark:text-slate-300
                          "
                        >
                          Current password
                        </label>

                        <div className="relative">

                          <input
                            type={
                              showPwd
                                ? "text"
                                : "password"
                            }
                            value={currentPwd}
                            onChange={(e) =>
                              setCurrentPwd(
                                e.target.value
                              )
                            }
                            className="
                              mt-2
                              w-full
                              rounded-xl
                              border
                              border-slate-300
                              bg-white
                              p-3
                              pr-10
                              text-slate-900
                              outline-none
                              transition
                              focus:border-emerald-500
                              focus:ring-2
                              focus:ring-emerald-500/20
                              dark:border-slate-600
                              dark:bg-slate-800
                              dark:text-white
                            "
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowPwd(!showPwd)
                            }
                            className="
                              absolute
                              right-3
                              top-1/2
                              -translate-y-1/2
                              text-slate-400
                              hover:text-emerald-500
                            "
                          >
                            {showPwd ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>

                        </div>
                      </div>

                      {/* NEW PASSWORD */}

                      <div>
                        <label
                          className="
                            text-sm
                            font-medium
                            text-slate-700
                            dark:text-slate-300
                          "
                        >
                          New password
                        </label>

                        <input
                          type={
                            showPwd
                              ? "text"
                              : "password"
                          }
                          value={newPwd}
                          onChange={(e) =>
                            setNewPwd(
                              e.target.value
                            )
                          }
                          className="
                            mt-2
                            w-full
                            rounded-xl
                            border
                            border-slate-300
                            bg-white
                            p-3
                            text-slate-900
                            outline-none
                            transition
                            focus:border-emerald-500
                            focus:ring-2
                            focus:ring-emerald-500/20
                            dark:border-slate-600
                            dark:bg-slate-800
                            dark:text-white
                          "
                        />
                      </div>

                      {/* CONFIRM PASSWORD */}

                      <div>
                        <label
                          className="
                            text-sm
                            font-medium
                            text-slate-700
                            dark:text-slate-300
                          "
                        >
                          Confirm new password
                        </label>

                        <input
                          type={
                            showPwd
                              ? "text"
                              : "password"
                          }
                          value={confirmPwd}
                          onChange={(e) =>
                            setConfirmPwd(
                              e.target.value
                            )
                          }
                          className="
                            mt-2
                            w-full
                            rounded-xl
                            border
                            border-slate-300
                            bg-white
                            p-3
                            text-slate-900
                            outline-none
                            transition
                            focus:border-emerald-500
                            focus:ring-2
                            focus:ring-emerald-500/20
                            dark:border-slate-600
                            dark:bg-slate-800
                            dark:text-white
                          "
                        />
                      </div>

                    </div>
                  </div>

                  {/* =====================================================
                      ACTION BUTTONS
                  ===================================================== */}

                  <div
                    className="
                      mt-6
                      flex
                      flex-col
                      gap-3
                      sm:flex-row
                      sm:justify-end
                    "
                  >

                    {/* CANCEL */}

                    <button
                      onClick={() => setOpen(false)}
                      className="
                        rounded-xl
                        border
                        border-slate-300
                        px-4
                        py-2
                        text-slate-700
                        transition
                        hover:bg-slate-100
                        dark:border-slate-600
                        dark:text-slate-300
                        dark:hover:bg-slate-800
                      "
                    >
                      Cancel
                    </button>

                    {/* CHANGE PASSWORD */}

                    <button
                      onClick={handleChangePassword}
                      disabled={pwdLoading}
                      className="
                        rounded-xl
                        border
                        border-slate-300
                        px-4
                        py-2
                        text-slate-700
                        transition
                        hover:bg-slate-100
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                        dark:border-slate-600
                        dark:text-slate-300
                        dark:hover:bg-slate-800
                      "
                    >
                      {pwdLoading
                        ? "Changing..."
                        : "Change Password"}
                    </button>

                    {/* SAVE PROFILE */}

                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="
                        rounded-xl
                        bg-emerald-600
                        px-4
                        py-2
                        font-medium
                        text-white
                        transition
                        hover:bg-emerald-700
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                      "
                    >
                      {saving
                        ? "Saving..."
                        : "Save Profile"}
                    </button>

                  </div>

                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
