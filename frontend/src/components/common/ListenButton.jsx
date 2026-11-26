"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, Pause } from "lucide-react";
import { textToSpeech } from "@/lib/sarvamVoiceService";

export default function ListenButton({
  value = "",
  language,
}) {
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);

  const audioRef = useRef(null);
  const requestRef = useRef(0);

  function stopAudio() {
    requestRef.current += 1;

    const audio = audioRef.current;

    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audioRef.current = null;
    }

    setPlaying(false);
    setLoading(false);
  }

  async function handleListen() {
    // Second click: pause/stop current audio
    if (playing || loading) {
      stopAudio();
      return;
    }

    if (!value?.trim() || !language) {
      return;
    }

    const requestId = ++requestRef.current;

    try {
      setLoading(true);

      const result = await textToSpeech(
        value.trim(),
        language
      );

      // User clicked pause while TTS was processing
      if (requestId !== requestRef.current) {
        return;
      }

      if (!result?.audio_base64) {
        throw new Error("No audio data was received.");
      }

      const audio = new Audio(
        `data:audio/wav;base64,${result.audio_base64}`
      );

      audioRef.current = audio;
      setLoading(false);
      setPlaying(true);

      audio.onended = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlaying(false);
        }
      };

      audio.onerror = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlaying(false);
        }
      };

      await audio.play();
    } catch (error) {
      if (requestId !== requestRef.current) {
        return;
      }

      console.error("Text-to-speech error:", error);

      audioRef.current = null;
      setPlaying(false);
      setLoading(false);
    }
  }

  useEffect(() => {
    return () => {
      requestRef.current += 1;

      const audio = audioRef.current;

      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }

      audioRef.current = null;
    };
  }, []);

  return (
    <button
      type="button"
      onClick={handleListen}
      disabled={!value?.trim() || !language}
      aria-label={playing ? "Pause" : "Listen"}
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
      {playing ? (
        <>
          <Pause className="h-4 w-4" />
          Pause
        </>
      ) : (
        <>
          <Volume2 className="h-4 w-4" />
          {loading ? "Loading..." : "Listen"}
        </>
      )}
    </button>
  );
}