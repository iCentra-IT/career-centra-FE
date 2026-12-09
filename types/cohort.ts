// lib/api/types/cohort.ts
import { ProgramFacilitator } from "./programs";

// Program summary as embedded in cohort — richer than the enrollment's version (adds pricing/level)
export interface CohortProgramSummary {
  id: number;
  title: string;
  slug: string;
  program_type: string; // reuse ProgramType from program.ts if you want strict typing
  level: string; // reuse ProgramLevel
  base_price_usd: string;
  base_price_ngn: string;
}

export interface CohortSession {
  id: number;
  title: string;
  date: string; // date only
  start_time: string; // NOTE: sample shows "10:56:15.386Z" — looks like a full ISO datetime
  end_time: string;   // was serialized into a time field. Flag below.
  description: string;
  meeting_url: string;
  order: number;
  created_at: string;
  updated_at: string;
}

// Cohort-level module (distinct from the program's own modules) — confirmed real shape
export interface CohortModule {
  id: number;
  title: string;
  description: string;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateCohortSessionRequest {
  title: string;
  date: string;
  start_time: string;
  end_time: string;
  description: string;
  meeting_url: string;
  order: number;
}

export type UpdateCohortSessionRequest = CreateCohortSessionRequest; // PUT
export type PatchCohortSessionRequest = Partial<CreateCohortSessionRequest>; // PATCH

// Cohort list item
export interface Cohort {
  id: number;
  program: CohortProgramSummary;
  platform: string;
  starts_on: string; // date of the cohort's first class
  ends_on: string; // date of the cohort's last class
  number_of_class_days: number; // count of actual class days, distinct from the starts_on–ends_on span
  delivery_mode: string; // "online" confirmed; likely also "hybrid" | "in_person"
  location: string; // physical venue for hybrid/in-person runs, "" for online
  // Confirmed real and present even on the list endpoint (a later capture — earlier checks only
  // caught it on the detail/CohortDetail response). Always [] on every cohort sampled so far — no
  // admin has populated one yet, so the real contents (a format tag like "Weekend Intensive" vs.
  // a derived day/time label) are still unconfirmed. Don't build a format-picker UI on this without
  // a live sample that has values in it.
  schedule_option: string[];
  seat_capacity: number;
  seats_taken: number;
  seats_remaining: number;
  is_sold_out: boolean;
  is_nearly_full: boolean;
  is_enrollment_open: boolean;
  // Raw override fields — null when unset, meaning the program's base price applies.
  // Distinct from effective_price_* (always a concrete amount, derived/converted
  // when no override exists): the edit form must pre-fill from these, not from
  // effective_price_*, or saving an untouched form would persist a derived/live-FX
  // display value as a permanent override.
  price_override_usd: string | null;
  price_override_ngn: string | null;
  effective_price_usd: string;
  effective_price_ngn: string;
  // Confirmed real, same priceForMode-style pair as a program's own default_price/currency
  // (types/programs.ts) — not read anywhere yet since programOrCohortPrice already derives the
  // same thing from effective_price_usd/ngn, but modeled here since the field is genuinely there.
  default_price: string;
  currency: string;
  facilitator_name: string;
  // Richer facilitator objects, distinct from facilitator_name — confirmed present on the list
  // endpoint too, not just CohortDetail.
  facilitator_display: ProgramFacilitator[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// The cohort to show for a program in a list/card context — the soonest one still open for
// enrollment. Used to restore "next cohort" display on program cards, which GET /api/programs/
// itself can't provide since it doesn't embed cohorts (see types/programs.ts).
export function nextOpenCohortForProgram(cohorts: Cohort[], programId: number): Cohort | undefined {
  return cohorts
    .filter((c) => c.program.id === programId && c.is_enrollment_open && !c.is_sold_out)
    .sort((a, b) => a.starts_on.localeCompare(b.starts_on))[0];
}

// Cohort detail — adds nested sessions/modules and fields not present on the list item.
// NOTE: the detail response's "program" is actually much richer than CohortProgramSummary
// (adds outline-style fields like learning_outcomes, faqs, prerequisites, certification, and
// uses "program_modules" instead of "modules" for the program's own modules) — not modelled
// here since nothing in the UI reads those yet.
export interface CohortDetail extends Cohort {
  duration_weeks: number;
  sessions: CohortSession[];
  modules: CohortModule[];
}

// Previously the backend derived ends_on itself from duration_weeks — per a later update from the
// backend dev, starts_on/ends_on/number_of_class_days are now sent explicitly too (kept alongside
// duration_weeks rather than replacing it, since nothing said to drop that field).
export interface CreateCohortRequest {
  program: number; // program ID, not the nested object — confirmed by the request sample
  starts_on: string;
  ends_on: string;
  number_of_class_days: number;
  duration_weeks: number;
  delivery_mode: string; // "online" confirmed; likely also "hybrid" | "in_person"
  location: string;
  seat_capacity: number;
  // Optional — omit entirely to let the program's own base price apply. Previously the create/edit
  // forms always sent these (defaulting an empty field to "0.00"), which silently made the cohort
  // free instead of falling back to the base price.
  price_override_usd?: string | null;
  price_override_ngn?: string | null;
  // Confirmed both sent together by a later payload dump: facilitators links real facilitator
  // profile IDs (array — a cohort can apparently have more than one), while facilitator_name stays
  // the plain display string. Neither is confirmed to be present on the read side (Cohort) yet.
  facilitators: number[];
  facilitator_name: string;
  is_active: boolean;
}

export type UpdateCohortRequest = CreateCohortRequest; // PUT
export type PatchCohortRequest = Partial<CreateCohortRequest>; // PATCH

export type WaitlistStatus = "waiting" | "notified" | "converted" | "cancelled";

export interface WaitlistEntry {
  id: number;
  email: string;
  full_name: string;
  program: number;
  program_title: string;
  cohort: number | null;
  status: WaitlistStatus;
  created_at: string;
  notified_at: string | null;
}

// `email`/`full_name` are only needed for anonymous callers — a logged-in
// user just sends `program` (and optionally `cohort`) and the backend fills
// in their account email.
export interface JoinWaitlistRequest {
  program: number;
  cohort?: number;
  email?: string;
  full_name?: string;
}