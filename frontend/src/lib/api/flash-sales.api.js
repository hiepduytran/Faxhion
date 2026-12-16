import { apiClient } from "./client";

export const flashSalesApi = {
  async listActive() {
    const { data } = await apiClient.get("/flash-sales/active");
    return data.flashSales || [];
  },

  async listAdmin() {
    const { data } = await apiClient.get("/flash-sales/admin/all");
    return data.flashSales || [];
  },

  async create(payload) {
    const { data } = await apiClient.post("/flash-sales", payload);
    return data;
  },

  async toggle(id, isActive) {
    const { data } = await apiClient.patch(`/flash-sales/${id}`, { isActive });
    return data;
  },

  async remove(id) {
    const { data } = await apiClient.delete(`/flash-sales/${id}`);
    return data;
  },
};
