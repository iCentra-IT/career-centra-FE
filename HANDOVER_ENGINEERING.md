# iCentra Frontend: Engineering Handover

**Last updated:** 2026-12-10
**GitHub:** [iCentra-IT/career-centra-FE](https://github.com/iCentra-IT/career-centra-FE)

This repo is the Next.js frontend for the iCentra (CareerCentra) platform. The full engineering handover, covering both this repo and the Django backend (`icentra_dev`), architecture, environment variables, local setup, deployment, security considerations, and known gaps, lives in the backend repo:

→ **`icentra_dev/HANDOVER_ENGINEERING.md`**

Quick orientation specific to this repo:

- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, `@tanstack/react-query`, `react-hook-form` + `zod`, `zustand`, `axios`.
- **Read `AGENTS.md` / `CLAUDE.md` first**: this Next.js version has breaking changes vs. older conventions. Check `node_modules/next/dist/docs/` before relying on memory of older Next.js behavior.
- **Routes:** `app/(auth)` (login/registration/verification), `app/(client)` (public marketing site, including `partners`, `partnerships`, and `deals`), `app/(dashboard)` (role-gated: `admin/`, `marketer/`, `facilitators/`, `students/`), `app/checkout` (payment flow).
- **Env vars in use:** `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. No `.env.example` exists yet; confirm the full list with the handover contact and consider adding one.
- **Run locally:** `npm install && npm run dev` (port 3000; don't clash with backend Grafana on the same port locally).
- **Hosting:** Vercel. No `vercel.json` is committed (not needed for a standard Next.js App Router project). Confirm which Vercel team/project it's linked to and pull live env vars from the Vercel dashboard.
- **Marketing/ads tracking:** Google Tag Manager (`GTM_ID` in `app/layout.tsx`) hosts both Meta Pixel and GA4 as tags. `lib/analytics.ts`'s `trackEvent()` pushes to `window.dataLayer` for 5 funnel events; never call `fbq()` directly.
- **Referral partner capture:** `lib/referral-partner-session.ts` + `components/marketing/partner-referral-capture.tsx` capture `?referral_partner=<slug>` from the URL and persist it; `lib/api/client.ts` sends it as an `X-Partner-Referral` header on relevant requests. See the backend doc for the full mechanism.
- **Gaps:** no automated tests, no CI workflow configured for this repo.

See the backend doc for the full picture (business logic, deployment, trust/safety mechanisms, referral partners, ads tracking, env var groups, and the PRD items still flagged open).
