"use client";

import { useLanguage } from "@/context/LanguageContext";
import ListenButton from "@/components/common/ListenButton";

export default function ForecastCard({ day, icon, temp }) {
  const { language } = useLanguage();

  const listenText = `
    Weather forecast for ${day}.
    Temperature: ${temp}.
  `;

  return (
    <div
      className="
        rounded-xl
        border border-slate-200
        bg-white
        p-5
        text-center
        shadow-sm
        transition
        hover:shadow-lg
        dark:border-slate-700
        dark:bg-slate-800
      "
    >
      {/* Header */}

      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          {day}
        </h3>

        <div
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

      {/* Weather Icon */}

      <div className="my-4 text-5xl">
        {icon}
      </div>

      {/* Temperature */}

      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
        {temp}
      </h2>
    </div>
  );
}