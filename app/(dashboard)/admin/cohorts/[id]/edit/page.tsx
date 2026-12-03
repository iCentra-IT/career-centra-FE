"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useCohort } from "@/hooks/queries/cohort";
import { usePatchCohort } from "@/hooks/mutations/cohort";
import { usePrograms } from "@/hooks/queries/programs";
import { useApprovedFacilitators } from "@/hooks/queries/facilitator-profiles";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormSkeleton } from "@/components/ui/skeleton";
import { CohortSessionsManager } from "@/components/dashboard/cohorts/cohort-sessions-manager";
import { CohortAddonOverrides } from "@/components/dashboard/cohorts/cohort-addon-overrides";

const DELIVERY_MODE_OPTIONS = [
  { value: "online", label: "Live Online" },
  { value: "hybrid", label: "Blended" },
  { value: "in_person", label: "In Person" },
];

const schema = z.object({
  program: z.string().min(1, "Program is required"),
  starts_on: z.string().min(1, "Cohort date is required"),
  ends_on: z.string().min(1, "Last class date is required"),
  number_of_class_days: z.coerce.number().min(1, "Number of class days is required"),
  duration_weeks: z.coerce.number().min(1, "Duration is required"),
  delivery_mode: z.string().min(1, "Delivery mode is required"),
  location: z.string().optional(),
  seat_capacity: z.coerce.number().min(1, "Class capacity is required"),
  // Optional overrides — left blank, the program's own base price applies. An empty string must
  // stay valid here (not coerced to 0), or clearing the field would silently price the cohort at
  // 0 instead of falling back to the base price.
  price_usd: z.string().optional(),
  price_ngn: z.string().optional(),
  facilitator_id: z.string().min(1, "Facilitator is required"),
});
type FormValues = z.infer<typeof schema>;

const EditCohortPage = () => {
  const params = useParams<{ id: string }>();
  const cohortId = Number(params.id);
  const router = useRouter();
  const { data: cohort, isLoading } = useCohort(cohortId);
  // page_size overrides the backend's default of 20 — this select needs every program, not just
  // the first page, or programs past #20 would be impossible to pick.
  const { data: programs } = usePrograms({ page_size: 100 });
  const { data: facilitators } = useApprovedFacilitators();
  const patchCohort = usePatchCohort(cohortId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, dirtyFields },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!cohort) return;
    // Cohort (read side) doesn't expose facilitator IDs yet, only the plain facilitator_name
    // string — best-effort match it against the approved facilitators list to preselect.
    const matchedFacilitator = facilitators?.find((f) => f.full_name === cohort.facilitator_name);
    reset({
      program: String(cohort.program.id),
      starts_on: cohort.starts_on,
      ends_on: cohort.ends_on,
      number_of_class_days: cohort.number_of_class_days,
      duration_weeks: cohort.duration_weeks,
      delivery_mode: cohort.delivery_mode,
      location: cohort.location,
      seat_capacity: cohort.seat_capacity,
      // Pre-fill from the raw override, not effective_price_* (a derived/live-FX
      // display value) — otherwise saving the form untouched would persist that
      // derived value as a permanent override. See types/cohort.ts.
      price_usd: cohort.price_override_usd ?? "",
      price_ngn: cohort.price_override_ngn ?? "",
      facilitator_id: matchedFacilitator ? String(matchedFacilitator.id) : "",
    });
  }, [cohort, facilitators, reset]);

  const onSubmit = (values: FormValues) => {
    const facilitatorId = Number(values.facilitator_id);
    const facilitator = facilitators?.find((f) => f.id === facilitatorId);
    const priceUsd = values.price_usd?.trim();
    const priceNgn = values.price_ngn?.trim();

    patchCohort.mutate(
      {
        program: Number(values.program),
        starts_on: values.starts_on,
        ends_on: values.ends_on,
        number_of_class_days: values.number_of_class_days,
        duration_weeks: values.duration_weeks,
        delivery_mode: values.delivery_mode,
        location: values.location?.trim() ?? "",
        seat_capacity: values.seat_capacity,
        // Only touch the override on the backend if the admin actually edited the
        // field — otherwise an untouched save must leave the existing override (or
        // lack of one) exactly as it was. An emptied field clears the override
        // (null) rather than silently keeping a stale number.
        ...(dirtyFields.price_usd && {
          price_override_usd: priceUsd ? Number(priceUsd).toFixed(2) : null,
        }),
        ...(dirtyFields.price_ngn && {
          price_override_ngn: priceNgn ? Number(priceNgn).toFixed(2) : null,
        }),
        facilitators: [facilitatorId],
        facilitator_name: facilitator?.full_name ?? "",
      },
      {
        onSuccess: () => {
          toast.success("Cohort updated.");
          router.push("/admin/cohorts");
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  if (isLoading) return <FormSkeleton fields={6} />;
  if (!cohort) return <p className="text-sm text-gray-400">Cohort not found.</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-lg font-semibold text-gray-900">Edit Cohort</h1>
      <p className="mt-1 text-sm text-gray-500">
        Update dates, capacity, facilitator and status.{" "}
        <a href="#sessions" className="font-medium text-secondary hover:underline">
          Jump to Class Sessions ↓
        </a>
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label className="text-sm text-gray-900">
            Program <span className="text-secondary">*</span>
          </label>
          <select
            className="w-full rounded-md border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            {...register("program")}
          >
            {programs?.results?.map((program) => (
              <option key={program.id} value={program.id}>
                {program.title}
              </option>
            ))}
          </select>
          {errors.program && <p className="text-xs text-red-500">{errors.program.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="First Class Date"
            type="date"
            required
            error={errors.starts_on?.message}
            {...register("starts_on")}
          />
          <Input
            label="Last Class Date"
            type="date"
            required
            error={errors.ends_on?.message}
            {...register("ends_on")}
          />
        </div>

        <Input
          label="Number of Class Days"
          type="number"
          required
          placeholder="e.g. 10"
          error={errors.number_of_class_days?.message}
          {...register("number_of_class_days")}
        />

        <div className="flex flex-col gap-2">
          <label className="text-sm text-gray-900">
            Delivery Mode <span className="text-secondary">*</span>
          </label>
          <select
            className="w-full rounded-md border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            {...register("delivery_mode")}
          >
            {DELIVERY_MODE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.delivery_mode && (
            <p className="text-xs text-red-500">{errors.delivery_mode.message}</p>
          )}
        </div>

        <Input
          label="Location"
          placeholder="e.g. Lagos, Nigeria (leave blank for fully online)"
          {...register("location")}
        />

        <Input
          label="Duration"
          type="number"
          required
          placeholder="enter duration in weeks"
          error={errors.duration_weeks?.message}
          {...register("duration_weeks")}
        />

        <Input
          label="Class Capacity"
          type="number"
          required
          placeholder="Enter class capacity"
          error={errors.seat_capacity?.message}
          {...register("seat_capacity")}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Price (USD)"
            type="number"
            step="0.01"
            placeholder="Optional — defaults to program price"
            error={errors.price_usd?.message}
            {...register("price_usd")}
          />
          <Input
            label="Price (NGN)"
            type="number"
            step="0.01"
            placeholder="Optional — defaults to program price"
            error={errors.price_ngn?.message}
            {...register("price_ngn")}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm text-gray-900">
            Facilitator <span className="text-secondary">*</span>
          </label>
          <select
            className="w-full rounded-md border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            {...register("facilitator_id")}
          >
            <option value="" disabled>
              Select facilitator
            </option>
            {facilitators?.map((facilitator) => (
              <option key={facilitator.id} value={facilitator.id}>
                {facilitator.full_name}
              </option>
            ))}
          </select>
          {errors.facilitator_id && (
            <p className="text-xs text-red-500">{errors.facilitator_id.message}</p>
          )}
        </div>

        <div className="mt-2 flex gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/cohorts")}
            className="rounded-md border border-gray-200 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
          <Button type="submit" loading={patchCohort.isPending} className="w-auto px-6">
            Save
          </Button>
        </div>
      </form>

      <div id="sessions" className="mt-10 scroll-mt-6 border-t border-gray-100 pt-8">
        <h2 className="text-lg font-semibold text-gray-900">Class Sessions</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add, edit or remove this cohort&apos;s individual class sessions — each one is a
          scheduled meeting with its own date and time.
        </p>
        <div className="mt-5">
          <CohortSessionsManager cohortId={cohortId} />
        </div>
        <div className="mt-8">
          <CohortAddonOverrides cohortId={cohortId} programSlug={cohort.program.slug} />
        </div>
      </div>
    </div>
  );
};

export default EditCohortPage;
