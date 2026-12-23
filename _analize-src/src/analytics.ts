// Google Analytics 4 (same property as statistikas.lt). Loaded only in
// production builds, and only after consent. NEVER pass dataset contents, file names or variable names
// to track() — only coarse counts and test ids.

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: Gtag;
  }
}

/**
 * Loads the site's shared consent script (theme/consent.js), which asks the
 * visitor and starts GA only after they agree. Until then track() does nothing.
 */
export function initAnalytics(): void {
  if (!import.meta.env.PROD || typeof document === "undefined") return;
  const s = document.createElement("script");
  s.src = "/theme/consent.js";
  document.body.appendChild(s);
}

/** Send a custom event; silently does nothing when analytics isn't loaded. */
export function track(event: string, params?: Record<string, string | number>): void {
  try {
    window.gtag?.("event", event, params ?? {});
  } catch {
    /* analytics must never break the app */
  }
}
