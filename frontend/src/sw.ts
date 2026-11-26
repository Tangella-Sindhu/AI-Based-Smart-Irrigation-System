import {
  CacheFirst,
  CacheableResponsePlugin,
  ExpirationPlugin,
  NetworkFirst,
  NetworkOnly,
  NavigationRoute,
  Serwist,
  StaleWhileRevalidate,
} from "serwist";

import type {
  PrecacheEntry,
  SerwistGlobalConfig,
} from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope & {
  __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
};

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,

  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,

  runtimeCaching: [
    // ============================================================
    // WEATHER / FORECAST API
    // ============================================================

    {
      matcher({ url }) {
        return url.pathname.startsWith("/weather");
      },

      handler: new StaleWhileRevalidate({
        cacheName: "weather-api-cache",

        plugins: [
          new CacheableResponsePlugin({
            statuses: [0, 200],
          }),

          new ExpirationPlugin({
            maxEntries: 50,
            maxAgeSeconds: 60 * 60,
          }),
        ],
      }),
    },

    // ============================================================
    // FIELD DATA GET REQUESTS
    // ============================================================

    {
      matcher({ url, request }) {
        return (
          url.pathname.startsWith("/fields") &&
          request.method === "GET"
        );
      },

      handler: new StaleWhileRevalidate({
        cacheName: "fields-api-cache",
      }),
    },

    // ============================================================
    // AI PREDICTION POST REQUESTS
    // NEVER CACHE ML PREDICTIONS
    // ============================================================

    {
      matcher({ url, request }) {
        return (
          url.pathname.startsWith("/prediction") &&
          request.method === "POST"
        );
      },

      handler: new NetworkOnly(),

      method: "POST",
    },

    // ============================================================
    // IMAGES, FONTS AND STYLES
    // ============================================================

    {
      matcher({ request }) {
        return (
          request.destination === "image" ||
          request.destination === "font" ||
          request.destination === "style"
        );
      },

      handler: new CacheFirst({
        cacheName: "static-resources",

        plugins: [
          new CacheableResponsePlugin({
            statuses: [0, 200],
          }),

          new ExpirationPlugin({
            maxEntries: 200,
            maxAgeSeconds: 30 * 24 * 60 * 60,
          }),
        ],
      }),
    },
  ],
});

// ============================================================
// NAVIGATION REQUESTS
// ============================================================

const navigationHandler = new NetworkFirst({
  cacheName: "pages-cache",
  networkTimeoutSeconds: 3,
});

serwist.registerRoute(
  new NavigationRoute(navigationHandler)
);

// ============================================================
// SERWIST EVENT LISTENERS
// ============================================================

serwist.addEventListeners();