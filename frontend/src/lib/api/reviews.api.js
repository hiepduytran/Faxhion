import { apiClient } from "./client";

export const reviewsApi = {
  async listByProduct(productId) {
    const { data } = await apiClient.get(`/reviews/product/${productId}`);
    return data.reviews || [];
  },

  async create(productId, payload) {
    const { data } = await apiClient.post(`/reviews/product/${productId}`, payload);
    return data;
  },

  async listAllAdmin() {
    const { data } = await apiClient.get("/reviews/admin/all");
    return data.reviews || [];
  },

  async approve(reviewId, approved) {
    const { data } = await apiClient.patch(`/reviews/${reviewId}/approve`, {
      approved,
    });
    return data;
  },

  async reply(reviewId, reply) {
    const { data } = await apiClient.patch(`/reviews/${reviewId}/reply`, { reply });
    return data;
  },

  async remove(reviewId) {
    const { data } = await apiClient.delete(`/reviews/${reviewId}`);
    return data;
  },
};
