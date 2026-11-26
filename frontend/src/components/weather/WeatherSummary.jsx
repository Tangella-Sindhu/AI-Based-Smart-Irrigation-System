"use client";

import {
  Bot,
  CircleAlert,
  CheckCircle2,
} from "lucide-react";

import ListenButton from "@/components/common/ListenButton";
import { useLanguage } from "@/context/LanguageContext";

export default function WeatherSummary() {
  const { language } = useLanguage();

  const listenText = `
    AI Weather Summary.

    Weather conditions are suitable for crop growth today.

    Moderate rainfall is expected within the next 24 hours.

    AI recommends postponing irrigation until tomorrow morning
    to reduce unnecessary water usage.

    Confidence Score: 96 percent.
  `;

  return (
    <div
      className="
        h-full
        rounded-3xl
        border
        border-slate-200
        bg-white
        p-5
        shadow-sm
        sm:p-6
        dark:border-slate-700
        dark:bg-slate-900
      "
    >
      {/* Header */}

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Bot
            className="
              h-7
              w-7
              shrink-0
              text-emerald-600
              dark:text-emerald-400
            "
          />

          <h2
            className="
              text-xl
              font-bold
              text-slate-900
              sm:text-2xl
              dark:text-white
            "
          >
            AI Weather Summary
          </h2>
        </div>

        {/* Listen */}

        <div
          className="shrink-0"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <ListenButton
            value={listenText}
            language={language}
          />
        </div>
      </div>

      {/* Summary */}

      <div className="mt-6 space-y-4">

        {/* Good Conditions */}

        <div className="flex gap-3">
          <CheckCircle2
            className="
              mt-1
              shrink-0
              text-green-600
              dark:text-green-400
            "
          />

          <p
            className="
              text-sm
              leading-6
              text-slate-700
              dark:text-slate-300
            "
          >
            Weather conditions are suitable for crop growth today.
          </p>
        </div>

        {/* Rain Warning */}

        <div className="flex gap-3">
          <CircleAlert
            className="
              mt-1
              shrink-0
              text-yellow-500
              dark:text-yellow-400
            "
          />

          <p
            className="
              text-sm
              leading-6
              text-slate-700
              dark:text-slate-300
            "
          >
            Moderate rainfall is expected within the next 24 hours.
          </p>
        </div>

        {/* AI Recommendation */}

        <div className="flex gap-3">
          <Bot
            className="
              mt-1
              shrink-0
              text-emerald-600
              dark:text-emerald-400
            "
          />

          <p
            className="
              text-sm
              leading-6
              text-slate-700
              dark:text-slate-300
            "
          >
            AI recommends postponing irrigation until tomorrow morning to
            reduce unnecessary water usage.
          </p>
        </div>

      </div>

      {/* Confidence Score */}

      <div
        className="
          mt-6
          rounded-xl
          border
          border-emerald-200
          bg-emerald-50
          p-4
          dark:border-emerald-800
          dark:bg-emerald-950/40
        "
      >
        <p
          className="
            text-sm
            font-medium
            text-emerald-700
            dark:text-emerald-300
          "
        >
          Confidence Score
        </p>

        <h3
          className="
            mt-1
            text-3xl
            font-bold
            text-emerald-700
            dark:text-emerald-300
          "
        >
          96%
        </h3>
      </div>

    </div>
  );
}