import { getAuthHeaders as importedGetAuthHeaders } from "@/lib/api";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function getAuthHeaders() {
  const headers = { "Content-Type": "application/json" };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token && token !== "undefined") {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
}

export const weatherService = {
  async getCurrentWeather(fieldId) {
    const response = await fetch(`${API_BASE_URL}/weather/current/${fieldId}`, {
          headers: importedGetAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch current weather");
    }

    return response.json();
  },

  async getForecast(fieldId) {
    const response = await fetch(`${API_BASE_URL}/weather/forecast/${fieldId}`, {
          headers: importedGetAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch forecast");
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error(data?.detail || data?.details?.message || data?.message || "Forecast data unavailable");
    }

    return data;
  },
};
