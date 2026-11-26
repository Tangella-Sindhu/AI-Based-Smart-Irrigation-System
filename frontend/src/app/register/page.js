"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

import {
  Eye,
  EyeOff,
  Mic,
  MicOff,
} from "lucide-react";

import { registerUser } from "@/services/authService";
import { useLanguage } from "@/context/LanguageContext";

const LANGUAGES = [
  { name: "English", code: "English" },
  { name: "Hindi", code: "Hindi" },
  { name: "Telugu", code: "Telugu" },
  { name: "Tamil", code: "Tamil" },
  { name: "Kannada", code: "Kannada" },
  { name: "Marathi", code: "Marathi" },
  { name: "Gujarati", code: "Gujarati" },
  { name: "Bengali", code: "Bengali" },
  { name: "Punjabi", code: "Punjabi" },
  { name: "Malayalam", code: "Malayalam" },
  { name: "Odia", code: "Odia" },
];

export default function Register() {
  const router = useRouter();

  const { setLanguage } = useLanguage();

  const [formData, setFormData] = useState({
    name: "",
    phone_number: "",
    email: "",
    password: "",
    preferred_language: "English",
  });

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [listeningField, setListeningField] =
    useState(null);

  // ============================================================
  // HANDLE FORM CHANGE
  // ============================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "preferred_language") {
      setLanguage(value);
    }
  };

  // ============================================================
  // VOICE LANGUAGE
  // ============================================================

  const getRecognitionLanguage = () => {
    const languageMap = {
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
      languageMap[
        formData.preferred_language
      ] || "en-IN"
    );
  };

  // ============================================================
  // CLEAN PHONE NUMBER
  // ============================================================

  const cleanPhoneNumber = (text) => {
    const digitMap = {
      zero: "0",
      one: "1",
      two: "2",
      three: "3",
      four: "4",
      five: "5",
      six: "6",
      seven: "7",
      eight: "8",
      nine: "9",
    };

    let cleaned = text.toLowerCase();

    Object.entries(digitMap).forEach(
      ([word, digit]) => {
        cleaned = cleaned.replace(
          new RegExp(`\\b${word}\\b`, "g"),
          digit
        );
      }
    );

    cleaned = cleaned.replace(
      /[^0-9+]/g,
      ""
    );

    return cleaned;
  };

  // ============================================================
  // CLEAN EMAIL
  // ============================================================

  const cleanEmail = (text) => {
    let email = text
      .toLowerCase()
      .trim();

    email = email
      .replace(/\s+at\s+/g, "@")
      .replace(/\s+dot\s+/g, ".")
      .replace(/\s+underscore\s+/g, "_")
      .replace(/\s+dash\s+/g, "-")
      .replace(/\s+/g, "");

    return email;
  };

  // ============================================================
  // VOICE TO TEXT
  // ============================================================

  const startVoiceInput = (field) => {
    if (listeningField) {
      return;
    }

    if (typeof window === "undefined") {
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error(
        "Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge."
      );

      return;
    }

    const recognition =
      new SpeechRecognition();

    recognition.lang =
      getRecognitionLanguage();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListeningField(field);

    recognition.onstart = () => {
      if (field === "name") {
        toast.info(
          "Listening... Please say your full name."
        );
      }

      if (field === "phone_number") {
        toast.info(
          "Listening... Please say your phone number."
        );
      }

      if (field === "email") {
        toast.info(
          "Listening... Please say your email address."
        );
      }
    };

    recognition.onresult = (event) => {
      const transcript =
        event.results?.[0]?.[0]?.transcript?.trim() ||
        "";

      if (!transcript) {
        toast.error(
          "No speech detected. Please try again."
        );

        return;
      }

      let value = transcript;

      // NAME
      if (field === "name") {
        value = transcript;
      }

      // PHONE
      if (field === "phone_number") {
        value =
          cleanPhoneNumber(transcript);
      }

      // EMAIL
      if (field === "email") {
        value =
          cleanEmail(transcript);
      }

      setFormData((previous) => ({
        ...previous,
        [field]: value,
      }));

      toast.success(
        field === "name"
          ? "Name captured successfully."
          : field === "phone_number"
            ? "Phone number captured successfully."
            : "Email captured successfully."
      );
    };

    recognition.onerror = (event) => {
      console.error(
        "Voice recognition error:",
        event.error
      );

      if (
        event.error === "not-allowed"
      ) {
        toast.error(
          "Microphone permission was denied. Please allow microphone access."
        );
      } else if (
        event.error === "no-speech"
      ) {
        toast.error(
          "No speech detected. Please try again."
        );
      } else if (
        event.error ===
        "audio-capture"
      ) {
        toast.error(
          "No microphone was found on this device."
        );
      } else {
        toast.error(
          "Unable to recognize speech. Please try again."
        );
      }
    };

    recognition.onend = () => {
      setListeningField(null);
    };

    try {
      recognition.start();
    } catch (error) {
      console.error(
        "Failed to start voice recognition:",
        error
      );

      setListeningField(null);

      toast.error(
        "Unable to start voice input. Please try again."
      );
    }
  };

  // ============================================================
  // REGISTER
  // ============================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      await registerUser(formData);

      setLanguage(
        formData.preferred_language
      );

      toast.success(
        "Account created successfully! Please login."
      );

      router.push("/login");
    } catch (error) {
      toast.error(
        error?.message ||
          "Unable to connect. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // VOICE BUTTON
  // ============================================================

  const VoiceButton = ({ field, label }) => {
    const isListening =
      listeningField === field;

    return (
      <button
        type="button"
        onClick={() =>
          startVoiceInput(field)
        }
        disabled={
          listeningField !== null ||
          loading
        }
        className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 transition ${
          isListening
            ? "text-red-500"
            : "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
        } disabled:cursor-not-allowed disabled:opacity-50`}
        aria-label={
          isListening
            ? `Listening for ${label}`
            : `Enter ${label} using voice`
        }
        title={
          isListening
            ? "Listening..."
            : "Voice input"
        }
      >
        {isListening ? (
          <MicOff size={18} />
        ) : (
          <Mic size={18} />
        )}
      </button>
    );
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 to-white px-4">

      <Card className="w-full max-w-md border-slate-200 p-8 shadow-sm">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="mb-8 text-center">

          <div className="mb-4 flex justify-center">
            <div className="text-4xl">
              🌱
            </div>
          </div>

          <h1 className="text-3xl font-bold text-emerald-700">
            SmartIrrigation
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Create Your Account
          </p>

        </div>

        {/* =====================================================
            REGISTRATION FORM
        ===================================================== */}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {/* =================================================
              FULL NAME
          ================================================= */}

          <div>

            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>

            <div className="relative">

              <Input
                id="name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
                className="rounded-lg border-slate-200 pr-12"
              />

              <VoiceButton
                field="name"
                label="your full name"
              />

            </div>

            {listeningField ===
              "name" && (
              <p className="mt-1.5 text-xs text-emerald-600">
                🎤 Listening... Say your full
                name.
              </p>
            )}

          </div>

          {/* =================================================
              PHONE NUMBER
          ================================================= */}

          <div>

            <label
              htmlFor="phone_number"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Phone Number
            </label>

            <div className="relative">

              <Input
                id="phone_number"
                type="tel"
                name="phone_number"
                placeholder="Enter your phone number"
                value={
                  formData.phone_number
                }
                onChange={handleChange}
                autoComplete="tel"
                required
                className="rounded-lg border-slate-200 pr-12"
              />

              <VoiceButton
                field="phone_number"
                label="your phone number"
              />

            </div>

            {listeningField ===
              "phone_number" && (
              <p className="mt-1.5 text-xs text-emerald-600">
                🎤 Listening... Say your phone
                number.
              </p>
            )}

          </div>

          {/* =================================================
              EMAIL
          ================================================= */}

          <div>

            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>

            <div className="relative">

              <Input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
                className="rounded-lg border-slate-200 pr-12"
              />

              <VoiceButton
                field="email"
                label="your email address"
              />

            </div>

            {listeningField ===
              "email" && (
              <p className="mt-1.5 text-xs text-emerald-600">
                🎤 Listening... Say your email
                address.
              </p>
            )}

          </div>

          {/* =================================================
              PASSWORD
          ================================================= */}

          <div>

            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <div className="relative">

              <Input
                id="password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
                className="rounded-lg border-slate-200 pr-10"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    (previous) =>
                      !previous
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>

          </div>

          {/* =================================================
              PREFERRED LANGUAGE
          ================================================= */}

          <div>

            <label
              htmlFor="preferred_language"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Preferred Language
            </label>

            <select
              id="preferred_language"
              name="preferred_language"
              value={
                formData.preferred_language
              }
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
            >
              {LANGUAGES.map((item) => (
                <option
                  key={item.code}
                  value={item.code}
                >
                  {item.name}
                </option>
              ))}
            </select>

            <p className="mt-1 text-xs text-slate-500">
              Voice input will use this language.
            </p>

          </div>

          {/* =================================================
              REGISTER BUTTON
          ================================================= */}

          <Button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading
              ? "Creating account..."
              : "Register"}
          </Button>

        </form>

        {/* =====================================================
            LOGIN LINK
        ===================================================== */}

        <p className="mt-6 text-center text-sm text-slate-600">

          Already have an account?{" "}

          <Link
            href="/login"
            className="font-semibold text-emerald-600 hover:text-emerald-700"
          >
            Login
          </Link>

        </p>

      </Card>

    </div>
  );
}