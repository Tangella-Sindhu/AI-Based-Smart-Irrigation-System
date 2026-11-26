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

import { loginUser } from "@/services/authService";

export default function Login() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [listening, setListening] = useState(false);

  // ============================================================
  // HANDLE INPUT CHANGE
  // ============================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ============================================================
  // VOICE TO TEXT
  // ============================================================

  const startVoiceInput = () => {
    if (listening) {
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

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);

    recognition.onstart = () => {
      toast.info(
        "Listening... Please say your email address."
      );
    };

    recognition.onresult = (event) => {
      const transcript =
        event.results?.[0]?.[0]?.transcript?.trim() || "";

      if (!transcript) {
        toast.error("No speech detected.");
        return;
      }

      setFormData((previous) => ({
        ...previous,
        email: transcript,
      }));

      toast.success(
        "Email captured successfully."
      );
    };

    // ==========================================================
    // VOICE RECOGNITION ERROR
    // ==========================================================

    recognition.onerror = (event) => {
      // "no-speech" is not a real application error.
      // It simply means the user did not speak.
      if (event.error === "no-speech") {
        return;
      }

      if (event.error === "not-allowed") {
        toast.error(
          "Microphone permission was denied. Please allow microphone access."
        );
        return;
      }

      if (event.error === "audio-capture") {
        toast.error(
          "No microphone was found on this device."
        );
        return;
      }

      console.warn(
        "Voice recognition error:",
        event.error
      );

      toast.error(
        "Unable to recognize speech. Please try again."
      );
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
    } catch (error) {
      console.error(
        "Failed to start voice recognition:",
        error
      );

      setListening(false);

      toast.error(
        "Unable to start voice input. Please try again."
      );
    }
  };

  // ============================================================
  // LOGIN SUBMIT
  // ============================================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading) return;

    if (
      !formData.email.trim() ||
      !formData.password
    ) {
      toast.error(
        "Please enter email and password."
      );
      return;
    }

    setLoading(true);

    try {
      console.log(
        "LOGIN: sending request"
      );

      const data = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      console.log(
        "LOGIN: response received",
        data
      );

      if (!data?.access_token) {
        throw new Error(
          "Login failed: access token not received."
        );
      }

      localStorage.setItem(
        "token",
        data.access_token
      );

      if (data.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      }

      toast.success("Welcome back!");

      // Give React time to finish
      // the current event before navigating.
      setTimeout(() => {
        router.push("/dashboard");
      }, 0);

    } catch (error) {
      console.error(
        "LOGIN ERROR:",
        error
      );

      toast.error(
        error?.message ||
          "Unable to connect. Please try again."
      );

      setLoading(false);
    }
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
            Welcome Back
          </p>

        </div>

        {/* =====================================================
            LOGIN FORM
        ===================================================== */}

        <form
          onSubmit={handleSubmit}
          method="post"
          className="space-y-5"
        >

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

              {/* VOICE BUTTON */}

              <button
                type="button"
                onClick={startVoiceInput}
                disabled={listening || loading}
                className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 transition ${
                  listening
                    ? "text-red-500"
                    : "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                } disabled:cursor-not-allowed disabled:opacity-50`}
                aria-label={
                  listening
                    ? "Listening"
                    : "Enter email using voice"
                }
                title={
                  listening
                    ? "Listening..."
                    : "Voice input"
                }
              >

                {listening ? (
                  <MicOff size={18} />
                ) : (
                  <Mic size={18} />
                )}

              </button>

            </div>

            {/* VOICE STATUS */}

            {listening && (
              <p className="mt-1.5 text-xs text-emerald-600">
                🎤 Listening... Say your email address.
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
                autoComplete="current-password"
                required
                className="rounded-lg border-slate-200 pr-10"
              />

              {/* SHOW / HIDE PASSWORD */}

              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    (previous) => !previous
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
              LOGIN BUTTON
          ================================================= */}

          <Button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </Button>

        </form>

        {/* =====================================================
            REGISTER LINK
        ===================================================== */}

        <p className="mt-6 text-center text-sm text-slate-600">

          Don't have an account?{" "}

          <Link
            href="/register"
            className="font-semibold text-emerald-600 hover:text-emerald-700"
          >
            Create Account
          </Link>

        </p>

      </Card>

    </div>
  );
}