"use client";

import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { firebaseApp } from "./firebase";
import { getAuthHeaders } from "@/lib/api";

export async function requestNotificationPermission() {
  if (!("Notification" in window)) {
    throw new Error("This browser does not support notifications.");
  }

  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    throw new Error("Notification permission was not granted.");
  }

  const registration = await navigator.serviceWorker.ready;

  const messaging = getMessaging(firebaseApp);

  const token = await getToken(messaging, {
    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });

  if (!token) {
    throw new Error("Failed to get FCM token.");
  }

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/notifications/token`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error("FCM token registration failed:", response.status, errorText);

    throw new Error(
      `Failed to register FCM token: ${response.status}`
    );
  }

  return token;
}

export function listenForForegroundMessages(
  callback: (payload: unknown) => void
) {
  const messaging = getMessaging(firebaseApp);

  return onMessage(messaging, (payload) => {
    callback(payload);
  });
}