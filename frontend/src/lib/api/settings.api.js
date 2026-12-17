import { apiClient } from "./client";

export const settingsApi = {
  async getPublic() {
    const { data } = await apiClient.get("/settings");
    return data.settings;
  },

  async updateAdmin(payload) {
    const { data } = await apiClient.patch("/settings/admin", payload);
    return data;
  },
};
