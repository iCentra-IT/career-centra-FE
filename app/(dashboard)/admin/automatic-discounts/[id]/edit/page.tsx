"use client";

import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAutomaticDiscount } from "@/hooks/queries/automatic-discount";
import { usePatchAutomaticDiscount } from "@/hooks/mutations/automatic-discount";
import { AutomaticDiscountForm } from "@/components/dashboard/automatic-discount-form";
import { FormSkeleton } from "@/components/ui/skeleton";

const EditAutomaticDiscountPage = () => {
  const params = useParams<{ id: string }>();
  const discountId = Number(params.id);
  const router = useRouter();
  const { data: discount, isLoading } = useAutomaticDiscount(discountId);
  const patchDiscount = usePatchAutomaticDiscount(discountId);

  if (isLoading) return <FormSkeleton fields={6} />;
  if (!discount) return <p className="text-sm text-gray-400">Automatic discount not found.</p>;

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900">Edit Automatic Discount</h1>
      <p className="mt-1 text-sm text-gray-500">Update the program, discount, and validity window.</p>

      <div className="mt-8">
        <AutomaticDiscountForm
          submitLabel="Save"
          isPending={patchDiscount.isPending}
          onClose={() => router.push("/admin/automatic-discounts")}
          initialValues={{
            program_id: discount.program.id,
            discount_type: discount.discount_type === "fixed_amount" ? "fixed_amount" : "percentage",
            discount_value: parseFloat(discount.discount_value),
            currency: discount.currency,
            valid_from: discount.valid_from?.slice(0, 10) ?? "",
            valid_until: discount.valid_until?.slice(0, 10) ?? "",
            is_active: discount.is_active,
          }}
          onSubmit={(payload) =>
            patchDiscount.mutate(payload, {
              onSuccess: () => {
                toast.success("Automatic discount updated.");
                router.push("/admin/automatic-discounts");
              },
              onError: (err) => toast.error(err.message),
            })
          }
        />
      </div>
    </div>
  );
};

export default EditAutomaticDiscountPage;
