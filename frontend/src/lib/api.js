const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

// ============================================================
// AUTH HEADERS
// ============================================================

export function getAuthHeaders() {
  const headers = {
    "Content-Type": "application/json",
  };

  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");

    if (token && token !== "undefined" && token !== "null") {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  return headers;
}


// ============================================================
// LOCATION API
// ============================================================

export async function getStates() {
  const response = await fetch(
    `${API_BASE_URL}/states`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error(
      "States API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch states: ${response.status}`
    );
  }

  return await response.json();
}


export async function getDistricts(stateId) {
  const response = await fetch(
    `${API_BASE_URL}/districts?state_id=${stateId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error(
      "Districts API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch districts: ${response.status}`
    );
  }

  return await response.json();
}


export async function getVillages(districtId) {
  const response = await fetch(
    `${API_BASE_URL}/villages?district_id=${districtId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error(
      "Villages API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch villages: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// FIELDS
// ============================================================

export async function getFields() {
  const response = await fetch(
    `${API_BASE_URL}/fields/`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Fields API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch fields: ${response.status}`
    );
  }

  return await response.json();
}


export async function createField(fieldData) {
  const response = await fetch(
    `${API_BASE_URL}/fields/`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(fieldData),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Create field API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to create field: ${response.status}`
    );
  }

  return await response.json();
}


export async function updateField(
  id,
  fieldData
) {
  const response = await fetch(
    `${API_BASE_URL}/fields/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(fieldData),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Update field API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to update field: ${response.status}`
    );
  }

  return await response.json();
}


export async function deleteField(id) {
  const response = await fetch(
    `${API_BASE_URL}/fields/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Delete field API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to delete field: ${response.status}`
    );
  }

  return true;
}


// ============================================================
// AI ML PREDICTION
// ============================================================
//
// GET
// /irrigation/recommendation/{field_id}
//
// This endpoint ONLY reads/generates the recommendation.
// It does NOT save prediction history.
//
// POST
// /prediction/{field_id}
//
// This is used when the user explicitly checks irrigation
// and saves prediction history.
// ============================================================

export async function getPrediction(
  fieldId
) {
  const url =
    `${API_BASE_URL}/irrigation/recommendation/${fieldId}`;

  console.log(
    "GET AI recommendation:",
    url
  );

  const response = await fetch(
    url,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "AI recommendation API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch AI recommendation: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// POST ML PREDICTION
// ============================================================
//
// IMPORTANT:
// This must only happen after the user clicks
// "Check Irrigation".
//
// POST /prediction/{field_id}
// ============================================================

export async function postPrediction(
  fieldId,
  body = {}
) {
  const url =
    `${API_BASE_URL}/prediction/${fieldId}`;

  console.log(
    "POST prediction:",
    url,
    body
  );

  const response = await fetch(
    url,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Prediction API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to get prediction: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// CURRENT WEATHER
// ============================================================

export async function getCurrentWeather(
  fieldId
) {
  const response = await fetch(
    `${API_BASE_URL}/weather/current/${fieldId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Current weather API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch weather: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// WEATHER FORECAST
// ============================================================

export async function getForecast(
  fieldId
) {
  const response = await fetch(
    `${API_BASE_URL}/weather/forecast/${fieldId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Weather forecast API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch forecast: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// LOOKUPS
// ============================================================

export async function getCrops() {
  const response = await fetch(
    `${API_BASE_URL}/lookups/crops`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Crops API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch crops: ${response.status}`
    );
  }

  return await response.json();
}


export async function getSoils() {
  const response = await fetch(
    `${API_BASE_URL}/lookups/soils`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Soils API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch soils: ${response.status}`
    );
  }

  return await response.json();
}


export async function getWaterSources() {
  const response = await fetch(
    `${API_BASE_URL}/lookups/water-sources`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Water sources API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch water sources: ${response.status}`
    );
  }

  return await response.json();
}


export async function getIrrigationMethods() {
  const response = await fetch(
    `${API_BASE_URL}/lookups/irrigation-methods`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Irrigation methods API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch irrigation methods: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// IRRIGATION RECOMMENDATION
// ============================================================

export async function getIrrigationRecommendation(
  fieldId
) {
  const url =
    `${API_BASE_URL}/irrigation/recommendation/${fieldId}`;

  console.log(
    "GET irrigation recommendation:",
    url
  );

  const response = await fetch(
    url,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Irrigation recommendation API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Irrigation recommendation failed: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// IRRIGATION SUMMARY
// ============================================================

export async function getIrrigationSummary(
  fieldId
) {
  const response = await fetch(
    `${API_BASE_URL}/irrigation/recommendation/${fieldId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Irrigation summary API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch irrigation summary: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// IRRIGATION SCHEDULE
// ============================================================

export async function getIrrigationSchedule(
  fieldId
) {
  const response = await fetch(
    `${API_BASE_URL}/irrigation/schedule/${fieldId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Irrigation schedule API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Irrigation schedule failed: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// WATER / IRRIGATION HISTORY
// ============================================================
//
// Backend route:
// GET /irrigation/history/{field_id}
// ============================================================

export async function getWaterHistory(
  fieldId
) {
  const url =
    `${API_BASE_URL}/irrigation/history/${fieldId}`;

  console.log(
    "GET irrigation history:",
    url
  );

  const response = await fetch(
    url,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Water history API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to fetch history: ${response.status}`
    );
  }

  return await response.json();
}


// ============================================================
// NOTIFICATIONS
// ============================================================

export async function getNotifications() {
  const url =
    `${API_BASE_URL}/notifications/`;

  console.log(
    "GET notifications:",
    url
  );

  try {
    const response = await fetch(
      url,
      {
        method: "GET",
        headers: getAuthHeaders(),
      }
    );

    const data =
      await response
        .json()
        .catch(() => []);

    if (!response.ok) {
      console.error(
        "Notifications API error:",
        response.status,
        data
      );

      throw new Error(
        `Failed to fetch notifications: ${response.status}`
      );
    }

    return data;

  } catch (error) {
    console.error(
      "Notification fetch failed:",
      error
    );

    throw error;
  }
}


// ============================================================
// MARK NOTIFICATION AS READ
// ============================================================

export async function markNotificationRead(
  id
) {
  const url =
    `${API_BASE_URL}/notifications/${id}/read`;

  try {
    const response = await fetch(
      url,
      {
        method: "POST",
        headers: getAuthHeaders(),
      }
    );

    const data =
      await response
        .json()
        .catch(() => ({}));

    if (!response.ok) {
      console.error(
        "Mark notification read API error:",
        response.status,
        data
      );

      throw new Error(
        `Failed to mark notification as read: ${response.status}`
      );
    }

    return data;

  } catch (error) {
    console.error(
      "Mark notification read failed:",
      error
    );

    throw error;
  }
}


// ============================================================
// REPORT DOWNLOADS
// ============================================================

export async function downloadCSVReport(
  fieldId,
  language = "English"
) {
  const url =
    `${API_BASE_URL}/reports/csv/${fieldId}?language=${encodeURIComponent(language)}`;

  console.log(
    "DOWNLOAD CSV REPORT:",
    url
  );

  const response = await fetch(
    url,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "CSV report API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to download CSV report: ${response.status}`
    );
  }

  const blob = await response.blob();

  const downloadUrl =
    window.URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = downloadUrl;

  link.download =
    `irrigation_report_${fieldId}_${language}.csv`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.URL.revokeObjectURL(downloadUrl);
}


// ============================================================
// PDF REPORT DOWNLOAD
// ============================================================

export async function downloadPDFReport(
  fieldId,
  language = "English"
) {
  const url =
    `${API_BASE_URL}/reports/pdf/${fieldId}?language=${encodeURIComponent(language)}`;

  console.log(
    "DOWNLOAD PDF REPORT:",
    url
  );

  const response = await fetch(
    url,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "PDF report API error:",
      response.status,
      errorText
    );

    throw new Error(
      `Failed to download PDF report: ${response.status}`
    );
  }

  const blob = await response.blob();

  const downloadUrl =
    window.URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = downloadUrl;

  link.download =
    `irrigation_report_${fieldId}_${language}.pdf`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.URL.revokeObjectURL(downloadUrl);
}
