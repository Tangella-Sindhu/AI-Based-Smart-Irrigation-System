"use client";

import CurrentWeatherPanel from "@/components/weather/CurrentWeatherPanel";
import ForecastSection from "@/components/weather/ForecastSection";
import WeatherTrends from "@/components/weather/WeatherTrends";
import WeatherAlerts from "@/components/weather/WeatherAlerts";
import FarmingAdvisory from "@/components/weather/FarmingAdvisory";

export default function WeatherPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Hero Section */}
      <div
        className="
          rounded-2xl
          bg-gradient-to-r
          from-emerald-700
          via-green-600
          to-lime-500
          p-8
          text-white
          shadow-xl
        "
      >
        <div>
          {/* Title + Description */}
          <h1 className="text-4xl font-bold">
            Weather Intelligence
          </h1>

          <p className="mt-2 text-emerald-50">
            Monitor weather conditions and receive AI-powered farming
            recommendations.
          </p>
        </div>
      </div>

      {/* Current Weather */}
      <CurrentWeatherPanel />

      {/* 5-Day Forecast */}
      <ForecastSection />

      {/* Trends & Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <WeatherTrends />
        <WeatherAlerts />
      </div>

      {/* Farming Advisory */}
      <FarmingAdvisory />

    </div>
  );
}