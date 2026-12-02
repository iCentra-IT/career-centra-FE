"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { usePrograms } from "@/hooks/queries/programs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { CreateAutomaticDiscountRequest } from "@/types/automatic-discount";

// "" applies the discount regardless of currency — see AutomaticDiscount.currency on the backend.
const CURRENCY_OPTIONS = [
  { value: "", label: "Both currencies" },
  { value: "USD", label: "USD only" },
  { value: "NGN", label: "NGN only" },
];

const schema = z
  .object({
    program_id: z.coerce.number().min(1, "Select a program"),
    discount_type: z.enum(["percentage", "fixed_amount"]),
    discount_value: z.coerce.number().min(0, "Enter a valid amount"),
    currency: z.string(),
    valid_from: z.string().optional(),
    valid_until: z.string().optional(),
    is_active: z.boolean(),
  })
  .refine((data) => data.discount_type !== "percentage" || data.discount_value <= 100, {
    message: "A percentage discount can't exceed 100",
    path: ["discount_value"],
  });
type FormValues = z.infer<typeof schema>;

export interface AutomaticDiscountFormInitialValues {
  program_id: number;
  discount_type: "percentage" | "fixed_amount";
  discount_value: number;
  currency: string;
  valid_from: string; // yyyy-mm-dd, "" = no start restriction
  valid_until: string; // yyyy-mm-dd, "" = no expiry
  is_active: boolean;
}

interface AutomaticDiscountFormProps {
  initialValues?: AutomaticDiscountFormInitialValues;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (payload: CreateAutomaticDiscountRequest) => void;
  onClose: () => void;
}

export function AutomaticDiscountForm({
  initialValues,
  submitLabel,
  isPending,
  onSubmit,
  onClose,
}: AutomaticDiscountFormProps) {
  // page_size overrides the backend's default of 20, matching CouponForm's reasoning — this
  // select needs every program, not just the first page.
  const { data: programsData } = usePrograms({ page_size: 100 });
  const programs = programsData?.results ?? [];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues ?? {
      discount_type: "percentage",
      currency: "",
      is_active: true,
    },
  });

  useEffect(() => {
    if (!initialValues) return;
    reset(initialValues);
  }, [initialValues, reset]);

  const discountType = watch("discount_type");

  const submit = (values: FormValues) => {
    onSubmit({
      program_id: values.program_id,
      discount_type: values.discount_type,
      discount_value: values.discount_value.toFixed(2),
      currency: values.currency,
      valid_from: values.valid_from || null,
      valid_until: values.valid_until || null,
      is_active: values.is_active,
    });
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="flex max-w-2xl flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label className="text-sm text-gray-900">
          Program <span className="text-secondary">*</span>
        </label>
        <select
          className="w-full rounded-md border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
          {...register("program_id")}
        >
          <option value="">Select a program…</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        {errors.program_id && <p className="text-xs text-red-500">{errors.program_id.message}</p>}
        <p className="text-xs text-gray-400">
          Applies automatically to every visitor pricing this program — no code needed.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm text-gray-900">
          Discount Type <span className="text-secondary">*</span>
        </label>
        <select
          className="w-full rounded-md border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
          {...register("discount_type")}
        >
          <option value="percentage">Percentage</option>
          <option value="fixed_amount">Fixed Amount</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label={discountType === "fixed_amount" ? "Discount Amount" : "Discount Percentage"}
          type="number"
          step="0.01"
          required
          placeholder={discountType === "fixed_amount" ? "0.00" : "Enter discount"}
          error={errors.discount_value?.message}
          {...register("discount_value")}
        />
        <div className="flex flex-col gap-2">
          <label className="text-sm text-gray-900">Currency</label>
          <select
            className="w-full rounded-md border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            {...register("currency")}
          >
            {CURRENCY_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          {discountType === "fixed_amount" && (
            <p className="text-xs text-gray-400">
              A fixed amount needs a single currency — pick USD or NGN, not Both.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input label="Start Date" type="date" {...register("valid_from")} />
        <Input label="End Date" type="date" {...register("valid_until")} />
      </div>
      <p className="text-xs text-gray-400">Leave either date blank for no start/end restriction.</p>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-gray-300 text-secondary focus:ring-secondary"
          {...register("is_active")}
        />
        Active
      </label>

      <div className="mt-2 flex gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-gray-200 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Close
        </button>
        <Button type="submit" loading={isPending} className="w-auto px-6">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
