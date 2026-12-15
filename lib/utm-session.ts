// Captures UTM attribution (?utm_source=/utm_medium=/utm_campaign=/utm_content=) on first landing
// and persists it in localStorage so it survives navigation up to registration — mirrors
// lib/referral-partner-session.ts's pattern exactly, since the query params themselves are long
// gone by the time someone actually signs up. lib/api/client.ts's request interceptor reads it
// back and attaches it as X-UTM-* headers on the registration request, so
// apps.users.serializers.RegisterSerializer can store it on StudentProfile.
const STORAGE_KEY = "cc_utm_attribution";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface UtmAttribution {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
}

interface StoredUtmAttribution extends UtmAttribution {
  storedAt: number;
}

const UTM_PARAM_KEYS: (keyof UtmAttribution)[] = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
];

export function getPersistedUtmAttribution(): UtmAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || typeof (parsed as StoredUtmAttribution).storedAt !== "number") {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    const { storedAt, ...attribution } = parsed as StoredUtmAttribution;
    if (Date.now() - storedAt > TTL_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return attribution;
  } catch {
    return null;
  }
}

// Only persists when at least one utm_* param is actually present — a visitor browsing with no
// campaign tag at all shouldn't overwrite an earlier, real attribution still within its TTL.
export function persistUtmAttributionFromSearch(search: string): void {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(search);
  const attribution = Object.fromEntries(
    UTM_PARAM_KEYS.map((key) => [key, params.get(key) ?? ""]),
  ) as unknown as UtmAttribution;

  if (!UTM_PARAM_KEYS.some((key) => attribution[key])) return;

  try {
    const value: StoredUtmAttribution = { ...attribution, storedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // localStorage can be unavailable (privacy mode) — the headers just won't be sent.
  }
}
