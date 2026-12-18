import { apiClient } from "./client";

export const analyticsApi = {
  async getOverview() {
    const { data } = await apiClient.get("/analytics/admin/overview");
    return data;
  },

  async downloadOrdersCsv() {
    const response = await apiClient.get("/analytics/admin/export-orders.csv", {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "faxhion-orders.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async downloadExcelReport() {
    const response = await apiClient.get("/analytics/admin/export-report.xlsx", {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "faxhion-report.xlsx");
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
