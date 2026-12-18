import { apiClient } from "./client";

export const couponsApi = {
  async validate(code, subtotal) {
    const { data } = await apiClient.post("/coupons/validate", {
      code,
      subtotal,
    });
    return data;
  },

  async listAllAdmin() {
    const { data } = await apiClient.get("/coupons/admin/all");
    return data.coupons || [];
  },

  async listSellerMine() {
    const { data } = await apiClient.get("/coupons/seller/mine");
    return data.coupons || [];
  },

  async createSeller(payload) {
    const { data } = await apiClient.post("/coupons/seller", payload);
    return data;
  },

  async create(payload) {
    const { data } = await apiClient.post("/coupons", payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await apiClient.patch(`/coupons/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await apiClient.delete(`/coupons/${id}`);
    return data;
  },
};
