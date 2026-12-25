/**
 * Browser-local UI preferences ONLY.
 * Never store authentication tokens, passwords, or backend data here.
 */

export interface UiPreferences {
  autoRedirectOnComplete: boolean;
  pollIntervalMs: number;
  sidebarCollapsed: boolean;
}

const STORAGE_KEY = "a11ypulse_ui_preferences_v1";
const PREFS_EVENT = "a11ypulse:preferences-changed";

export const DEFAULT_UI_PREFERENCES: UiPreferences = {
  autoRedirectOnComplete: true,
  pollIntervalMs: 2500,
  sidebarCollapsed: false,
};

let cachedRaw: string | null = null;
let cachedPrefs: UiPreferences = DEFAULT_UI_PREFERENCES;

export function loadUiPreferences(): UiPreferences {
  if (typeof window === "undefined") return DEFAULT_UI_PREFERENCES;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedPrefs;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedPrefs = DEFAULT_UI_PREFERENCES;
      return cachedPrefs;
    }
    const parsed = JSON.parse(raw) as Partial<UiPreferences>;
    cachedPrefs = {
      autoRedirectOnComplete:
        typeof parsed.autoRedirectOnComplete === "boolean"
          ? parsed.autoRedirectOnComplete
          : DEFAULT_UI_PREFERENCES.autoRedirectOnComplete,
      pollIntervalMs:
        typeof parsed.pollIntervalMs === "number" &&
        parsed.pollIntervalMs >= 1500 &&
        parsed.pollIntervalMs <= 15000
          ? parsed.pollIntervalMs
          : DEFAULT_UI_PREFERENCES.pollIntervalMs,
      sidebarCollapsed:
        typeof parsed.sidebarCollapsed === "boolean"
          ? parsed.sidebarCollapsed
          : DEFAULT_UI_PREFERENCES.sidebarCollapsed,
    };
    return cachedPrefs;
  } catch {
    return DEFAULT_UI_PREFERENCES;
  }
}

export function saveUiPreferences(next: Partial<UiPreferences>): UiPreferences {
  const merged: UiPreferences = {
    ...loadUiPreferences(),
    ...next,
  };
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(merged);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedPrefs = merged;
      window.dispatchEvent(new Event(PREFS_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }
  return merged;
}

export function subscribeUiPreferences(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(PREFS_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(PREFS_EVENT, handler);
  };
}
