import type { ProgramAutomaticDiscountPricing, ProgramReferralPricing } from "@/types/programs";
import { formatMoney } from "@/lib/format";

// Shared price display for every place a program's price is shown — swaps to a struck-through
// original + discounted price whenever a discount applies, so pricing reads consistently
// everywhere instead of only on the catalog cards.
//
// Two independent discount sources can apply: a referral partner's pricing (`referral`, pinned to
// its own currency) and a no-code automatic discount (`automaticDiscount`, in the program's
// regular display `currency`). The backend makes the two mutually exclusive — a referral partner's
// discount always wins and the backend already nulls out `automatic_discount` on any program a
// referral covers — but `referral` is still checked first here as the authoritative tie-breaker,
// matching that backend precedence rather than assuming a response can never carry both.
export function ReferralPrice({
  referral,
  automaticDiscount,
  amount,
  currency,
  className,
  strikeClassName = "text-xs font-normal opacity-60 line-through",
}: {
  referral?: ProgramReferralPricing;
  automaticDiscount?: ProgramAutomaticDiscountPricing | null;
  amount: string;
  currency: string;
  className?: string;
  strikeClassName?: string;
}) {
  // `referral` rides on every program once the header is active, even ones the partner's coupon
  // doesn't apply to — those come back with these two fields null rather than no `referral` at
  // all, which is this program's "not discounted" case too.
  if (referral && referral.original_price != null && referral.discounted_price != null) {
    return (
      <span className={`inline-flex items-center gap-1.5 ${className ?? ""}`}>
        <span className={strikeClassName}>
          {formatMoney(referral.original_price, referral.pinned_currency)}
        </span>
        {formatMoney(referral.discounted_price, referral.pinned_currency)}
      </span>
    );
  }

  if (automaticDiscount) {
    return (
      <span className={`inline-flex items-center gap-1.5 ${className ?? ""}`}>
        <span className={strikeClassName}>
          {formatMoney(automaticDiscount.original_price, currency)}
        </span>
        {formatMoney(automaticDiscount.discounted_price, currency)}
      </span>
    );
  }

  return <span className={className}>{formatMoney(amount, currency)}</span>;
}
