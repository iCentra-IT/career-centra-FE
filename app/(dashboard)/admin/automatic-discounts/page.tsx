"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useAutomaticDiscounts } from "@/hooks/queries/automatic-discount";
import { useDeleteAutomaticDiscount } from "@/hooks/mutations/automatic-discount";
import { StatusBadge } from "@/components/ui/status-badge";
import { PencilIcon } from "@/components/ui/pencil-icon";
import { TrashIcon } from "@/components/ui/trash-icon";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { TableSkeletonRows } from "@/components/ui/skeleton";
import { formatOrdinalDateTime } from "@/lib/format";
import type { AutomaticDiscount } from "@/types/automatic-discount";

const COLUMNS = ["Program", "Discount", "Currency", "Status", "Update", "Action"];

function discountStatus(discount: AutomaticDiscount) {
  if (!discount.is_active) return { label: "Inactive", tone: "gray" as const };
  if (discount.valid_until && new Date(discount.valid_until).getTime() < Date.now()) {
    return { label: "Expired", tone: "yellow" as const };
  }
  return { label: "Active", tone: "green" as const };
}

function discountLabel(discount: AutomaticDiscount) {
  return discount.discount_type === "fixed_amount"
    ? `${discount.currency || "USD/NGN"} ${discount.discount_value}`
    : `${discount.discount_value}%`;
}

const AutomaticDiscountsPage = () => {
  const { data: discounts, isLoading } = useAutomaticDiscounts();
  const [deleteTarget, setDeleteTarget] = useState<AutomaticDiscount | null>(null);
  const deleteDiscount = useDeleteAutomaticDiscount();

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteDiscount.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Automatic discount deleted.");
        setDeleteTarget(null);
      },
      onError: (err) => toast.error(err.message),
    });
  };

  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Automatic Discounts</h1>
          <p className="mt-1 text-sm text-gray-500">
            No-code discounts applied automatically to every visitor pricing a program.
          </p>
        </div>
        <Link
          href="/admin/automatic-discounts/create"
          className="rounded-full bg-main px-5 py-2.5 text-sm font-medium text-white hover:bg-deep-blue"
        >
          Create Automatic Discount
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-100 bg-white">
        <table className="w-full min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50 text-gray-500">
              {COLUMNS.map((col) => (
                <th key={col} className="px-5 py-3 font-medium">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading && <TableSkeletonRows columns={COLUMNS.length} />}
            {!isLoading && discounts?.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-5 py-6 text-center text-gray-400">
                  No automatic discounts yet.
                </td>
              </tr>
            )}
            {discounts?.map((discount) => {
              const status = discountStatus(discount);
              return (
                <tr key={discount.id} className="border-b border-gray-50 last:border-0">
                  <td className="max-w-xs px-5 py-4 text-gray-900">
                    <p className="line-clamp-2">{discount.program.title}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-600">{discountLabel(discount)}</td>
                  <td className="px-5 py-4 text-gray-600">{discount.currency || "Both"}</td>
                  <td className="px-5 py-4">
                    <StatusBadge label={status.label} tone={status.tone} />
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {formatOrdinalDateTime(discount.updated_at)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/automatic-discounts/${discount.id}/edit`}
                        className="text-gray-400 hover:text-gray-600"
                        aria-label="Edit automatic discount"
                      >
                        <PencilIcon />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(discount)}
                        className="text-gray-400 hover:text-red-600"
                        aria-label="Delete automatic discount"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDeleteModal
        open={!!deleteTarget}
        title="Delete automatic discount"
        description={`Are you sure you want to remove the automatic discount on "${deleteTarget?.program.title}"? This can't be undone.`}
        loading={deleteDiscount.isPending}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AutomaticDiscountsPage;
