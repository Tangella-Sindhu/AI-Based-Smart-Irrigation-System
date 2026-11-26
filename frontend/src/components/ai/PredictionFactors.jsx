"use client";

import ListenButton from "@/components/common/ListenButton";
import { useLanguage } from "@/context/LanguageContext";

export default function PredictionFactors({ prediction }) {
  const { language } = useLanguage();

  if (!prediction) return null;

  const inputs = prediction.ml_inputs || {};

  const factors = [
    [
      "Temperature",
      inputs.temperature_c != null
        ? `${inputs.temperature_c}°C`
        : "-",
    ],
    [
      "Humidity",
      inputs.humidity != null
        ? `${inputs.humidity}%`
        : "-",
    ],
    [
      "Rainfall",
      inputs.rainfall_mm != null
        ? `${inputs.rainfall_mm} mm`
        : "-",
    ],
    [
      "Wind Speed",
      inputs.wind_speed_kmh != null
        ? `${inputs.wind_speed_kmh} km/h`
        : "-",
    ],
    [
      "Soil Moisture",
      inputs.soil_moisture != null
        ? `${inputs.soil_moisture}%`
        : "-",
    ],
    [
      "Crop Stage",
      inputs.crop_growth_stage || "-",
    ],
  ];

  const voiceText = `
    Prediction Factors.
    Temperature: ${
      inputs.temperature_c != null
        ? `${inputs.temperature_c} degrees Celsius`
        : "not available"
    }.
    Humidity: ${
      inputs.humidity != null
        ? `${inputs.humidity} percent`
        : "not available"
    }.
    Rainfall: ${
      inputs.rainfall_mm != null
        ? `${inputs.rainfall_mm} millimeters`
        : "not available"
    }.
    Wind Speed: ${
      inputs.wind_speed_kmh != null
        ? `${inputs.wind_speed_kmh} kilometers per hour`
        : "not available"
    }.
    Soil Moisture: ${
      inputs.soil_moisture != null
        ? `${inputs.soil_moisture} percent`
        : "not available"
    }.
    Crop Stage: ${
      inputs.crop_growth_stage || "not available"
    }.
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
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2
          className="
            text-2xl
            font-bold
            text-slate-900
            dark:text-white
          "
        >
          Prediction Factors
        </h2>

        <ListenButton
          value={voiceText}
          language={language}
        />
      </div>

      <div className="space-y-4">
        {factors.map(([label, value]) => (
          <div
            key={label}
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
            <span
              className="
                text-sm
                text-slate-600
                dark:text-slate-400
              "
            >
              {label}
            </span>

            <span
              className="
                text-right
                font-semibold
                text-slate-900
                dark:text-white
              "
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}