import { apiClient } from "./client";

export const shopsApi = {
  async listPublic() {
    const { data } = await apiClient.get("/shops");
    return data.shops || [];
  },

  async getStorefront(slug) {
    const { data } = await apiClient.get(`/shops/${slug}`);
    return data;
  },

  async register(payload) {
    const { data } = await apiClient.post("/shops/register", payload);
    return data;
  },

  async getMyDashboard() {
    const { data } = await apiClient.get("/shops/me/dashboard");
    return data;
  },

  async requestPayout(payload) {
    const { data } = await apiClient.post("/shops/me/payouts", payload);
    return data;
  },

  async listAdmin() {
    const { data } = await apiClient.get("/shops/admin/all");
    return data;
  },

  async updateStatusAdmin(shopId, payload) {
    const { data } = await apiClient.patch(`/shops/admin/${shopId}/status`, payload);
    return data;
  },

  async processPayoutAdmin(payoutId, payload) {
    const { data } = await apiClient.patch(
      `/shops/admin/payouts/${payoutId}`,
      payload
    );
    return data;
  },
};
