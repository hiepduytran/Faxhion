import { apiClient } from "./client";

export const auditLogsApi = {
  async listAdmin(limit = 100) {
    const { data } = await apiClient.get("/audit-logs/admin", { params: { limit } });
    return data.logs || [];
  },
};
