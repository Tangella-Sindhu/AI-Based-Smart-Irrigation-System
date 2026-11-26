"use client";

import { useEffect, useState } from "react";

export default function InstallPrompt() {
  const [mounted, setMounted] = useState(false);
  const [deferred, setDeferred] = useState(null);
  const [showIos, setShowIos] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handler = (e) => {
      e.preventDefault();
      setDeferred(e);
    };

    window.addEventListener("beforeinstallprompt", handler);

    const ua = navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);

    const standalone =
      (window.matchMedia &&
        window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone;

    setIsInstalled(standalone);

    const dismissedKey = "pwa-ios-dismissed";

    if (
      isIos &&
      !standalone &&
      !localStorage.getItem(dismissedKey)
    ) {
      setShowIos(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  function onInstallClick() {
    if (!deferred) return;

    deferred.prompt();

    deferred.userChoice.then(() => {
      setDeferred(null);
    });
  }

  function dismissIos() {
    localStorage.setItem("pwa-ios-dismissed", "1");
    setShowIos(false);
  }

  // Important: render nothing until the browser has mounted.
  if (!mounted || isInstalled) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {deferred && (
        <div className="flex items-center gap-3 rounded-lg bg-white p-3 shadow-lg">
          <div className="font-medium">Install App</div>

          <button
            onClick={onInstallClick}
            className="rounded bg-emerald-600 px-3 py-1 text-white"
          >
            Install
          </button>

          <button
            onClick={() => setDeferred(null)}
            className="text-sm text-gray-500"
          >
            Dismiss
          </button>
        </div>
      )}

      {showIos && (
        <div className="rounded-lg bg-white p-3 shadow-lg">
          <div className="mb-2 font-semibold">
            Install this app
          </div>

          <div className="mb-2 text-sm">
            Tap the Share icon, then "Add to Home Screen" to install.
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowIos(false)}
              className="rounded bg-emerald-600 px-3 py-1 text-white"
            >
              Got it
            </button>

            <button
              onClick={dismissIos}
              className="text-sm text-gray-500"
            >
              Don't show again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}