// lib/api/types/automatic-discount.ts
import type { DiscountType } from "./coupon";

export interface AutomaticDiscountProgram {
  id: number;
  title: string;
  slug: string;
}

// A no-code discount tied to exactly one program — see apps.coupons.models.AutomaticDiscount on
// the backend. Unlike a Coupon, there's no code, no usage limit, and no "all programs" option: an
// admin picks one program per row. A program may carry two rows (one per currency) or one with
// currency="" to apply the same discount regardless of currency.
export interface AutomaticDiscount {
  id: number;
  program: AutomaticDiscountProgram;
  discount_type: DiscountType;
  discount_value: string; // decimal-as-string
  currency: string; // "" applies to both USD and NGN; "USD"/"NGN" scopes to just that one
  valid_from: string | null; // ISO datetime, null = no start restriction
  valid_until: string | null; // ISO datetime, null = no expiry
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateAutomaticDiscountRequest {
  program_id: number;
  discount_type: DiscountType;
  discount_value: string;
  currency: string;
  valid_from?: string | null;
  valid_until?: string | null;
  is_active: boolean;
}

export type PatchAutomaticDiscountRequest = Partial<CreateAutomaticDiscountRequest>;
