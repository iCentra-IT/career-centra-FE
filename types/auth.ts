// lib/api/types/auth.ts
import { Industry, ReferralSource, RegistrationSource, StudentProfile } from './student';
import { User } from './user';

// cf_turnstile_response on RegisterRequest/LoginRequest/PasswordResetRequest and the other
// Cloudflare Turnstile-protected forms: field name UNCONFIRMED — the backend team hasn't said
// what key it expects the token under yet. Sent as `cf_turnstile_response` (matching Cloudflare's
// own widget convention — see components/ui/turnstile-widget.tsx's TURNSTILE_FIELD_NAME, the
// single source of truth every form reads this from) until confirmed otherwise.
export interface RegisterRequest {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password2: string; // confirm password
  phone: string;
  location: string;
  org_name: string;
  position: string;
  years_of_experience: number;
  industry: Industry;
  referral_source: ReferralSource;
  // Which CTA led here (Start Path / Start Learning / Enroll Now) — optional,
  // the backend defaults to "Register" when omitted (e.g. a direct signup not
  // coming from a tracked CTA).
  registration_source?: RegistrationSource;
  // Explicit opt-in checkbox at registration — unchecked by default, never
  // required to complete registration. Omitted entirely is equivalent to false.
  marketing_consent?: boolean;
  cf_turnstile_response?: string;
}

export type RegisterResponse = StudentProfile; // matches the "data" you gave earlier

export interface LoginRequest {
  email: string;
  password: string;
  cf_turnstile_response?: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface UpdateProfileRequest {
  email: string;
  first_name: string;
  last_name: string;
  // UNCONFIRMED — see the matching note on User.avatar_url in types/user.ts. Omit to leave an
  // existing avatar untouched on a PATCH; send `null` to explicitly clear it (goes out as plain
  // JSON via toRequestBody since removing without picking a new file leaves no File in the payload).
  avatar?: File | null;
  // The account-settings "Marketing emails" toggle — true means opted OUT
  // (no marketing email), matching the backend's User.is_opted_out field name
  // directly. Omit to leave unchanged.
  is_opted_out?: boolean;
}

export type UpdateProfileResponse = User;
export type PatchProfileRequest = Partial<UpdateProfileRequest>;

export interface LogoutRequest {
  refresh: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
  new_password2: string;
}

export interface PasswordResetRequest {
  email: string;
  cf_turnstile_response?: string;
}

export interface PasswordResetConfirmRequest {
  email: string;
  otp: string;
  new_password: string;
  new_password2: string;
}

export interface VerifyEmailRequest {
  token: string;
}

// PLACEHOLDER — no response sample given; treat any 2xx as success and just show a generic message.
export type VerifyEmailResponse = { message?: string } | null;

export interface StaffAcceptInviteRequest {
  token: string;
  password: string;
  password2: string;
}

// PLACEHOLDER — no response sample given; treat any 2xx as success.
export type StaffAcceptInviteResponse = { message?: string } | null;

export interface DeactivateAccountRequest {
  password: string;
}