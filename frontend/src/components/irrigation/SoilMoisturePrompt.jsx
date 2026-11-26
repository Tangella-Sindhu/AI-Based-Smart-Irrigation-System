"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { speechToText } from "@/lib/sarvamVoiceService";

export default function SoilMoisturePrompt({
  open,
  onClose,
  onSubmit,
  initialValue = "Moist",
}) {
  const [value, setValue] = useState(
    initialValue || "Moist"
  );

  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  const [mediaRecorder, setMediaRecorder] =
    useState(null);

  const [audioChunks, setAudioChunks] =
    useState([]);

  // ============================================================
  // HANDLE VOICE INPUT
  // ============================================================

  async function handleVoiceInput() {
    try {
      setVoiceError("");

      if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setVoiceError(
          "Microphone is not supported by this browser."
        );
        return;
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

      const recorder = new MediaRecorder(stream);

      const chunks = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream
          .getTracks()
          .forEach((track) => track.stop());

        const audioBlob = new Blob(
          chunks,
          {
            type:
              recorder.mimeType ||
              "audio/webm",
          }
        );

        await processVoice(audioBlob);
      };

      recorder.start();

      setMediaRecorder(recorder);
      setAudioChunks(chunks);
      setRecording(true);

      // Automatically stop after 30 seconds
      setTimeout(() => {
        if (recorder.state !== "inactive") {
          recorder.stop();
        }

        setRecording(false);
      }, 30000);

    } catch (error) {
      console.error(
        "Microphone error:",
        error
      );

      setVoiceError(
        error?.message ||
          "Unable to access microphone."
      );

      setRecording(false);
    }
  }

  // ============================================================
  // STOP RECORDING
  // ============================================================

  function stopVoiceRecording() {
    if (
      mediaRecorder &&
      mediaRecorder.state !== "inactive"
    ) {
      mediaRecorder.stop();
    }

    setRecording(false);
  }

  // ============================================================
  // PROCESS VOICE
  // ============================================================

  async function processVoice(audioBlob) {
    try {
      setProcessing(true);
      setVoiceError("");

      const result =
        await speechToText(
          audioBlob,
          "English"
        );

      const transcript =
        result?.transcript
          ?.trim()
          ?.toLowerCase();

      console.log(
        "Sarvam transcript:",
        result?.transcript
      );

      if (!transcript) {
        setVoiceError(
          "No speech was detected. Please try again."
        );
        return;
      }

      // ========================================================
      // DETECT SOIL CONDITION
      // ========================================================

      if (
        transcript.includes("dry")
      ) {
        setValue("Dry");
      } else if (
        transcript.includes("wet")
      ) {
        setValue("Wet");
      } else if (
        transcript.includes("moist") ||
        transcript.includes("moisture")
      ) {
        setValue("Moist");
      } else {
        setVoiceError(
          `I heard "${result.transcript}", but could not identify Dry, Moist, or Wet.`
        );
      }

    } catch (error) {
      console.error(
        "Speech-to-text error:",
        error
      );

      setVoiceError(
        error?.message ||
          "Speech recognition failed."
      );
    } finally {
      setProcessing(false);
    }
  }

  // ============================================================
  // SUBMIT
  // ============================================================

  function handleSubmit() {
    onSubmit(value);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div
        className="
          w-full
          max-w-md
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-6
          shadow-2xl
          dark:border-slate-700
          dark:bg-slate-900
        "
      >

        {/* ======================================================
            HEADING
        ====================================================== */}

        <h2
          className="
            mb-2
            text-xl
            font-bold
            text-slate-900
            dark:text-white
          "
        >
          How does your soil feel today?
        </h2>

        <p
          className="
            mb-4
            text-sm
            leading-6
            text-slate-600
            dark:text-slate-400
          "
        >
          Press a handful of soil from the field. Does it stay
          together when squeezed, or fall apart dry?
        </p>

        {/* ======================================================
            VOICE INPUT
        ====================================================== */}

        <div
          className="
            mb-5
            rounded-xl
            border
            border-emerald-200
            bg-emerald-50
            p-4
            dark:border-emerald-800
            dark:bg-emerald-950/30
          "
        >

          <div className="mb-2 flex items-center justify-between">

            <div>
              <div
                className="
                  font-medium
                  text-emerald-800
                  dark:text-emerald-300
                "
              >
                🎤 Voice Input
              </div>

              <div
                className="
                  text-xs
                  text-emerald-700
                  dark:text-emerald-400
                "
              >
                Say "Dry", "Moist", or "Wet"
              </div>
            </div>

            <button
              type="button"
              onClick={
                recording
                  ? stopVoiceRecording
                  : handleVoiceInput
              }
              disabled={processing}
              className="
                rounded-lg
                bg-emerald-600
                px-4
                py-2
                text-sm
                font-medium
                text-white
                transition
                hover:bg-emerald-700
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {recording
                ? "⏹ Stop"
                : "🎤 Speak"}
            </button>

          </div>

          {recording && (
            <div
              className="
                mt-2
                text-sm
                font-medium
                text-red-600
              "
            >
              🔴 Listening...
            </div>
          )}

          {processing && (
            <div
              className="
                mt-2
                text-sm
                text-slate-600
                dark:text-slate-400
              "
            >
              Converting your speech...
            </div>
          )}

          {voiceError && (
            <div
              className="
                mt-2
                text-sm
                text-red-600
                dark:text-red-400
              "
            >
              {voiceError}
            </div>
          )}

        </div>

        {/* ======================================================
            SOIL OPTIONS
        ====================================================== */}

        <div className="grid gap-3">

          {/* DRY */}

          <label
            className="
              flex
              cursor-pointer
              items-start
              gap-3
              rounded-xl
              border
              border-slate-200
              p-3
              transition
              hover:bg-slate-50
              dark:border-slate-700
              dark:hover:bg-slate-800
            "
          >
            <input
              type="radio"
              name="soil"
              value="Dry"
              checked={value === "Dry"}
              onChange={() => setValue("Dry")}
              className="mt-1"
            />

            <div>
              <div
                className="
                  font-medium
                  text-slate-900
                  dark:text-white
                "
              >
                Dry
              </div>

              <div
                className="
                  text-sm
                  text-slate-600
                  dark:text-slate-400
                "
              >
                Crumbly, falls apart, no cool feel
              </div>
            </div>
          </label>

          {/* MOIST */}

          <label
            className="
              flex
              cursor-pointer
              items-start
              gap-3
              rounded-xl
              border
              border-slate-200
              p-3
              transition
              hover:bg-slate-50
              dark:border-slate-700
              dark:hover:bg-slate-800
            "
          >
            <input
              type="radio"
              name="soil"
              value="Moist"
              checked={value === "Moist"}
              onChange={() => setValue("Moist")}
              className="mt-1"
            />

            <div>
              <div
                className="
                  font-medium
                  text-slate-900
                  dark:text-white
                "
              >
                Moist
              </div>

              <div
                className="
                  text-sm
                  text-slate-600
                  dark:text-slate-400
                "
              >
                Holds shape when squeezed, slightly cool
              </div>
            </div>
          </label>

          {/* WET */}

          <label
            className="
              flex
              cursor-pointer
              items-start
              gap-3
              rounded-xl
              border
              border-slate-200
              p-3
              transition
              hover:bg-slate-50
              dark:border-slate-700
              dark:hover:bg-slate-800
            "
          >
            <input
              type="radio"
              name="soil"
              value="Wet"
              checked={value === "Wet"}
              onChange={() => setValue("Wet")}
              className="mt-1"
            />

            <div>
              <div
                className="
                  font-medium
                  text-slate-900
                  dark:text-white
                "
              >
                Wet
              </div>

              <div
                className="
                  text-sm
                  text-slate-600
                  dark:text-slate-400
                "
              >
                Sticks together, visibly damp or muddy
              </div>
            </div>
          </label>

        </div>

        {/* ======================================================
            BUTTONS
        ====================================================== */}

        <div
          className="
            mt-6
            flex
            flex-col-reverse
            gap-3
            sm:flex-row
            sm:justify-end
          "
        >

          <Button
            variant="outline"
            onClick={onClose}
            className="
              w-full
              sm:w-auto
              dark:border-slate-600
              dark:bg-slate-800
              dark:text-slate-200
              dark:hover:bg-slate-700
            "
          >
            Cancel
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={recording || processing}
            className="
              w-full
              sm:w-auto
            "
          >
            Check Irrigation
          </Button>

        </div>

      </div>
    </div>
  );
}