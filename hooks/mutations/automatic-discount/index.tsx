// lib/api/automatic-discounts/use-create-automatic-discount.ts
import {
  createAutomaticDiscount,
  patchAutomaticDiscount,
  deleteAutomaticDiscount,
} from "@/lib/api/automatic-discount";
import { queryKeys } from "@/lib/api/query-keys";
import { NormalizedError } from "@/types/api";
import {
  AutomaticDiscount,
  CreateAutomaticDiscountRequest,
  PatchAutomaticDiscountRequest,
} from "@/types/automatic-discount";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateAutomaticDiscount() {
  const queryClient = useQueryClient();

  return useMutation<AutomaticDiscount, NormalizedError, CreateAutomaticDiscountRequest>({
    mutationFn: createAutomaticDiscount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.automaticDiscounts.adminAll });
    },
  });
}

export function usePatchAutomaticDiscount(id: number) {
  const queryClient = useQueryClient();

  return useMutation<AutomaticDiscount, NormalizedError, PatchAutomaticDiscountRequest>({
    mutationFn: (payload) => patchAutomaticDiscount(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.automaticDiscounts.adminDetail(id), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.automaticDiscounts.adminAll });
    },
  });
}

export function useDeleteAutomaticDiscount() {
  const queryClient = useQueryClient();

  return useMutation<void, NormalizedError, number>({
    mutationFn: (id) => deleteAutomaticDiscount(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.automaticDiscounts.adminAll });
    },
  });
}
