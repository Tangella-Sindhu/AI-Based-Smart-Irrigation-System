"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Droplets,
  CloudRain,
  Sprout,
  X,
} from "lucide-react";

import {
  useRouter,
  usePathname,
} from "next/navigation";

import { getNotifications } from "@/services/notificationService";

export default function NotificationPopup() {
  const router = useRouter();
  const pathname = usePathname();

  const [popupNotification, setPopupNotification] =
    useState(null);

  // ============================================================
  // NOTIFICATIONS ALREADY SEEN BY THE POPUP
  // ============================================================

  const knownIds = useRef(new Set());

  // ============================================================
  // ONE REMINDER TIMER FOR EACH UNREAD NOTIFICATION
  // ============================================================

  const reminderTimers = useRef(new Map());

  // ============================================================
  // POLLING TIMER
  // ============================================================

  const pollingTimer = useRef(null);

  // ============================================================
  // FIRST LOAD
  // ============================================================

  const firstLoad = useRef(true);

  // ============================================================
  // POPUP AUTO-CLOSE TIMERS
  // ============================================================

  const popupTimers = useRef(new Map());

  // ============================================================
  // GET NOTIFICATION ID
  // ============================================================

  function getNotificationId(notification) {
    return (
      notification?.notification_id ||
      notification?.id
    );
  }

  // ============================================================
  // GET ICON
  // ============================================================

  function getNotificationIcon(message) {
    const text = String(
      message || ""
    ).toLowerCase();

    if (
      text.startsWith("irrigation alert:") ||
      text.includes("irrigation")
    ) {
      return Droplets;
    }

    if (
      text.startsWith("weather alert:") ||
      text.includes("weather") ||
      text.includes("rainfall") ||
      text.includes("temperature") ||
      text.includes("wind")
    ) {
      return CloudRain;
    }

    if (
      text.startsWith("soil moisture alert:") ||
      text.includes("soil moisture")
    ) {
      return Sprout;
    }

    return Bell;
  }

  // ============================================================
  // SHOW POPUP
  // ============================================================

  function showPopup(notification) {
    if (!notification) {
      return;
    }

    setPopupNotification(notification);

    const notificationId =
      getNotificationId(notification);

    if (
      popupTimers.current.has(
        notificationId
      )
    ) {
      clearTimeout(
        popupTimers.current.get(
          notificationId
        )
      );
    }

    // Popup remains visible for 10 seconds.
    const timer = setTimeout(() => {
      setPopupNotification((current) => {
        const currentId =
          getNotificationId(current);

        if (
          currentId === notificationId
        ) {
          return null;
        }

        return current;
      });

      popupTimers.current.delete(
        notificationId
      );
    }, 10000);

    popupTimers.current.set(
      notificationId,
      timer
    );
  }

  // ============================================================
  // STOP REMINDER FOR ONE NOTIFICATION
  // ============================================================

  function stopReminder(notificationId) {
    const timer =
      reminderTimers.current.get(
        notificationId
      );

    if (timer) {
      clearInterval(timer);

      reminderTimers.current.delete(
        notificationId
      );
    }
  }

  // ============================================================
  // START 5-MINUTE REMINDER FOR ONE NOTIFICATION
  // ============================================================

  function startReminder(notification) {
    const notificationId =
      getNotificationId(notification);

    if (!notificationId) {
      return;
    }

    // Already has a reminder timer.
    if (
      reminderTimers.current.has(
        notificationId
      )
    ) {
      return;
    }

    const timer = setInterval(
      async () => {
        try {
          const data =
            await getNotifications();

          if (!Array.isArray(data)) {
            return;
          }

          // Backend returns unread notifications only.
          const stillUnread =
            data.find(
              (item) =>
                getNotificationId(item) ===
                notificationId
            );

          // ------------------------------------------------------
          // FARMER HAS READ IT
          // ------------------------------------------------------

          if (!stillUnread) {
            stopReminder(
              notificationId
            );

            return;
          }

          // ------------------------------------------------------
          // STILL UNREAD
          // SHOW SAME NOTIFICATION AGAIN
          // ------------------------------------------------------

          showPopup(stillUnread);
        } catch (error) {
          console.error(
            "Failed to check notification reminder:",
            error
          );
        }
      },
      300000
    );

    reminderTimers.current.set(
      notificationId,
      timer
    );
  }

  // ============================================================
  // SYNCHRONIZE REMINDER TIMERS WITH DATABASE
  // ============================================================

  function synchronizeReminders(
    unreadNotifications
  ) {
    const unreadIds = new Set(
      unreadNotifications.map(
        (notification) =>
          getNotificationId(notification)
      )
    );

    // Stop timers for notifications
    // that are no longer unread.

    reminderTimers.current.forEach(
      (_, notificationId) => {
        if (
          !unreadIds.has(
            notificationId
          )
        ) {
          stopReminder(
            notificationId
          );
        }
      }
    );

    // Start reminder for every unread notification.
    unreadNotifications.forEach(
      (notification) => {
        startReminder(notification);
      }
    );
  }

  // ============================================================
  // CHECK FOR NEW NOTIFICATIONS
  // ============================================================

  async function checkForNewNotifications() {
    try {
      const data =
        await getNotifications();

      if (!Array.isArray(data)) {
        return;
      }

      // Backend returns unread notifications.
      const unread = data
        .filter(
          (item) =>
            item.is_read !== true
        )
        .sort(
          (a, b) =>
            new Date(b.created_at) -
            new Date(a.created_at)
        );

      // ========================================================
      // FIRST LOAD
      // ========================================================

      if (firstLoad.current) {
        firstLoad.current = false;

        // Remember existing unread notifications.
        unread.forEach(
          (notification) => {
            const id =
              getNotificationId(
                notification
              );

            knownIds.current.add(id);
          }
        );

        // Existing unread notifications don't
        // popup immediately when app opens.
        //
        // They still receive their own
        // 5-minute reminder.

        synchronizeReminders(
          unread
        );

        return;
      }

      // ========================================================
      // FIND GENUINELY NEW NOTIFICATIONS
      // ========================================================

      const newNotifications =
        unread.filter(
          (notification) => {
            const id =
              getNotificationId(
                notification
              );

            return !knownIds.current.has(
              id
            );
          }
        );

      // ========================================================
      // HANDLE NEW NOTIFICATIONS
      // ========================================================

      if (
        newNotifications.length > 0
      ) {
        // Newest notification first.
        const newest =
          newNotifications[0];

        // Remember ALL new notifications.
        newNotifications.forEach(
          (notification) => {
            const id =
              getNotificationId(
                notification
              );

            knownIds.current.add(id);

            // Every new unread notification
            // gets its own 5-minute reminder.

            startReminder(
              notification
            );
          }
        );

        // Show newest notification immediately.
        showPopup(newest);

        // IMPORTANT:
        // Immediately tell NotificationList
        // and NotificationSummary to reload.
        //
        // This means the farmer does NOT need
        // to refresh the browser.

        window.dispatchEvent(
          new Event(
            "notifications-updated"
          )
        );
      }

      // ========================================================
      // KEEP REMINDERS SYNCHRONIZED
      // ========================================================

      synchronizeReminders(
        unread
      );
    } catch (error) {
      console.error(
        "Failed to check notifications:",
        error
      );
    }
  }

  // ============================================================
  // START NOTIFICATION MONITOR
  // ============================================================

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    // ==========================================================
    // PUBLIC PAGES
    // ==========================================================

    // Do NOT make notification API requests
    // on Login or Register pages.

    const publicPages = [
      "/login",
      "/register",
    ];

    if (
      publicPages.includes(pathname)
    ) {
      return;
    }

    // ==========================================================
    // AUTHENTICATION CHECK
    // ==========================================================

    const token =
      localStorage.getItem("token");

    if (
      !token ||
      token === "undefined" ||
      token === "null" ||
      token.trim() === ""
    ) {
      return;
    }

    // ==========================================================
    // CHECK IMMEDIATELY
    // ==========================================================

    checkForNewNotifications();

    // ==========================================================
    // CHECK BACKEND EVERY 10 SECONDS
    // ==========================================================

    pollingTimer.current =
      setInterval(
        checkForNewNotifications,
        10000
      );

    // ==========================================================
    // CLEANUP
    // ==========================================================

    return () => {
      // Stop polling

      if (pollingTimer.current) {
        clearInterval(
          pollingTimer.current
        );

        pollingTimer.current = null;
      }

      // Stop every reminder timer

      reminderTimers.current.forEach(
        (timer) => {
          clearInterval(timer);
        }
      );

      reminderTimers.current.clear();

      // Stop every popup timer

      popupTimers.current.forEach(
        (timer) => {
          clearTimeout(timer);
        }
      );

      popupTimers.current.clear();
    };
  }, [pathname]);

  // ============================================================
  // NO POPUP
  // ============================================================

  if (!popupNotification) {
    return null;
  }

  const message =
    String(
      popupNotification.message || ""
    );

  const Icon =
    getNotificationIcon(message);

  // ============================================================
  // POPUP UI
  // ============================================================

  return (
    <div
      className="
        fixed
        right-6
        top-24
        z-[9999]
        w-[390px]
        max-w-[calc(100vw-2rem)]
      "
    >
      <div
        className="
          rounded-2xl
          border
          border-emerald-200
          bg-white
          p-4
          shadow-2xl
          dark:border-emerald-800
          dark:bg-slate-800
        "
      >
        <div className="flex gap-3">

          {/* ICON */}

          <div
            className="
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-emerald-100
              dark:bg-emerald-900/40
            "
          >
            <Icon
              className="
                h-5
                w-5
                text-emerald-600
                dark:text-emerald-400
              "
            />
          </div>

          {/* CONTENT */}

          <div className="min-w-0 flex-1">

            <div
              className="
                flex
                items-center
                justify-between
                gap-2
              "
            >

              <div className="flex items-center gap-2">

                <p
                  className="
                    text-sm
                    font-bold
                    text-slate-900
                    dark:text-white
                  "
                >
                  New Notification
                </p>

                <span
                  className="
                    rounded-full
                    bg-emerald-600
                    px-2
                    py-0.5
                    text-[10px]
                    font-bold
                    uppercase
                    text-white
                  "
                >
                  NEW
                </span>

              </div>

              <button
                type="button"
                onClick={() =>
                  setPopupNotification(null)
                }
                className="
                  rounded-md
                  p-1
                  text-slate-400
                  hover:bg-slate-100
                  dark:hover:bg-slate-700
                "
                aria-label="Close notification"
              >
                <X className="h-4 w-4" />
              </button>

            </div>

            <p
              className="
                mt-2
                text-sm
                leading-6
                text-slate-700
                dark:text-slate-200
              "
            >
              {message}
            </p>

            <button
              type="button"
              onClick={() => {
                setPopupNotification(null);

                router.push(
                  "/dashboard/notifications"
                );
              }}
              className="
                mt-3
                text-xs
                font-semibold
                text-emerald-700
                hover:underline
                dark:text-emerald-400
              "
            >
              View notifications →
            </button>

          </div>

        </div>
      </div>
    </div>
  );
}