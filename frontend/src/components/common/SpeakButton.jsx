"use client";

import { useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { speechToText } from "@/lib/sarvamVoiceService";

export default function SpeakButton({
  onChange,
  language,
}) {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timeoutRef = useRef(null);

  async function startRecording() {
    try {
      setError("");

      if (!language) {
        setError("Please select a language first.");
        return;
      }

      if (
        !navigator.mediaDevices?.getUserMedia
      ) {
        throw new Error(
          "Microphone is not supported by this browser."
        );
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => {
          track.stop();
        });

        streamRef.current = null;

        const audioBlob = new Blob(
          chunksRef.current,
          {
            type:
              recorder.mimeType ||
              "audio/webm",
          }
        );

        chunksRef.current = [];

        await processRecording(audioBlob);
      };

      recorder.start();
      setRecording(true);

      timeoutRef.current = setTimeout(() => {
        stopRecording();
      }, 30000);
    } catch (error) {
      console.error(
        "Microphone error:",
        error
      );

      setError(
        error?.message ||
          "Unable to access microphone."
      );

      setRecording(false);
    }
  }

  function stopRecording() {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const recorder = recorderRef.current;

    if (
      recorder &&
      recorder.state !== "inactive"
    ) {
      recorder.stop();
    }

    setRecording(false);
  }

  async function processRecording(audioBlob) {
    try {
      if (!audioBlob?.size) {
        throw new Error(
          "No audio was recorded."
        );
      }

      setProcessing(true);
      setError("");

      const result = await speechToText(
        audioBlob,
        language
      );

      const transcript =
        result?.transcript ||
        result?.text ||
        "";

      if (transcript && onChange) {
        onChange(transcript);
      }

      if (!transcript) {
        setError(
          "No speech was recognized."
        );
      }
    } catch (error) {
      console.error(
        "Speech-to-text error:",
        error
      );

      setError(
        error?.message ||
          "Speech recognition failed."
      );
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={
          recording
            ? stopRecording
            : startRecording
        }
        disabled={processing || !language}
        aria-label={
          recording ? "Stop speaking" : "Speak"
        }
        className="
          inline-flex
          items-center
          gap-2
          rounded-lg
          border
          border-slate-300
          bg-white
          px-3
          py-2
          text-sm
          font-medium
          text-slate-700
          transition
          hover:bg-slate-50
          disabled:cursor-not-allowed
          disabled:opacity-50
          dark:border-slate-600
          dark:bg-slate-800
          dark:text-slate-200
          dark:hover:bg-slate-700
        "
      >
        {recording ? (
          <>
            <Square className="h-4 w-4" />
            Stop
          </>
        ) : (
          <>
            <Mic className="h-4 w-4" />
            Speak
          </>
        )}
      </button>

      {processing && (
        <span className="text-sm text-slate-500 dark:text-slate-400">
          Converting...
        </span>
      )}

      {error && (
        <span className="max-w-md text-sm text-red-500">
          {error}
        </span>
      )}
    </div>
  );
}