"use client";

import { useEffect, useState } from "react";

import {
  Droplets,
  Sun,
  Wind,
  CloudRain,
} from "lucide-react";

import { getCurrentWeather } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

import ListenButton from "@/components/common/ListenButton";

export default function WeatherHighlights() {
  const [weather, setWeather] = useState(null);

  const { language } = useLanguage();

  useEffect(() => {
    loadWeather();
  }, []);

  async function loadWeather() {
    try {
      const data = await getCurrentWeather();
      setWeather(data);
    } catch (error) {
      console.error(error);
    }
  }

  if (!weather) return null;

  const rainChance = Number(weather.rainfall ?? 0);

  const cards = [
    {
      title: "Humidity",
      value: `${weather.humidity}%`,
      icon: Droplets,
      color:
        "text-sky-600 bg-sky-50 dark:text-sky-400 dark:bg-sky-950/40",
    },
    {
      title: "Wind Speed",
      value: `${weather.wind_speed} km/h`,
      icon: Wind,
      color:
        "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800",
    },
    {
      title: "Rain Chance",
      value: `${rainChance}%`,
      icon: CloudRain,
      color:
        "text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-950/40",
    },
    {
      title: "Condition",
      value: weather.condition,
      icon: Sun,
      color:
        "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/40",
    },
  ];

  const listenText = `
    Weather Highlights.

    Humidity: ${weather.humidity} percent.
    Wind Speed: ${weather.wind_speed} kilometers per hour.
    Rain Chance: ${rainChance} percent.
    Condition: ${weather.condition}.
  `;

  return (
    <div
      className="
        rounded-2xl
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

      <div className="mb-5 flex items-center justify-between gap-4">
        <h2
          className="
            text-xl
            font-bold
            text-slate-900
            dark:text-white
          "
        >
          Weather Highlights
        </h2>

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

      {/* Highlight Cards */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="
                group
                rounded-xl
                border
                border-slate-200
                bg-slate-50
                p-5
                transition-all
                duration-200
                hover:border-emerald-200
                hover:shadow-sm
                dark:border-slate-700
                dark:bg-slate-800
                dark:hover:border-emerald-900/40
              "
            >
              <div
                className={`
                  inline-flex
                  rounded-xl
                  p-2.5
                  transition-transform
                  duration-300
                  group-hover:scale-110
                  ${card.color}
                `}
              >
                <Icon className="h-5 w-5" />
              </div>

              <p
                className="
                  mt-4
                  text-xs
                  font-medium
                  uppercase
                  tracking-wider
                  text-slate-500
                  dark:text-slate-400
                "
              >
                {card.title}
              </p>

              <p
                className="
                  mt-1
                  text-xl
                  font-bold
                  text-slate-900
                  dark:text-white
                "
              >
                {card.value}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}