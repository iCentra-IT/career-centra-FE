// lib/api/automatic-discounts/use-automatic-discounts.ts
import { getAutomaticDiscount, getAutomaticDiscounts } from "@/lib/api/automatic-discount";
import { queryKeys } from "@/lib/api/query-keys";
import { useQuery } from "@tanstack/react-query";

export function useAutomaticDiscounts() {
  return useQuery({
    queryKey: queryKeys.automaticDiscounts.adminAll,
    queryFn: getAutomaticDiscounts,
    staleTime: 2 * 60 * 1000,
  });
}

export function useAutomaticDiscount(id: number) {
  return useQuery({
    queryKey: queryKeys.automaticDiscounts.adminDetail(id),
    queryFn: () => getAutomaticDiscount(id),
    enabled: !!id,
  });
}
