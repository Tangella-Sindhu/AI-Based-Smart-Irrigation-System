"use client";

import { useEffect, useState } from "react";

import OverviewCards from "@/components/analytics/OverviewCards";
import WaterUsageChart from "@/components/analytics/WaterUsageChart";
import CropPerformance from "@/components/analytics/CropPerformance";
import WeatherTrend from "@/components/analytics/WeatherTrend";
import AIInsights from "@/components/analytics/AIInsights";

import { getPrediction, getCurrentWeather } from "@/lib/api";
import { useField } from "@/context/FieldContext";

export default function AnalyticsPage() {
  const { selectedField } = useField();

  const [prediction, setPrediction] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadAnalytics() {
      if (!selectedField?.field_id) {
        setPrediction(null);
        setWeather(null);
        return;
      }

      try {
        setLoading(true);

        const [predictionData, weatherData] = await Promise.all([
          getPrediction(selectedField.field_id, {
            soil_moisture_level:
              selectedField.soil_moisture_level || "Moist",
          }),
          getCurrentWeather(selectedField.field_id),
        ]);

        if (isMounted) {
          setPrediction(predictionData);
          setWeather(weatherData);
        }
      } catch (error) {
        console.error("Analytics loading error:", error);

        if (isMounted) {
          setPrediction(null);
          setWeather(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      isMounted = false;
    };
  }, [selectedField]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Hero */}

      <div
        className="
          rounded-3xl
          bg-gradient-to-r
          from-emerald-700
          via-green-600
          to-lime-500
          p-6
          text-white
          shadow-xl
          sm:p-8
        "
      >
        <h1 className="text-3xl font-bold sm:text-4xl">
          Farm Analytics
        </h1>

        <p className="mt-2 text-sm text-emerald-100 sm:text-base">
          Track irrigation conditions, weather data and AI insights
          for your selected field.
        </p>
      </div>

      {/* No Field */}

      {!selectedField && (
        <div
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-6
            text-center
            shadow-sm
            dark:border-slate-700
            dark:bg-slate-900
          "
        >
          <p
            className="
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            Select a field to view analytics.
          </p>
        </div>
      )}

      {/* Loading */}

      {selectedField && loading && (
        <div
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-6
            text-center
            shadow-sm
            dark:border-slate-700
            dark:bg-slate-900
          "
        >
          <p
            className="
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            Loading field analytics...
          </p>
        </div>
      )}

      {/* Analytics */}

      {selectedField && !loading && prediction && (
        <>
          <OverviewCards prediction={prediction} />

          <div className="grid gap-6 lg:grid-cols-2">
            <WaterUsageChart prediction={prediction} />
            <CropPerformance prediction={prediction} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <WeatherTrend
              prediction={prediction}
              weather={weather}
            />

            <AIInsights
              prediction={prediction}
              weather={weather}
            />
          </div>
        </>
      )}

    </div>
  );
}