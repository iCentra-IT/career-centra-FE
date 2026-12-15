// Captures a referral partner slug from `?referral_partner=<slug>` on first landing and persists
// it in localStorage so it survives navigation across the whole session. lib/api/client.ts's
// request interceptor reads it back and attaches it as `X-Partner-Referral` on every
// programs/cart/checkout request, so the backend applies the partner's discount automatically —
// no coupon code needs to be entered manually.
//
// Stored with a timestamp and expires after TTL_MS (30 days) — found in production that this had
// no expiry at all: a single click on a referral link, even months earlier with no purchase ever
// made, kept silently applying that partner's pricing/currency-pinning on every later visit from
// the same browser, with no visible indicator anywhere in the UI (see CartReferralBanner in
// components/marketing/cart-content.tsx for the other half of that fix).
const STORAGE_KEY = "cc_referral_partner";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

interface StoredPartnerSlug {
  slug: string;
  storedAt: number;
}

export function getPersistedPartnerSlug(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      typeof (parsed as StoredPartnerSlug).slug !== "string" ||
      typeof (parsed as StoredPartnerSlug).storedAt !== "number"
    ) {
      // Pre-TTL format (a bare string) or otherwise malformed — its real age is
      // unknown, so treat it as expired rather than silently keep honoring it.
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    const { slug, storedAt } = parsed as StoredPartnerSlug;
    if (Date.now() - storedAt > TTL_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return slug;
  } catch {
    return null;
  }
}

export function persistPartnerSlug(slug: string): void {
  if (typeof window === "undefined" || !slug) return;
  try {
    const value: StoredPartnerSlug = { slug, storedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // localStorage can be unavailable (privacy mode) — the header just won't be sent.
  }
}

// Called once a purchase actually completes (components/marketing/checkout-success-content.tsx) —
// the referral has been attributed server-side by then, so there's no reason to keep applying it
// to whatever the visitor browses/buys next. Also called from the cart page's "Remove" action on
// CartReferralBanner, so a buyer who notices the discount can opt out of it themselves.
export function clearPersistedPartnerSlug(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore — same privacy-mode case as above
  }
}
