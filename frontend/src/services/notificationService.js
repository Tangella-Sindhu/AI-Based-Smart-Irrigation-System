import { getAuthHeaders } from "@/lib/api";

// Use the same backend URL as the rest of the frontend API.
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";


// ============================================================
// GET NOTIFICATIONS
// ============================================================

export async function getNotifications() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/notifications/`,
      {
        method: "GET",
        headers: {
          ...getAuthHeaders(),
          Accept: "application/json",
        },
      }
    );

    const data = await response.json().catch(() => []);

    if (!response.ok) {
      console.error(
        "Notifications API:",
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

export async function markNotificationRead(id) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/notifications/${id}/read`,
      {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          Accept: "application/json",
        },
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error(
        "Mark notification read API:",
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