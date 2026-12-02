"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCreateAutomaticDiscount } from "@/hooks/mutations/automatic-discount";
import { AutomaticDiscountForm } from "@/components/dashboard/automatic-discount-form";

const CreateAutomaticDiscountPage = () => {
  const router = useRouter();
  const createDiscount = useCreateAutomaticDiscount();

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900">Create Automatic Discount</h1>
      <p className="mt-1 text-sm text-gray-500">
        Pick a program and set the discount — it applies to every visitor automatically, no code
        required.
      </p>

      <div className="mt-8">
        <AutomaticDiscountForm
          submitLabel="Create"
          isPending={createDiscount.isPending}
          onClose={() => router.push("/admin/automatic-discounts")}
          onSubmit={(payload) =>
            createDiscount.mutate(payload, {
              onSuccess: () => {
                toast.success("Automatic discount created.");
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

export default CreateAutomaticDiscountPage;
