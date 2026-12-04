"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePrograms } from "@/hooks/queries/programs";
import { useCohorts } from "@/hooks/queries/cohort";
import { nextOpenCohortForProgram } from "@/types/cohort";
import type { ProgramSummaryBase } from "@/types/programs";
import { ProgramCard } from "@/components/marketing/program-card";
import { CheckIcon } from "@/components/marketing/info-page";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { Reveal, RevealGroup, RevealItem, staggerDelay } from "@/components/motion/reveal";
import { trackEvent } from "@/lib/analytics";

// Fixed (not random) so server and client render identical markup — Math.random() here would
// hydration-mismatch. Each flake's fall duration/delay vary so they drift at different speeds
// rather than all falling in lockstep; negative delays start them already mid-fall on load
// instead of every flake appearing at the top together.
const SNOWFLAKES = [
  { left: "6%", size: 5, opacity: 0.55, duration: 11, delay: -2 },
  { left: "16%", size: 3, opacity: 0.35, duration: 9, delay: -6 },
  { left: "28%", size: 4, opacity: 0.45, duration: 13, delay: -1 },
  { left: "40%", size: 3, opacity: 0.3, duration: 10, delay: -8 },
  { left: "52%", size: 5, opacity: 0.5, duration: 12, delay: -4 },
  { left: "64%", size: 3, opacity: 0.35, duration: 9, delay: -3 },
  { left: "76%", size: 4, opacity: 0.4, duration: 14, delay: -7 },
  { left: "88%", size: 3, opacity: 0.3, duration: 10, delay: -5 },
  { left: "10%", size: 4, opacity: 0.35, duration: 15, delay: -10 },
  { left: "82%", size: 5, opacity: 0.5, duration: 11, delay: -9 },
];

// Resolves to a plain integer percentage regardless of discount_type — fixed_amount discounts
// don't carry their own percentage, so it's derived from the same original/discounted pair
// ReferralPrice renders, keeping this page's "up to X% off" framing accurate even for those.
function percentOff(program: ProgramSummaryBase): number {
  const discount = program.automatic_discount;
  if (!discount) return 0;
  if (discount.discount_type === "percentage") return Math.round(parseFloat(discount.discount_value));
  const original = parseFloat(discount.original_price);
  if (!original) return 0;
  return Math.round((parseFloat(discount.discount_amount) / original) * 100);
}

function GiftBadge({ percent, className = "" }: { percent: number; className?: string }) {
  return (
    <div
      className={`relative flex rotate-3 items-center justify-center rounded-3xl bg-linear-to-br from-glass to-secondary shadow-2xl shadow-black/30 ${className}`}
    >
      <div className="absolute left-1/2 top-0 h-full w-5 -translate-x-1/2 bg-white/25" aria-hidden="true" />
      <div className="absolute top-1/2 left-0 h-5 w-full -translate-y-1/2 bg-white/25" aria-hidden="true" />
      <div className="absolute left-1/2 top-0 h-6 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary" aria-hidden="true" />
      <div className="relative text-center text-deep-blue">
        <p className="text-4xl font-extrabold leading-none sm:text-5xl">{percent}%</p>
        <p className="text-sm font-bold uppercase tracking-wide">OFF</p>
      </div>
    </div>
  );
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 4.5V8l2.5 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const HOW_IT_WORKS = [
  {
    title: "Pick A Bestseller",
    body: "Browse the discounted courses below — every one shown is already selling at the lower, sale price.",
  },
  {
    title: "No Code Needed",
    body: "Unlike a coupon, this discount applies itself the moment you add the course to your cart.",
  },
  {
    title: "Checkout & Enroll",
    body: "Pay the discounted price and join the next cohort — the saving is already baked into your total.",
  },
];

function DealsPageContent() {
  const { data: programs, isLoading } = usePrograms({ page_size: 100 });
  const { data: cohortsData } = useCohorts();
  const trackedRef = useRef(false);

  const dealPrograms = (programs?.results ?? [])
    .filter((program) => !!program.automatic_discount)
    .sort((a, b) => {
      if (a.is_bestseller !== b.is_bestseller) return a.is_bestseller ? -1 : 1;
      return percentOff(b) - percentOff(a);
    });

  const maxDiscount = dealPrograms.reduce((max, p) => Math.max(max, percentOff(p)), 0);
  const hasDeals = !isLoading && dealPrograms.length > 0;

  useEffect(() => {
    if (trackedRef.current || !hasDeals) return;
    trackedRef.current = true;
    trackEvent("view_promotion", {
      promotion_name: "Festive Season Sale",
      items: dealPrograms.map((p) => p.id),
    });
  }, [hasDeals, dealPrograms]);

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-main to-deep-blue px-6 pb-20 pt-14 text-white sm:pb-28">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-glass/20 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-32 left-0 h-80 w-80 rounded-full bg-secondary/20 blur-3xl" aria-hidden="true" />
        {SNOWFLAKES.map((s, i) => (
          <span
            key={i}
            className="absolute top-0 rounded-full bg-white animate-snowfall motion-reduce:hidden"
            style={
              {
                left: s.left,
                width: s.size,
                height: s.size,
                animationDuration: `${s.duration}s`,
                animationDelay: `${s.delay}s`,
                "--flake-opacity": s.opacity,
              } as React.CSSProperties
            }
            aria-hidden="true"
          />
        ))}

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <p className="text-sm text-white/60">
              <Link href="/" className="hover:text-white">
                Home
              </Link>{" "}
              › Festive Season Sale
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-glass/15 px-3 py-1 text-xs font-semibold text-glass ring-1 ring-glass/30">
              🎁 CareerCentra · Festive Season Sale
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Your Career Deserves A <span className="text-glass">Holiday Treat</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/70 sm:text-lg">
              Start 2027 with more than just career resolutions.{" "}
              {maxDiscount > 0 ? (
                <>
                  Enjoy up to{" "}
                  <span className="font-semibold text-white">{maxDiscount}% off</span> our bestselling
                  certification programs
                </>
              ) : (
                "Our bestselling certification programs are on sale"
              )}{" "}
              this festive season — invest in the skills your next career move demands.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#deals"
                className="rounded-full bg-glass px-6 py-3 text-sm font-semibold text-deep-blue shadow-lg shadow-glass/30 hover:opacity-90"
              >
                Shop Bestsellers →
              </a>
              {/* <Link
                href="/programs"
                className="rounded-full border border-white/30 px-6 py-3 text-sm font-medium text-white hover:bg-white/10"
              >
                Browse All Programs
              </Link> */}
            </div>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/60">
              <span className="inline-flex items-center gap-1.5">
                <CheckIcon className="text-glass" /> No coupon code needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckIcon className="text-glass" /> Discount applied instantly at checkout
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon /> Limited time only
              </span>
            </div>
          </Reveal>

          {maxDiscount > 0 && (
            <Reveal delay={0.1} className="hidden justify-self-center lg:flex">
              <GiftBadge percent={maxDiscount} className="h-56 w-56" />
            </Reveal>
          )}
        </div>

        {maxDiscount > 0 && (
          <Reveal delay={0.1} className="relative mt-10 flex justify-center lg:hidden">
            <GiftBadge percent={maxDiscount} className="h-32 w-32" />
          </Reveal>
        )}
      </section>

      {/* Floating stat strip — bridges the hero into the grid like a receipt of what's on offer */}
      {hasDeals && (
        <div className="relative px-6">
          <Reveal className="relative z-10 mx-auto -mt-10 grid max-w-5xl grid-cols-1 gap-px overflow-hidden rounded-2xl bg-gray-100 shadow-xl sm:-mt-12 sm:grid-cols-3">
            <div className="flex flex-col items-center justify-center bg-white px-6 py-6 text-center">
              <p className="text-3xl font-bold text-main">{maxDiscount}%</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-400">Maximum Savings</p>
            </div>
            <div className="flex flex-col items-center justify-center bg-white px-6 py-6 text-center">
              <p className="text-3xl font-bold text-main">{dealPrograms.length}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-400">
                Bestsellers On Sale
              </p>
            </div>
            <div className="flex flex-col items-center justify-center bg-white px-6 py-6 text-center">
              <p className="text-3xl font-bold text-main">0</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-400">
                Coupon Codes Required
              </p>
            </div>
          </Reveal>
        </div>
      )}

      {/* Deals grid */}
      <section
        id="deals"
        className={`mx-auto max-w-6xl scroll-mt-20 px-6 pb-16 ${hasDeals ? "pt-10 sm:pt-12" : "pt-16"}`}
      >
        <Reveal className="text-center">
          <h2 className="text-3xl font-semibold text-gray-900">
            Our Best-Selling Courses — Now Discounted
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-gray-500">
            These globally recognized certifications are the ones our learners choose most and
            right now they cost less.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && <CardGridSkeleton count={6} />}
          {!isLoading && dealPrograms.length === 0 && (
            <p className="col-span-full text-center text-sm text-gray-400">
              No active deals right now — check back soon, or browse the{" "}
              <Link href="/programs" className="font-medium text-secondary hover:underline">
                full catalogue
              </Link>
              .
            </p>
          )}
          {dealPrograms.map((program, i) => {
            const pct = percentOff(program);
            return (
              <Reveal key={program.id} delay={staggerDelay(i)} className="relative [&>*]:h-full">
                {pct > 0 && (
                  // An actual price-tag shape (pennant notch + punched "hole") rather than a plain
                  // chip or corner fill — clip-path cuts the notch since Tailwind has no utility
                  // for it; the small dot is the hole a real tag would be strung through.
                  <div className="absolute -left-2 -top-2 z-10 -rotate-6 drop-shadow-md">
                    <span
                      className="relative flex items-center bg-linear-to-r from-glass to-secondary py-1.5 pl-5 pr-3 text-xs font-bold tracking-wide text-white"
                      style={{ clipPath: "polygon(0% 50%, 14px 0%, 100% 0%, 100% 100%, 14px 100%)" }}
                    >
                      <span className="absolute left-2 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-white/80" />
                      Save {pct}%
                    </span>
                  </div>
                )}
                <ProgramCard
                  program={program}
                  buttonTone="blue"
                  cohort={nextOpenCohortForProgram(cohortsData?.results ?? [], program.id)}
                  ctaLabel="View Course"
                />
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <Reveal className="text-center">
            <h2 className="text-3xl font-semibold text-gray-900">How It Works</h2>
          </Reveal>
          <RevealGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => (
              <RevealItem
                key={step.title}
                className="rounded-2xl border border-gray-100 bg-white p-6 text-center"
              >
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-main text-sm font-semibold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{step.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Closing CTA — urgency-flavored rather than the generic info-page band */}
      <section className="px-6 py-16">
        <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-linear-to-br from-main to-deep-blue px-8 py-14 text-center text-white">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-glass/15 blur-3xl" aria-hidden="true" />
          <h2 className="relative text-2xl font-semibold sm:text-3xl">Don&apos;t Miss This Offer</h2>
          <p className="relative mx-auto mt-2 max-w-xl text-sm text-white/70">
            Prices return to normal once the festive sale ends. Lock in your seat and the discount
            while both are still available.
          </p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <a
              href="#deals"
              className="rounded-full bg-glass px-6 py-3 text-sm font-medium text-deep-blue hover:opacity-90"
            >
              Shop Bestsellers →
            </a>
            <Link
              href="/contact"
              className="rounded-full border border-white/30 px-6 py-3 text-sm font-medium text-white hover:bg-white/10"
            >
              Speak with an Advisor
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

export function DealsContent() {
  return <DealsPageContent />;
}
