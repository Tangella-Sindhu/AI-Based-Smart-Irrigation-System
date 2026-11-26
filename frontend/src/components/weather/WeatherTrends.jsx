"use client";

import { useEffect, useState } from "react";
import { LineChart } from "lucide-react";

import { useField } from "@/context/FieldContext";
import { useLanguage } from "@/context/LanguageContext";
import { weatherService } from "@/services/weatherService";

import ListenButton from "@/components/common/ListenButton";

export default function WeatherTrends() {
  const { selectedField } = useField();
  const { language } = useLanguage();

  const [weather, setWeather] = useState(null);

  useEffect(() => {
    if (!selectedField?.field_id) {
      setWeather(null);
      return;
    }

    async function loadWeather() {
      try {
        const data =
          await weatherService.getCurrentWeather(
            selectedField.field_id
          );

        setWeather(data);
      } catch (error) {
        console.error(
          "Weather trends fetch error:",
          error
        );

        setWeather(null);
      }
    }

    loadWeather();
  }, [selectedField]);

  const temperature =
    Number(weather?.temperature ?? 0);

  const humidity =
    Number(weather?.humidity ?? 0);

  const rainfall =
    Number(weather?.rainfall ?? 0);

  // Convert values to reasonable progress-bar percentages

  const temperatureProgress =
    Math.min(
      Math.max(
        (temperature / 45) * 100,
        0
      ),
      100
    );

  const humidityProgress =
    Math.min(
      Math.max(humidity, 0),
      100
    );

  const rainfallProgress =
    Math.min(
      Math.max(
        (rainfall / 50) * 100,
        0
      ),
      100
    );

  const listenText = `
    Weather Trends
    ${selectedField ? `for ${selectedField.field_name}.` : "."}

    Temperature: ${temperature.toFixed(1)} degrees Celsius.

    Humidity: ${humidity.toFixed(0)} percent.

    Rainfall: ${rainfall.toFixed(2)} millimeters.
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

      <div className="mb-6 flex items-start justify-between gap-4">

        <div className="flex items-center gap-3">
          <LineChart
            className="
              h-6
              w-6
              shrink-0
              text-emerald-600
              dark:text-emerald-400
            "
          />

          <div className="min-w-0">
            <h2
              className="
                text-2xl
                font-bold
                text-slate-900
                dark:text-white
              "
            >
              Weather Trends
            </h2>

            {selectedField && (
              <p
                className="
                  truncate
                  text-sm
                  text-slate-500
                  dark:text-slate-400
                "
              >
                {selectedField.field_name}
              </p>
            )}
          </div>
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

      {!weather ? (
        <p
          className="
            text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          Weather data not available.
        </p>
      ) : (
        <div className="space-y-6">

          {/* TEMPERATURE */}

          <div>
            <div className="mb-2 flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                🌡 Temperature
              </span>

              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                {temperature.toFixed(1)}°C
              </span>
            </div>

            <div
              className="
                h-3
                overflow-hidden
                rounded-full
                bg-slate-200
                dark:bg-slate-700
              "
            >
              <div
                className="
                  h-3
                  rounded-full
                  bg-red-500
                  transition-all
                  duration-500
                "
                style={{
                  width: `${temperatureProgress}%`,
                }}
              />
            </div>
          </div>

          {/* HUMIDITY */}

          <div>
            <div className="mb-2 flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                💧 Humidity
              </span>

              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                {humidity.toFixed(0)}%
              </span>
            </div>

            <div
              className="
                h-3
                overflow-hidden
                rounded-full
                bg-slate-200
                dark:bg-slate-700
              "
            >
              <div
                className="
                  h-3
                  rounded-full
                  bg-blue-500
                  transition-all
                  duration-500
                "
                style={{
                  width: `${humidityProgress}%`,
                }}
              />
            </div>
          </div>

          {/* RAINFALL */}

          <div>
            <div className="mb-2 flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                🌧 Rainfall
              </span>

              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                {rainfall.toFixed(2)} mm
              </span>
            </div>

            <div
              className="
                h-3
                overflow-hidden
                rounded-full
                bg-slate-200
                dark:bg-slate-700
              "
            >
              <div
                className="
                  h-3
                  rounded-full
                  bg-cyan-500
                  transition-all
                  duration-500
                "
                style={{
                  width: `${rainfallProgress}%`,
                }}
              />
            </div>
          </div>

        </div>
      )}
    </div>
  );
}