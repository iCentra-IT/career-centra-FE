// lib/api/client.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import {
  getAccessToken,
  getRefreshToken,
  handleUnauthorized,
  useAuthStore,
} from "../store/authStore";
import { ApiErrorResponse, normalizeError } from "@/types/api";
import { getPersistedPartnerSlug } from "../referral-partner-session";
import { getPersistedUtmAttribution } from "../utm-session";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Endpoints the persisted partner referral applies to — catalog browsing, cart (including cart
// checkout, at /api/cart/checkout/), the direct single-cohort "Enrol Now" checkout flow (a separate
// /api/checkout/ prefix rather than under /api/cart), and registration specifically (not all of
// /api/auth — login/logout/password-reset/etc have no use for it) so the backend can attribute a
// new signup to the referring partner — see
// apps/users/serializers.py RegisterSerializer._resolved_referral_code on the backend.
const PARTNER_REFERRAL_URL_PREFIXES = [
  "/api/programs",
  "/api/cart",
  "/api/checkout",
  "/api/auth/register",
];

// UTM attribution is only ever consumed at registration (apps.users.serializers
// .RegisterSerializer._resolved_utm_fields) — unlike the partner referral, nothing
// reads it on programs/cart/checkout, so it's not worth attaching there too.
const UTM_ATTRIBUTION_URL_PREFIXES = ["/api/auth/register"];

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const url = config.url ?? "";
  if (PARTNER_REFERRAL_URL_PREFIXES.some((prefix) => url.startsWith(prefix))) {
    const partnerSlug = getPersistedPartnerSlug();
    if (partnerSlug && config.headers) {
      config.headers["X-Partner-Referral"] = partnerSlug;
    }
  }
  if (UTM_ATTRIBUTION_URL_PREFIXES.some((prefix) => url.startsWith(prefix))) {
    const utm = getPersistedUtmAttribution();
    if (utm && config.headers) {
      if (utm.utm_source) config.headers["X-UTM-Source"] = utm.utm_source;
      if (utm.utm_medium) config.headers["X-UTM-Medium"] = utm.utm_medium;
      if (utm.utm_campaign) config.headers["X-UTM-Campaign"] = utm.utm_campaign;
      if (utm.utm_content) config.headers["X-UTM-Content"] = utm.utm_content;
    }
  }
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<(token: string) => void> = [];

function subscribeToRefresh(cb: (token: string) => void) {
  pendingQueue.push(cb);
}

function onRefreshed(token: string) {
  pendingQueue.forEach((cb) => cb(token));
  pendingQueue = [];
}

// The session is no longer valid. Drop it, then retry a GET once without the stale token — the
// backend rejects an invalid token even on public endpoints, so this is what lets them load.
function recoverFromUnauthorized(
  originalRequest: InternalAxiosRequestConfig & { _retry?: boolean },
  error: unknown,
) {
  handleUnauthorized();
  originalRequest._retry = true; // the anonymous retry must not re-enter the refresh path
  if (originalRequest.method?.toUpperCase() === "GET") {
    delete originalRequest.headers.Authorization;
    return apiClient(originalRequest);
  }
  return Promise.reject(normalizeError(error));
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    const isAuthEndpoint =
      originalRequest?.url?.includes("/api/auth/login/") ||
      originalRequest?.url?.includes("/api/auth/token/refresh/");

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        return recoverFromUnauthorized(originalRequest, error);
      }

      originalRequest._retry = true;

      if (isRefreshing) {
        // queue this request until the in-flight refresh resolves
        return new Promise((resolve) => {
          subscribeToRefresh((newToken: string) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            resolve(apiClient(originalRequest));
          });
        });
      }

      isRefreshing = true;
      try {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/token/refresh/`,
          { refresh: refreshToken },
        );
        const { access: newAccessToken, refresh: newRefreshToken } = data; // NOT wrapped in { success, data } — confirmed raw shape
        useAuthStore
          .getState()
          .setTokens({ access: newAccessToken, refresh: newRefreshToken });
        onRefreshed(newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        return recoverFromUnauthorized(originalRequest, refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normalizeError(error));
  },
);
