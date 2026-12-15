"use client";

import { useEffect } from "react";
import { persistUtmAttributionFromSearch } from "@/lib/utm-session";

// Reads utm_source/utm_medium/utm_campaign/utm_content off the landing URL and persists them —
// same pattern and same reason as PartnerReferralCapture: parses window.location.search directly
// rather than useSearchParams() to avoid a Suspense boundary, and only needs to run once on mount.
export function UtmCapture() {
  useEffect(() => {
    persistUtmAttributionFromSearch(window.location.search);
  }, []);

  return null;
}
