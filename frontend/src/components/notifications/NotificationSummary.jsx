"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  CloudRain,
  Bot,
  Droplets,
} from "lucide-react";

import { getNotifications } from "@/services/notificationService";

export default function NotificationSummary() {
  const [notifications, setNotifications] = useState([]);

  // ============================================================
  // LOAD NOTIFICATIONS
  // ============================================================

  async function loadNotifications() {
    try {
      const data = await getNotifications();

      setNotifications(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error(
        "Failed to load notification summary:",
        error
      );
    }
  }

  // ============================================================
  // AUTOMATIC REFRESH
  // ============================================================

  useEffect(() => {
    // Load immediately
    loadNotifications();

    // Check for new/read notifications every 10 seconds
    const interval = setInterval(
      loadNotifications,
      10000
    );

    // Update immediately when NotificationList
    // marks a notification as read
    window.addEventListener(
      "notifications-updated",
      loadNotifications
    );

    return () => {
      clearInterval(interval);

      window.removeEventListener(
        "notifications-updated",
        loadNotifications
      );
    };
  }, []);

  // ============================================================
  // ONLY UNREAD NOTIFICATIONS
  // ============================================================

  const unreadNotifications =
    notifications.filter(
      (notification) =>
        notification.is_read !== true
    );

  // ============================================================
  // MESSAGE HELPER
  // ============================================================

  const getMessage = (notification) =>
    String(
      notification.message || ""
    ).trim().toLowerCase();

  // ============================================================
  // TOTAL UNREAD ALERTS
  // ============================================================

  const totalAlerts =
    unreadNotifications.length;

  // ============================================================
  // WEATHER ALERTS
  // ============================================================
  // Only notifications beginning with
  // "Weather Alert:" are counted here.
  // ============================================================

  const weatherAlerts =
    unreadNotifications.filter(
      (notification) => {
        const message =
          getMessage(notification);

        return message.startsWith(
          "weather alert:"
        );
      }
    ).length;

  // ============================================================
  // IRRIGATION ALERTS
  // ============================================================
  // Only notifications beginning with
  // "Irrigation Alert:" are counted here.
  // ============================================================

  const irrigationAlerts =
    unreadNotifications.filter(
      (notification) => {
        const message =
          getMessage(notification);

        return message.startsWith(
          "irrigation alert:"
        );
      }
    ).length;

  // ============================================================
  // AI ALERTS
  // ============================================================
  // Soil Moisture alerts are treated as AI alerts.
  // Prediction/AI notifications are also included.
  //
  // IMPORTANT:
  // Irrigation alerts are NOT counted here.
  // This prevents the same notification being counted twice.
  // ============================================================

  const aiAlerts =
    unreadNotifications.filter(
      (notification) => {
        const message =
          getMessage(notification);

        return (
          message.startsWith(
            "soil moisture alert:"
          ) ||
          message.includes("prediction") ||
          message.includes("ai")
        );
      }
    ).length;

  // ============================================================
  // SUMMARY CARDS
  // ============================================================

  const cards = [
    {
      title: "Total Alerts",
      value: totalAlerts,
      icon: Bell,
    },
    {
      title: "Weather",
      value: weatherAlerts,
      icon: CloudRain,
    },
    {
      title: "AI Alerts",
      value: aiAlerts,
      icon: Bot,
    },
    {
      title: "Irrigation",
      value: irrigationAlerts,
      icon: Droplets,
    },
  ];

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-6
              shadow-sm
              dark:border-slate-700
              dark:bg-slate-800
            "
          >

            <div
              className="
                flex
                items-center
                justify-between
                gap-4
              "
            >

              {/* CARD TEXT */}

              <div className="min-w-0">

                <p
                  className="
                    text-sm
                    text-gray-500
                    dark:text-slate-400
                  "
                >
                  {card.title}
                </p>

                <h2
                  className="
                    mt-2
                    text-2xl
                    font-bold
                    text-slate-900
                    dark:text-white
                  "
                >
                  {card.value}
                </h2>

              </div>

              {/* CARD ICON */}

              <div
                className="
                  shrink-0
                  rounded-xl
                  bg-emerald-100
                  p-3
                  dark:bg-emerald-900/40
                "
              >

                <Icon
                  className="
                    h-6
                    w-6
                    text-emerald-600
                    dark:text-emerald-400
                  "
                />

              </div>

            </div>

          </div>
        );
      })}

    </div>
  );
}