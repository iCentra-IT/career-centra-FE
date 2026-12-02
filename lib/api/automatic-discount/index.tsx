// lib/api/automatic-discounts/get-automatic-discounts.ts
import {
  AutomaticDiscount,
  CreateAutomaticDiscountRequest,
  PatchAutomaticDiscountRequest,
} from "@/types/automatic-discount";
import { ApiResponse } from "@/types/api";
import { apiClient } from "../client";

export async function getAutomaticDiscounts(): Promise<AutomaticDiscount[]> {
  const { data } = await apiClient.get<ApiResponse<AutomaticDiscount[]>>(
    "/api/coupons/admin/automatic-discounts/",
  );
  return data.data;
}

export async function getAutomaticDiscount(id: number): Promise<AutomaticDiscount> {
  const { data } = await apiClient.get<ApiResponse<AutomaticDiscount>>(
    `/api/coupons/admin/automatic-discounts/${id}/`,
  );
  return data.data;
}

export async function createAutomaticDiscount(
  payload: CreateAutomaticDiscountRequest,
): Promise<AutomaticDiscount> {
  const { data } = await apiClient.post<ApiResponse<AutomaticDiscount>>(
    "/api/coupons/admin/automatic-discounts/",
    payload,
  );
  return data.data;
}

export async function patchAutomaticDiscount(
  id: number,
  payload: PatchAutomaticDiscountRequest,
): Promise<AutomaticDiscount> {
  const { data } = await apiClient.patch<ApiResponse<AutomaticDiscount>>(
    `/api/coupons/admin/automatic-discounts/${id}/`,
    payload,
  );
  return data.data;
}

export async function deleteAutomaticDiscount(id: number): Promise<void> {
  await apiClient.delete(`/api/coupons/admin/automatic-discounts/${id}/`);
}
