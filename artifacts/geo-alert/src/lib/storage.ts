import type { RadiusOption } from "./geo";

export interface TargetLocation {
  latitude: number;
  longitude: number;
  label: string;
}

export interface HistoryEntry {
  id: string;
  date: string;
  time: string;
  timestamp: number;
  distance: number;
  radius: number;
  currentLatitude: number;
  currentLongitude: number;
  targetLatitude: number;
  targetLongitude: number;
}

export interface AppSettings {
  alarmVolume: number;
  defaultRadius: RadiusOption;
  darkMode: boolean;
  autoFullscreen: boolean;
  keepScreenAwake: boolean;
  flashlightEnabled: boolean;
  vibrationEnabled: boolean;
}

const KEYS = {
  target: "geo-alert:target",
  radius: "geo-alert:radius",
  history: "geo-alert:history",
  settings: "geo-alert:settings",
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  alarmVolume: 0.85,
  defaultRadius: 100,
  darkMode: true,
  autoFullscreen: true,
  keepScreenAwake: true,
  flashlightEnabled: true,
  vibrationEnabled: true,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadTarget(): TargetLocation | null {
  return safeParse<TargetLocation | null>(localStorage.getItem(KEYS.target), null);
}

export function saveTarget(target: TargetLocation | null): void {
  if (target === null) {
    localStorage.removeItem(KEYS.target);
    return;
  }
  localStorage.setItem(KEYS.target, JSON.stringify(target));
}

export function loadRadius(defaultValue: RadiusOption): RadiusOption {
  return safeParse<RadiusOption>(localStorage.getItem(KEYS.radius), defaultValue);
}

export function saveRadius(radius: RadiusOption): void {
  localStorage.setItem(KEYS.radius, JSON.stringify(radius));
}

export function loadHistory(): HistoryEntry[] {
  return safeParse<HistoryEntry[]>(localStorage.getItem(KEYS.history), []);
}

export function saveHistory(entries: HistoryEntry[]): void {
  localStorage.setItem(KEYS.history, JSON.stringify(entries));
}

export function appendHistoryEntry(entry: HistoryEntry): HistoryEntry[] {
  const existing = loadHistory();
  const updated = [entry, ...existing].slice(0, 200);
  saveHistory(updated);
  return updated;
}

export function clearHistory(): void {
  localStorage.removeItem(KEYS.history);
}

export function loadSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS, ...safeParse<Partial<AppSettings>>(localStorage.getItem(KEYS.settings), {}) };
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}
