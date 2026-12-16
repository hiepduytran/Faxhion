import { apiClient } from "./client";

export const notificationsApi = {
  async listMine() {
    const { data } = await apiClient.get("/notifications/me");
    return data;
  },

  async markRead(id) {
    const { data } = await apiClient.patch(`/notifications/${id}/read`);
    return data;
  },

  async markAllRead() {
    const { data } = await apiClient.patch("/notifications/read-all");
    return data;
  },
};
