"use client";

import { useEffect, useRef, useState } from "react";

import {
  CloudSun,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  Bot,
  Droplet,
  Clock3,
} from "lucide-react";

import { useField } from "@/context/FieldContext";
import { useLanguage } from "@/context/LanguageContext";

import { weatherService } from "@/services/weatherService";
import { getPrediction } from "@/lib/api";

import ListenButton from "@/components/common/ListenButton";

export default function CurrentWeatherPanel() {
  const { selectedField } = useField();
  const { language } = useLanguage();

  const currentWeatherRef = useRef(null);
  const recommendationRef = useRef(null);

  const [weather, setWeather] = useState(null);
  const [recommendation, setRecommendation] = useState(null);

  const [loading, setLoading] = useState(true);
  const [predictionLoading, setPredictionLoading] = useState(false);

  // ============================================================
  // LOAD WEATHER + EXISTING PREDICTION
  // ============================================================
  //
  // IMPORTANT:
  // GET prediction is used here.
  //
  // GET = read existing/latest recommendation
  // POST = create a new prediction/history record
  //
  // Therefore opening or refreshing this panel does NOT
  // create duplicate prediction-history records.
  // ============================================================

  useEffect(() => {
    if (!selectedField?.field_id) {
      setWeather(null);
      setRecommendation(null);
      setLoading(false);
      setPredictionLoading(false);
      return;
    }

    let active = true;

    async function loadWeatherAndPrediction() {
      setLoading(true);
      setPredictionLoading(true);

      // ==========================================================
      // WEATHER
      // ==========================================================

      try {
        const weatherData =
          await weatherService.getCurrentWeather(
            selectedField.field_id
          );

        if (active) {
          setWeather(weatherData);
        }
      } catch (error) {
        console.error("Weather Error:", error);

        if (active) {
          setWeather(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }

      // ==========================================================
      // AI PREDICTION
      // ==========================================================
      //
      // IMPORTANT:
      // DO NOT use postPrediction() here.
      //
      // GET only reads the latest prediction.
      // ==========================================================

      try {
        const prediction = await getPrediction(
          selectedField.field_id,
          {
            soil_moisture_level:
              selectedField.soil_moisture_level || "Moist",
          }
        );

        if (active) {
          setRecommendation(prediction);
        }
      } catch (error) {
        console.error(
          "AI Prediction Error:",
          error
        );

        if (active) {
          setRecommendation(null);
        }
      } finally {
        if (active) {
          setPredictionLoading(false);
        }
      }
    }

    loadWeatherAndPrediction();

    return () => {
      active = false;
    };
  }, [selectedField]);

  // ============================================================
  // LOADING
  // ============================================================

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
        Loading weather...
      </div>
    );
  }

  // ============================================================
  // NO FIELD
  // ============================================================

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
        <h2
          className="
            text-xl
            font-semibold
            text-slate-700
            dark:text-white
          "
        >
          No Field Selected
        </h2>

        <p
          className="
            mt-2
            text-slate-500
            dark:text-slate-400
          "
        >
          Please select a field from My Fields.
        </p>
      </div>
    );
  }

  // ============================================================
  // WEATHER ERROR
  // ============================================================

  if (!weather) {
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
        Failed to load weather.
      </div>
    );
  }

  // ============================================================
  // REAL WEATHER / PREDICTION VALUES
  // ============================================================

  const rainChance =
    Number(weather.rainfall ?? 0);

  const liters =
    recommendation?.water_required_liters ??
    recommendation?.water_liters ??
    null;

  const bestTime =
    recommendation?.best_time ??
    null;

  const confidence =
    recommendation?.confidence ??
    recommendation?.confidence_percent ??
    null;

  const irrigationNeeded =
    recommendation?.irrigation_needed === "Yes";

  const recommendationText =
    recommendation?.recommendation ??
    recommendation?.reason ??
    "";

  // ============================================================
  // VOICE TEXT
  // ============================================================

  const weatherVoiceText = `
    Current Weather.
    Temperature: ${weather.temperature} degrees Celsius.
    Condition: ${weather.condition}.
    Location: ${weather.city}.
    Humidity: ${weather.humidity} percent.
    Wind Speed: ${weather.wind_speed} kilometers per hour.
    Rainfall: ${rainChance} millimeters.
  `;

  const recommendationVoiceText = `
    AI Recommendation for ${selectedField.field_name}.

    ${
      irrigationNeeded
        ? "Irrigation is recommended."
        : "No irrigation is needed."
    }

    ${
      irrigationNeeded
        ? `Water required: ${
            liters !== null
              ? `${liters} litres`
              : "not available"
          }.

          Best time: ${
            bestTime || "not available"
          }.`
        : ""
    }

    ${
      recommendationText
        ? `Recommendation: ${recommendationText}.`
        : ""
    }

    ${
      confidence !== null
        ? `Confidence: ${confidence} percent.`
        : ""
    }
  `;

  // ============================================================
  // DISPLAY
  // ============================================================

  return (
    <div
      className="
        grid
        gap-6
        lg:grid-cols-[2fr_1fr]
      "
    >
      {/* ======================================================
          CURRENT WEATHER
      ====================================================== */}

      <div
        ref={currentWeatherRef}
        className="
          rounded-3xl
          border
          border-slate-200
          bg-white
          p-5
          shadow-sm
          sm:p-8
          dark:border-slate-700
          dark:bg-slate-900
        "
      >
        {/* ====================================================
            WEATHER HEADER
        ==================================================== */}

        <div
          className="
            flex
            items-start
            justify-between
            gap-4
          "
        >
          <div className="min-w-0">
            <p
              className="
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              Current Weather
            </p>

            <h2
              className="
                mt-2
                text-4xl
                font-bold
                tracking-tight
                text-slate-900
                sm:text-5xl
                dark:text-white
              "
            >
              {weather.temperature}°C
            </h2>

            <p
              className="
                mt-2
                flex
                items-center
                gap-2
                text-base
                text-slate-600
                sm:text-lg
                dark:text-slate-300
              "
            >
              <CloudSun
                className="
                  h-5
                  w-5
                  shrink-0
                  text-yellow-500
                "
              />

              {weather.condition}
            </p>

            <p
              className="
                mt-2
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              {weather.city}
            </p>
          </div>

          <div
            className="
              flex
              shrink-0
              flex-col
              items-end
              gap-3
            "
          >
            <CloudSun
              className="
                h-14
                w-14
                text-yellow-400
                sm:h-20
                sm:w-20
              "
            />

            <ListenButton
              value={weatherVoiceText}
              language={language}
            />
          </div>
        </div>

        {/* ====================================================
            WEATHER METRICS
        ==================================================== */}

        <div
          className="
            mt-8
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-2
          "
        >
          {/* HUMIDITY */}

          <div
            className="
              flex
              items-center
              gap-3
              rounded-xl
              border
              border-slate-200
              bg-slate-50
              p-4
              dark:border-slate-700
              dark:bg-slate-800
            "
          >
            <Droplets
              className="
                shrink-0
                text-blue-500
                dark:text-blue-400
              "
            />

            <div>
              <p
                className="
                  text-xs
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Humidity
              </p>

              <p
                className="
                  font-semibold
                  text-slate-900
                  dark:text-white
                "
              >
                {weather.humidity}%
              </p>
            </div>
          </div>

          {/* WIND */}

          <div
            className="
              flex
              items-center
              gap-3
              rounded-xl
              border
              border-slate-200
              bg-slate-50
              p-4
              dark:border-slate-700
              dark:bg-slate-800
            "
          >
            <Wind
              className="
                shrink-0
                text-slate-500
                dark:text-slate-300
              "
            />

            <div>
              <p
                className="
                  text-xs
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Wind Speed
              </p>

              <p
                className="
                  font-semibold
                  text-slate-900
                  dark:text-white
                "
              >
                {weather.wind_speed} km/h
              </p>
            </div>
          </div>

          {/* RAIN */}

          <div
            className="
              flex
              items-center
              gap-3
              rounded-xl
              border
              border-slate-200
              bg-slate-50
              p-4
              dark:border-slate-700
              dark:bg-slate-800
            "
          >
            <CloudRain
              className="
                shrink-0
                text-cyan-500
                dark:text-cyan-400
              "
            />

            <div>
              <p
                className="
                  text-xs
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Rainfall
              </p>

              <p
                className="
                  font-semibold
                  text-slate-900
                  dark:text-white
                "
              >
                {rainChance} mm
              </p>
            </div>
          </div>

          {/* CONDITION */}

          <div
            className="
              flex
              items-center
              gap-3
              rounded-xl
              border
              border-slate-200
              bg-slate-50
              p-4
              dark:border-slate-700
              dark:bg-slate-800
            "
          >
            <Thermometer
              className="
                shrink-0
                text-red-500
                dark:text-red-400
              "
            />

            <div>
              <p
                className="
                  text-xs
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Condition
              </p>

              <p
                className="
                  font-semibold
                  text-slate-900
                  dark:text-white
                "
              >
                {weather.condition}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          AI RECOMMENDATION
      ====================================================== */}

      <div
        ref={recommendationRef}
        className="
          rounded-3xl
          bg-gradient-to-br
          from-emerald-600
          to-green-500
          p-6
          text-white
          shadow-lg
          sm:p-8
        "
      >
        {/* AI HEADER */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-3
          "
        >
          <div className="flex items-center gap-3">
            <Bot
              className="
                h-7
                w-7
                shrink-0
              "
            />

            <div className="min-w-0">
              <h2
                className="
                  text-xl
                  font-bold
                "
              >
                AI Recommendation
              </h2>

              <p
                className="
                  truncate
                  text-xs
                  text-emerald-100
                "
              >
                {selectedField.field_name}
              </p>
            </div>
          </div>

          <ListenButton
            value={recommendationVoiceText}
            language={language}
          />
        </div>

        {/* ====================================================
            PREDICTION LOADING
        ==================================================== */}

        {predictionLoading ? (
          <div className="mt-8">
            <p
              className="
                text-sm
                text-emerald-100
              "
            >
              Loading AI recommendation...
            </p>
          </div>
        ) : recommendation ? (
          <div
            className="
              mt-8
              space-y-6
            "
          >
            {/* IRRIGATION STATUS */}

            <div>
              <p
                className="
                  text-lg
                  font-semibold
                "
              >
                {irrigationNeeded
                  ? "Irrigation recommended"
                  : "No irrigation needed"}
              </p>
            </div>

            {/* WATER REQUIRED */}

            {irrigationNeeded && (
              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >
                <Droplet
                  className="
                    shrink-0
                  "
                />

                <div>
                  <p
                    className="
                      text-sm
                      opacity-80
                    "
                  >
                    Water Required
                  </p>

                  <h3
                    className="
                      text-2xl
                      font-bold
                    "
                  >
                    {liters !== null
                      ? `${liters} Litres`
                      : "—"}
                  </h3>
                </div>
              </div>
            )}

            {/* BEST TIME */}

            {irrigationNeeded && (
              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >
                <Clock3
                  className="
                    shrink-0
                  "
                />

                <div>
                  <p
                    className="
                      text-sm
                      opacity-80
                    "
                  >
                    Best Time
                  </p>

                  <h3
                    className="
                      text-xl
                      font-semibold
                    "
                  >
                    {bestTime || "—"}
                  </h3>
                </div>
              </div>
            )}

            {/* RECOMMENDATION */}

            {recommendationText && (
              <div
                className="
                  rounded-xl
                  bg-white/15
                  p-4
                "
              >
                <p className="text-sm">
                  {recommendationText}
                </p>

                {/* CONFIDENCE */}

                {confidence !== null && (
                  <p
                    className="
                      mt-3
                      font-semibold
                    "
                  >
                    Confidence: {confidence}%
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8">
            <p
              className="
                text-sm
                text-emerald-100
              "
            >
              AI prediction is currently unavailable.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}