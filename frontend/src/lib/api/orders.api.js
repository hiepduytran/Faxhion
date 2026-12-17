import { apiClient } from "./client";

export const ordersApi = {
  async create(payload, idempotencyKey) {
    const headers = idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined;
    const { data } = await apiClient.post("/orders", payload, { headers });
    return data;
  },

  async listMyOrders() {
    const { data } = await apiClient.get("/orders/my");
    return data.orders || [];
  },

  async getById(orderId) {
    const { data } = await apiClient.get(`/orders/${orderId}`);
    return data.order;
  },

  async cancelOrder(orderId, reason) {
    const { data } = await apiClient.post(`/orders/${orderId}/cancel`, { reason });
    return data;
  },

  async requestReturn(orderId, payload) {
    const { data } = await apiClient.post(`/orders/${orderId}/return`, payload);
    return data;
  },

  async listAllAdmin() {
    const { data } = await apiClient.get("/orders/admin/all");
    return data.orders || [];
  },

  async updateStatus(orderId, status, extra = {}) {
    const { data } = await apiClient.patch(`/orders/${orderId}/status`, {
      status,
      ...extra,
    });
    return data;
  },

  async sellerUpdateStatus(orderId, status, extra = {}) {
    const { data } = await apiClient.patch(`/orders/seller/${orderId}/status`, {
      status,
      ...extra,
    });
    return data;
  },

  async resolveReturn(orderId, payload) {
    const { data } = await apiClient.patch(`/orders/${orderId}/return`, payload);
    return data;
  },

  async openDispute(orderId, reason) {
    const { data } = await apiClient.post(`/orders/${orderId}/dispute`, { reason });
    return data;
  },

  async resolveDispute(orderId, payload) {
    const { data } = await apiClient.patch(`/orders/${orderId}/dispute`, payload);
    return data;
  },

  async remove(orderId) {
    const { data } = await apiClient.delete(`/orders/${orderId}`);
    return data;
  },
};
