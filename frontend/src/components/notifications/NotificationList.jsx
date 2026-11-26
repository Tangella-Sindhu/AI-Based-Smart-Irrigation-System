"use client";

import { useEffect, useState } from "react";

import { requestNotificationPermission } from "@/lib/firebaseMessaging";

import {
  Bell,
  Droplets,
  CloudRain,
  Thermometer,
  Wind,
  Sprout,
  Check,
} from "lucide-react";

import {
  getNotifications,
  markNotificationRead,
} from "@/services/notificationService";

import ListenButton from "@/components/common/ListenButton";
import { useLanguage } from "@/context/LanguageContext";

export default function NotificationList() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);

  const { language } = useLanguage();

  // ============================================================
  // ENABLE PUSH NOTIFICATIONS
  // ============================================================

  async function enablePushNotifications() {
    if (pushLoading || pushEnabled) {
      return;
    }

    try {
      setPushLoading(true);

      await requestNotificationPermission();

      setPushEnabled(true);

      alert("Push notifications enabled!");
    } catch (error) {
      console.error(
        "Failed to enable push notifications:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Could not enable push notifications."
      );
    } finally {
      setPushLoading(false);
    }
  }

  // ============================================================
  // LOAD NOTIFICATIONS
  // ============================================================

  async function loadNotifications() {
    try {
      const data = await getNotifications();

      const unreadNotifications = (
        Array.isArray(data)
          ? data
          : []
      )
        .filter(
          (notification) =>
            notification.is_read !== true
        )
        .sort(
          (a, b) =>
            new Date(b.created_at) -
            new Date(a.created_at)
        );

      setNotifications(unreadNotifications);
    } catch (err) {
      console.error(
        "Failed to load notifications:",
        err
      );
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // INITIAL LOAD + AUTO REFRESH
  // ============================================================

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 60000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // ============================================================
  // DETERMINE NOTIFICATION TYPE
  // ============================================================

  function getNotificationType(message) {
    if (!message) {
      return {
        label: "Alert",
        icon: Bell,
        iconClass: "text-emerald-600",
        bgClass: "bg-emerald-100",
      };
    }

    const text = message.toLowerCase();

    // Irrigation

    if (
      message.startsWith(
        "Irrigation Alert:"
      ) ||
      text.includes("needs irrigation") ||
      text.includes("requires irrigation")
    ) {
      return {
        label: "Irrigation Alert",
        icon: Droplets,
        iconClass: "text-blue-600",
        bgClass: "bg-blue-100",
      };
    }

    // Soil moisture

    if (
      message.startsWith(
        "Soil Moisture Alert:"
      ) ||
      text.includes("soil moisture")
    ) {
      return {
        label: "Soil Moisture Alert",
        icon: Sprout,
        iconClass: "text-amber-600",
        bgClass: "bg-amber-100",
      };
    }

    // Weather

    if (
      message.startsWith(
        "Weather Alert:"
      ) ||
      text.includes("rainfall") ||
      text.includes("temperature") ||
      text.includes("wind")
    ) {
      if (
        text.includes("temperature")
      ) {
        return {
          label: "Temperature Alert",
          icon: Thermometer,
          iconClass: "text-red-600",
          bgClass: "bg-red-100",
        };
      }

      if (text.includes("wind")) {
        return {
          label: "Wind Alert",
          icon: Wind,
          iconClass: "text-purple-600",
          bgClass: "bg-purple-100",
        };
      }

      return {
        label: "Weather Alert",
        icon: CloudRain,
        iconClass: "text-cyan-600",
        bgClass: "bg-cyan-100",
      };
    }

    return {
      label: "Alert",
      icon: Bell,
      iconClass: "text-emerald-600",
      bgClass: "bg-emerald-100",
    };
  }

  // ============================================================
  // MARK AS READ
  // ============================================================

  async function handleMarkAsRead(
    notificationId
  ) {
    try {
      await markNotificationRead(
        notificationId
      );

      setNotifications(
        (previous) =>
          previous.filter(
            (notification) =>
              (
                notification.notification_id ||
                notification.id
              ) !== notificationId
          )
      );
    } catch (err) {
      console.error(
        "Failed to mark notification as read:",
        err
      );
    }
  }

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
          p-6
          shadow-sm
          dark:border-slate-700
          dark:bg-slate-800
        "
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2
            className="
              text-2xl
              font-bold
              text-slate-900
              dark:text-white
            "
          >
            Recent Notifications
          </h2>

          <button
            type="button"
            onClick={
              enablePushNotifications
            }
            disabled={
              pushLoading ||
              pushEnabled
            }
            className="
              rounded-lg
              bg-emerald-600
              px-3
              py-2
              text-xs
              font-semibold
              text-white
              transition
              hover:bg-emerald-700
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {pushLoading
              ? "Enabling..."
              : pushEnabled
                ? "Push Enabled"
                : "Enable Push"}
          </button>
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Loading notifications...
        </p>
      </div>
    );
  }

  // ============================================================
  // EMPTY STATE
  // ============================================================

  if (notifications.length === 0) {
    return (
      <div
        className="
          rounded-3xl
          border
          border-slate-200
          bg-white
          p-6
          shadow-sm
          dark:border-slate-700
          dark:bg-slate-800
        "
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2
              className="
                text-2xl
                font-bold
                text-slate-900
                dark:text-white
              "
            >
              Recent Notifications
            </h2>

            <p
              className="
                mt-1
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              Alerts and recommendations
              for your fields
            </p>
          </div>

          <button
            type="button"
            onClick={
              enablePushNotifications
            }
            disabled={
              pushLoading ||
              pushEnabled
            }
            className="
              shrink-0
              rounded-lg
              bg-emerald-600
              px-3
              py-2
              text-xs
              font-semibold
              text-white
              transition
              hover:bg-emerald-700
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {pushLoading
              ? "Enabling..."
              : pushEnabled
                ? "Push Enabled"
                : "Enable Push"}
          </button>
        </div>

        <div className="py-10 text-center">
          <Bell
            className="
              mx-auto
              mb-3
              h-10
              w-10
              text-emerald-400
            "
          />

          <p
            className="
              font-semibold
              text-slate-700
              dark:text-slate-200
            "
          >
            You're all caught up!
          </p>

          <p
            className="
              mt-1
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            No unread notifications.
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // NOTIFICATION LIST
  // ============================================================

  return (
    <div
      className="
        rounded-3xl
        border
        border-slate-200
        bg-white
        p-6
        shadow-sm
        dark:border-slate-700
        dark:bg-slate-800
      "
    >
      {/* Header */}

      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2
            className="
              text-2xl
              font-bold
              text-slate-900
              dark:text-white
            "
          >
            Recent Notifications
          </h2>

          <p
            className="
              mt-1
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            Alerts and recommendations
            for your fields
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={
              enablePushNotifications
            }
            disabled={
              pushLoading ||
              pushEnabled
            }
            className="
              rounded-lg
              bg-emerald-600
              px-3
              py-2
              text-xs
              font-semibold
              text-white
              transition
              hover:bg-emerald-700
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {pushLoading
              ? "Enabling..."
              : pushEnabled
                ? "Push Enabled"
                : "Enable Push"}
          </button>

          <div
            className="
              rounded-full
              bg-emerald-100
              px-3
              py-1
              text-xs
              font-semibold
              text-emerald-700
              dark:bg-emerald-950/40
              dark:text-emerald-400
            "
          >
            {notifications.length} New
          </div>
        </div>
      </div>

      {/* Notifications */}

      <div className="space-y-4">
        {notifications.map(
          (notification) => {
            const notificationId =
              notification.notification_id ||
              notification.id;

            const type =
              getNotificationType(
                notification.message
              );

            const Icon = type.icon;

            return (
              <div
                key={notificationId}
                className="
                  rounded-2xl
                  border
                  border-emerald-200
                  bg-emerald-50/50
                  p-4
                  transition-all
                  dark:border-emerald-900
                  dark:bg-emerald-950/20
                "
              >
                <div className="flex gap-4">

                  {/* Icon */}

                  <div
                    className={`
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      ${type.bgClass}
                    `}
                  >
                    <Icon
                      className={`h-5 w-5 ${type.iconClass}`}
                    />
                  </div>

                  {/* Content */}

                  <div className="min-w-0 flex-1">

                    {/* Type + Listen */}

                    <div className="flex items-start justify-between gap-3">

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="
                            text-sm
                            font-bold
                            text-slate-900
                            dark:text-white
                          "
                        >
                          {type.label}
                        </span>

                        <span
                          className="
                            rounded-full
                            bg-emerald-600
                            px-2
                            py-0.5
                            text-[10px]
                            font-bold
                            uppercase
                            tracking-wide
                            text-white
                          "
                        >
                          New
                        </span>
                      </div>

                      {/* Listen */}

                      <div className="shrink-0">
                        <ListenButton
                          value={notification.message}
                          language={language}
                        />
                      </div>

                    </div>

                    {/* Message */}

                    <p
                      className="
                        mt-2
                        text-sm
                        leading-6
                        text-slate-700
                        dark:text-slate-200
                      "
                    >
                      {notification.message}
                    </p>

                    {/* Time + Action */}

                    <div
                      className="
                        mt-3
                        flex
                        flex-wrap
                        items-center
                        justify-between
                        gap-3
                      "
                    >
                      <span
                        className="
                          text-xs
                          text-slate-500
                          dark:text-slate-400
                        "
                      >
                        {new Date(
                          notification.created_at
                        ).toLocaleString()}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          handleMarkAsRead(
                            notificationId
                          )
                        }
                        className="
                          inline-flex
                          items-center
                          gap-1.5
                          rounded-lg
                          px-3
                          py-1.5
                          text-xs
                          font-semibold
                          text-emerald-700
                          transition
                          hover:bg-emerald-100
                          dark:text-emerald-400
                          dark:hover:bg-emerald-950/50
                        "
                      >
                        <Check className="h-3.5 w-3.5" />

                        Mark as read
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            );
          }
        )}
      </div>
    </div>
  );
}