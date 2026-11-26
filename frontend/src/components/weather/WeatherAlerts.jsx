"use client";

import { useEffect, useState } from "react";

import {
  TriangleAlert,
  CloudRain,
  Sun,
  Wind,
} from "lucide-react";

import { useField } from "@/context/FieldContext";
import { useLanguage } from "@/context/LanguageContext";
import { weatherService } from "@/services/weatherService";

import ListenButton from "@/components/common/ListenButton";

export default function WeatherAlerts() {
  const { selectedField } = useField();
  const { language } = useLanguage();

  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);

  useEffect(() => {
    if (!selectedField?.field_id) {
      setWeather(null);
      setForecast([]);
      return;
    }

    async function loadWeather() {
      try {
        const current =
          await weatherService.getCurrentWeather(
            selectedField.field_id
          );

        setWeather(current);
      } catch (error) {
        console.error(
          "Weather alerts current weather error:",
          error
        );

        setWeather(null);
      }

      try {
        const forecastData =
          await weatherService.getForecast(
            selectedField.field_id
          );

        setForecast(
          Array.isArray(forecastData)
            ? forecastData
            : []
        );
      } catch (error) {
        console.error(
          "Weather alerts forecast error:",
          error
        );

        setForecast([]);
      }
    }

    loadWeather();
  }, [selectedField]);

  const temperature =
    Number(weather?.temperature ?? 0);

  const rainfall =
    Number(weather?.rainfall ?? 0);

  const windSpeed =
    Number(weather?.wind_speed ?? 0);

  /*
   * Look at forecast data to determine whether
   * rain, heat or strong wind is expected.
   */

  const forecastRain =
    forecast.some((item) => {
      const condition = String(
        item?.condition || ""
      ).toLowerCase();

      const rain =
        Number(item?.rainfall ?? 0);

      return (
        condition.includes("rain") ||
        condition.includes("drizzle") ||
        rain > 0
      );
    });

  const forecastHighTemperature =
    forecast.reduce(
      (max, item) => {
        const temp =
          Number(item?.temperature ?? 0);

        return Math.max(max, temp);
      },
      temperature
    );

  const forecastHighWind =
    forecast.reduce(
      (max, item) => {
        const wind =
          Number(
            item?.wind_speed ??
              item?.windSpeed ??
              windSpeed
          );

        return Math.max(max, wind);
      },
      windSpeed
    );

  const alerts = [];

  /* Rain Alert */

  if (forecastRain || rainfall > 0) {
    alerts.push({
      title: "Rain Alert",

      description:
        rainfall > 0
          ? `${rainfall.toFixed(
              2
            )} mm rainfall recorded for the selected field.`
          : "Rain is expected in the upcoming forecast.",

      icon: CloudRain,

      color:
        "text-blue-600 dark:text-blue-400",

      bg:
        "bg-blue-50 dark:bg-blue-950/40",

      border:
        "border-blue-100 dark:border-blue-900",
    });
  }

  /* Heat Alert */

  if (forecastHighTemperature >= 35) {
    alerts.push({
      title: "Heat Alert",

      description:
        `High temperature of ${forecastHighTemperature.toFixed(
          1
        )}°C expected for the selected field.`,

      icon: Sun,

      color:
        "text-orange-600 dark:text-orange-400",

      bg:
        "bg-orange-50 dark:bg-orange-950/40",

      border:
        "border-orange-100 dark:border-orange-900",
    });
  }

  /* Wind Alert */

  if (forecastHighWind >= 15) {
    alerts.push({
      title: "Wind Alert",

      description:
        `Strong winds up to ${forecastHighWind.toFixed(
          1
        )} km/h are expected for the selected field.`,

      icon: Wind,

      color:
        "text-slate-600 dark:text-slate-300",

      bg:
        "bg-slate-100 dark:bg-slate-800",

      border:
        "border-slate-200 dark:border-slate-700",
    });
  }

  /* =========================================================
     TEXT FOR LISTEN BUTTON
     ========================================================= */

  const listenText =
    !selectedField
      ? "Weather Alerts. Select a field to view weather alerts."
      : !weather
        ? `Weather Alerts for ${selectedField.field_name}. Weather data is not available.`
        : alerts.length === 0
          ? `Weather Alerts for ${selectedField.field_name}. No significant rain, heat, or wind conditions are currently detected.`
          : `Weather Alerts for ${selectedField.field_name}. ${
              alerts
                .map(
                  (alert) =>
                    `${alert.title}. ${alert.description}`
                )
                .join(" ")
            }`;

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
          <TriangleAlert
            className="
              h-6
              w-6
              shrink-0
              text-yellow-500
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
              Weather Alerts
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

      {/* No Field */}

      {!selectedField ? (
        <p
          className="
            text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          Select a field to view weather alerts.
        </p>
      ) : !weather ? (
        /* Weather unavailable */

        <p
          className="
            text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          Weather data not available.
        </p>
      ) : alerts.length === 0 ? (
        /* No Alerts */

        <div
          className="
            rounded-2xl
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
              font-semibold
              text-emerald-700
              dark:text-emerald-300
            "
          >
            No Weather Alerts
          </p>

          <p
            className="
              mt-1
              text-sm
              text-emerald-600
              dark:text-emerald-400
            "
          >
            No significant rain, heat, or wind conditions
            are currently detected for{" "}
            {selectedField.field_name}.
          </p>
        </div>
      ) : (
        /* Alerts */

        <div className="space-y-4">
          {alerts.map((alert) => {
            const Icon = alert.icon;

            return (
              <div
                key={alert.title}
                className={`
                  flex
                  items-start
                  gap-4
                  rounded-2xl
                  border
                  p-4
                  ${alert.bg}
                  ${alert.border}
                `}
              >
                <Icon
                  className={`
                    h-6
                    w-6
                    shrink-0
                    ${alert.color}
                  `}
                />

                <div className="min-w-0">
                  <h3
                    className="
                      font-semibold
                      text-slate-900
                      dark:text-white
                    "
                  >
                    {alert.title}
                  </h3>

                  <p
                    className="
                      mt-1
                      text-sm
                      leading-6
                      text-slate-600
                      dark:text-slate-300
                    "
                  >
                    {alert.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}