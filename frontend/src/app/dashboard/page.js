"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Droplets,
  Thermometer,
  Cloud,
  MapPin,
} from "lucide-react";
import { useField } from "@/context/FieldContext";
import { weatherService } from "@/services/weatherService";
import { fieldService } from "@/services/fieldService";
import AIRecommendation from "@/components/irrigation/AIRecommendation";
import NotificationList from "@/components/notifications/NotificationList";

export default function Dashboard() {
  const { selectedField, setSelectedField } = useField();

  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecastList, setForecastList] = useState([]);
  const [userFields, setUserFields] = useState([]);

  useEffect(() => {
    async function initFields() {
      try {
        const fieldsData = await fieldService.getFields();

        setUserFields(fieldsData);

        if (fieldsData.length > 0 && !selectedField) {
          setSelectedField(fieldsData[0]);
        }
      } catch (err) {
        console.error("Dashboard field fetch error:", err);
      }
    }

    initFields();
  }, []);

  useEffect(() => {
    if (!selectedField) return;

    async function loadWeatherData() {
      try {
        const weatherData = await weatherService.getCurrentWeather(
          selectedField.field_id
        );

        setCurrentWeather(weatherData);
      } catch (err) {
        console.error("Dashboard current weather error:", err);
      }

      try {
        const forecastData = await weatherService.getForecast(
          selectedField.field_id
        );

        setForecastList(forecastData);
      } catch (err) {
        console.error("Dashboard forecast error:", err);
      }
    }

    loadWeatherData();
  }, [selectedField]);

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

  const activeCount = userFields
    ? userFields.filter((f) => f.status === "Active").length
    : 0;

  const stats = [
    {
      label: "Temperature",
      value: currentWeather
        ? `${currentWeather.temperature}°C`
        : "--",
      detail: currentWeather
        ? `Condition: ${currentWeather.condition}`
        : "No weather data",
      icon: Thermometer,
    },
    {
      label: "Rainfall",
      value: currentWeather
        ? `${currentWeather.rainfall} mm`
        : "--",
      detail: currentWeather
        ? `Wind: ${currentWeather.wind_speed} km/h`
        : "No weather data",
      icon: Cloud,
    },
    {
      label: "Humidity",
      value: currentWeather
        ? `${currentWeather.humidity}%`
        : "--",
      detail: "Humidity",
      icon: Droplets,
    },
    {
      label: "Active Fields",
      value: `${activeCount}`,
      detail: `${activeCount} active`,
      icon: MapPin,
    },
  ];

  const moistureMap = {
    Dry: 15,
    Moist: 35,
    Wet: 55,
  };

  const displayFields = userFields.map((f) => ({
    name: f.field_name,
    location: `${f.village}, ${f.district}`,
    area: `${f.area} Acres`,
    status: f.status,
    moisture: f.soil_moisture_level || null,
    moistureValue: f.soil_moisture_level
      ? moistureMap[f.soil_moisture_level] || 35
      : null,
    crop: f.crop_name,
    stage: f.irrigation_method,
    planted: f.sowing_date || "--",
    field_id: f.field_id,
  }));

  const displayForecast = forecastList.map((item) => ({
    day: item.date,
    temp: `${Math.round(item.temperature)}°C`,
    weather: getIcon(item.condition),
    humidity: `${item.humidity}%`,
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* ================= STATS GRID ================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card
              key={stat.label}
              className="
                border-slate-200 dark:border-slate-700
                bg-white dark:bg-slate-800
                p-5
                shadow-sm
              "
            >
              <div className="flex items-start justify-between">

                <div>
                  <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {stat.detail}
                  </p>
                </div>

                <Icon className="h-5 w-5 text-slate-400 dark:text-slate-500" />
              </div>

              {stat.status && (
                <Badge className="mt-2 text-xs">
                  {stat.status}
                </Badge>
              )}
            </Card>
          );
        })}
      </div>

      {/* ================= DASHBOARD CONTENT ================= */}

      <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">

        {/* ================= LEFT COLUMN ================= */}

        <div className="space-y-6">

          {/* WEATHER FORECAST */}

          <Card
            className="
              border-slate-200 dark:border-slate-700
              bg-white dark:bg-slate-800
              p-6
              shadow-sm
            "
          >
            <div className="mb-4 flex items-center justify-between">

              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Weather Forecast
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                📍{" "}
                {currentWeather?.city ||
                  (selectedField
                    ? `${selectedField.village}, ${selectedField.state}`
                    : "Coimbatore, Tamil Nadu")}
              </p>

            </div>

            <div className="grid grid-cols-5 gap-3">

              {displayForecast.slice(0, 5).map((day, idx) => (
                <div
                  key={idx}
                  className="
                    rounded-lg
                    border border-slate-200 dark:border-slate-700
                    bg-slate-50 dark:bg-slate-900
                    p-2
                    text-center
                  "
                >
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {day.day}
                  </p>

                  <p className="my-1 text-2xl">
                    {day.weather}
                  </p>

                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {day.temp}
                  </p>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {day.humidity}
                  </p>
                </div>
              ))}

            </div>
          </Card>

          {/* MY FIELDS OVERVIEW */}

          <Card
            className="
              border-slate-200 dark:border-slate-700
              bg-white dark:bg-slate-800
              p-6
              shadow-sm
            "
          >
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
              My Fields Overview
            </h2>

            {displayFields.map((field, idx) => (
              <div
                key={field.field_id || idx}
                className="
                  rounded-lg
                  border border-slate-200 dark:border-slate-700
                  bg-slate-50 dark:bg-slate-900
                  p-4
                "
              >
                <div className="mb-3 flex items-start justify-between">

                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {field.name}
                  </h3>

                  <Badge
                    variant="default"
                    className="text-xs"
                  >
                    {field.status}
                  </Badge>

                </div>

                <div className="mb-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">

                  <MapPin className="h-3 w-3" />

                  {field.location}

                </div>

                <p className="mb-3 text-xs text-slate-600 dark:text-slate-300">
                  {field.area} • {field.crop} • {field.stage} •{" "}
                  {field.planted}
                </p>

                <div
                  className="
                    flex items-center justify-between
                    rounded-lg
                    bg-white dark:bg-slate-800
                    p-2
                  "
                >
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    Soil Moisture
                  </span>

                  <div className="flex items-center gap-2">

                    <div className="h-2 w-24 rounded-full bg-slate-200 dark:bg-slate-700">

                      {field.moistureValue ? (
                        <div
                          className="h-2 rounded-full bg-emerald-500"
                          style={{
                            width: `${field.moistureValue}%`,
                          }}
                        />
                      ) : null}

                    </div>

                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {field.moisture
                        ? field.moisture
                        : "Not checked yet"}
                    </span>

                  </div>
                </div>

              </div>
            ))}

          </Card>

        </div>

        {/* ================= RIGHT COLUMN ================= */}

        <div className="space-y-6">

          {/* AI RECOMMENDATION */}

          <Card
            className="
              border-slate-200 dark:border-slate-700
              bg-gradient-to-br
              from-emerald-50 to-white
              dark:from-emerald-950 dark:to-slate-800
              p-6
              shadow-sm
            "
          >
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
              AI Recommendation
            </h2>

            <div
              className="
                rounded-lg
                border border-emerald-200 dark:border-emerald-800
                bg-white dark:bg-slate-900
                p-4
              "
            >
              <AIRecommendation />
            </div>
          </Card>

          {/* NOTIFICATIONS */}

          <NotificationList />

        </div>

      </div>

    </div>
  );
}