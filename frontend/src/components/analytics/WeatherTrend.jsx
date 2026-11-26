"use client";

import {
  Thermometer,
  Droplets,
  CloudRain,
  Wind,
  CloudSun,
} from "lucide-react";

import ListenButton from "@/components/common/ListenButton";
import { useLanguage } from "@/context/LanguageContext";

export default function WeatherTrend({ weather }) {
  const { language } = useLanguage();

  if (!weather) {
    return (
      <div
        className="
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
        <div className="flex items-center justify-between gap-4">
          <h2
            className="
              text-2xl
              font-bold
              text-slate-900
              dark:text-white
            "
          >
            Weather Trend
          </h2>

          <ListenButton
            value="Weather Trend. Weather data is not available."
            language={language}
          />
        </div>

        <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
          Weather data is not available.
        </p>
      </div>
    );
  }

  const temperature = weather.temperature;
  const humidity = weather.humidity;
  const rainfall = weather.rainfall;
  const windSpeed = weather.wind_speed;
  const condition = weather.condition;

  const listenText = `
    Weather Trend.
    Current weather conditions.

    Temperature: ${
      temperature != null ? `${temperature} degrees Celsius` : "not available"
    }.

    Humidity: ${
      humidity != null ? `${humidity} percent` : "not available"
    }.

    Rainfall: ${
      rainfall != null ? `${rainfall} millimetres` : "not available"
    }.

    Wind Speed: ${
      windSpeed != null ? `${windSpeed} metres per second` : "not available"
    }.

    Condition: ${condition || "not available"}.
  `;

  return (
    <div
      className="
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

      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="
              shrink-0
              rounded-xl
              bg-blue-100
              p-3
              dark:bg-blue-950/50
            "
          >
            <CloudSun
              className="
                h-6
                w-6
                text-blue-600
                dark:text-blue-400
              "
            />
          </div>

          <div className="min-w-0">
            <h2
              className="
                text-xl
                font-bold
                text-slate-900
                sm:text-2xl
                dark:text-white
              "
            >
              Weather Trend
            </h2>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Current weather conditions
            </p>
          </div>
        </div>

        {/* Listen */}

        <ListenButton
          value={listenText}
          language={language}
        />
      </div>

      <div className="space-y-4">

        {/* Temperature */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            rounded-xl
            border
            border-blue-100
            bg-blue-50
            p-4
            dark:border-blue-900
            dark:bg-blue-950/40
          "
        >
          <div className="flex items-center gap-3">
            <Thermometer className="h-5 w-5 text-blue-600 dark:text-blue-400" />

            <span className="text-sm text-slate-700 dark:text-slate-300">
              Temperature
            </span>
          </div>

          <strong className="text-sm text-slate-900 dark:text-white">
            {temperature != null
              ? `${temperature}°C`
              : "-"}
          </strong>
        </div>

        {/* Humidity */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            rounded-xl
            border
            border-cyan-100
            bg-cyan-50
            p-4
            dark:border-cyan-900
            dark:bg-cyan-950/40
          "
        >
          <div className="flex items-center gap-3">
            <Droplets className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />

            <span className="text-sm text-slate-700 dark:text-slate-300">
              Humidity
            </span>
          </div>

          <strong className="text-sm text-slate-900 dark:text-white">
            {humidity != null
              ? `${humidity}%`
              : "-"}
          </strong>
        </div>

        {/* Rainfall */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            rounded-xl
            border
            border-emerald-100
            bg-emerald-50
            p-4
            dark:border-emerald-900
            dark:bg-emerald-950/40
          "
        >
          <div className="flex items-center gap-3">
            <CloudRain className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />

            <span className="text-sm text-slate-700 dark:text-slate-300">
              Rainfall
            </span>
          </div>

          <strong className="text-sm text-slate-900 dark:text-white">
            {rainfall != null
              ? `${rainfall} mm`
              : "-"}
          </strong>
        </div>

        {/* Wind */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            rounded-xl
            border
            border-slate-200
            bg-slate-50
            p-4
            dark:border-slate-700
            dark:bg-slate-800
          "
        >
          <div className="flex items-center gap-3">
            <Wind className="h-5 w-5 text-slate-600 dark:text-slate-400" />

            <span className="text-sm text-slate-700 dark:text-slate-300">
              Wind Speed
            </span>
          </div>

          <strong className="text-sm text-slate-900 dark:text-white">
            {windSpeed != null
              ? `${windSpeed} m/s`
              : "-"}
          </strong>
        </div>

        {/* Condition */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            rounded-xl
            border
            border-amber-100
            bg-amber-50
            p-4
            dark:border-amber-900
            dark:bg-amber-950/40
          "
        >
          <div className="flex items-center gap-3">
            <CloudSun className="h-5 w-5 text-amber-600 dark:text-amber-400" />

            <span className="text-sm text-slate-700 dark:text-slate-300">
              Condition
            </span>
          </div>

          <strong className="text-right text-sm text-slate-900 dark:text-white">
            {condition || "-"}
          </strong>
        </div>

      </div>
    </div>
  );
}