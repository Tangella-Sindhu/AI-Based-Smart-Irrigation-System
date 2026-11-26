"use client";

import { useEffect, useState } from "react";

import { weatherService } from "@/services/weatherService";
import { useField } from "@/context/FieldContext";

export default function ForecastSection() {
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  const { selectedField } = useField();

  useEffect(() => {
    if (!selectedField?.field_id) {
      setForecast([]);
      setLoading(false);
      return;
    }

    loadForecast();
  }, [selectedField]);

  async function loadForecast() {
    try {
      setLoading(true);

      const data = await weatherService.getForecast(
        selectedField.field_id
      );

      setForecast(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error("Forecast Error:", error);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  }

  const getIcon = (condition) => {
    if (!condition) return "🌤️";

    switch (condition.toLowerCase()) {
      case "clear":
        return "☀️";

      case "clouds":
        return "☁️";

      case "rain":
        return "🌧️";

      case "drizzle":
        return "🌦️";

      case "thunderstorm":
        return "⛈️";

      case "snow":
        return "❄️";

      case "mist":
      case "fog":
      case "haze":
        return "🌫️";

      default:
        return "🌤️";
    }
  };

  /* =========================
     NO FIELD
  ========================= */

  if (!selectedField) {
    return (
      <div
        className="
          rounded-3xl
          border
          border-slate-200
          bg-white
          p-10
          text-center
          shadow-sm
          dark:border-slate-700
          dark:bg-slate-900
        "
      >
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          No Field Selected
        </h2>

        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Please select a field from My Fields.
        </p>
      </div>
    );
  }

  /* =========================
     LOADING
  ========================= */

  if (loading) {
    return (
      <div
        className="
          rounded-3xl
          border
          border-slate-200
          bg-white
          p-10
          text-center
          text-slate-700
          shadow-sm
          dark:border-slate-700
          dark:bg-slate-900
          dark:text-slate-200
        "
      >
        Loading Forecast...
      </div>
    );
  }

  /* =========================
     NO FORECAST
  ========================= */

  if (
    !Array.isArray(forecast) ||
    forecast.length === 0
  ) {
    return (
      <div
        className="
          rounded-3xl
          border
          border-slate-200
          bg-white
          p-10
          text-center
          shadow-sm
          dark:border-slate-700
          dark:bg-slate-900
        "
      >
        <h2 className="text-xl font-semibold text-slate-700 dark:text-white">
          Forecast Unavailable
        </h2>

        <p className="mt-2 text-slate-500 dark:text-slate-400">
          No forecast data is available for this field right now.
        </p>
      </div>
    );
  }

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

      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          5-Day Forecast
        </h2>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          5-day weather outlook for your farm
        </p>
      </div>

      {/* Forecast Cards */}

      <div
        className="
          grid
          grid-cols-2
          gap-4
          md:grid-cols-4
          xl:grid-cols-7
        "
      >
        {forecast.map((item) => (
          <div
            key={item.date}
            className="
              rounded-2xl
              border
              border-slate-200
              bg-slate-50
              p-4
              text-center
              transition
              hover:-translate-y-1
              hover:shadow-md
              sm:p-5
              dark:border-slate-700
              dark:bg-slate-800
            "
          >
            {/* Date */}

            <p
              className="
                text-sm
                font-medium
                text-slate-500
                dark:text-slate-400
              "
            >
              {item.date}
            </p>

            {/* Weather Icon */}

            <div className="my-4 text-4xl">
              {getIcon(item.condition)}
            </div>

            {/* Condition */}

            <p
              className="
                min-h-5
                text-sm
                font-medium
                text-slate-700
                dark:text-slate-300
              "
            >
              {item.condition || ""}
            </p>

            {/* Temperature */}

            <h3
              className="
                mt-2
                text-xl
                font-bold
                text-slate-900
                dark:text-white
              "
            >
              {Math.round(item.temperature)}°C
            </h3>

            {/* Humidity */}

            <p
              className="
                mt-2
                text-sm
                text-blue-600
                dark:text-blue-400
              "
            >
              💧 {item.humidity}%
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}