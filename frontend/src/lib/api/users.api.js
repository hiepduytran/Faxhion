import { apiClient } from "./client";

export const usersApi = {
  async getMe() {
    const { data } = await apiClient.get("/users/me");
    return data.userData;
  },

  async updateMe(payload) {
    const { data } = await apiClient.patch("/users/me", payload);
    return data;
  },

  async updateCheckoutInfo(payload) {
    const { data } = await apiClient.patch("/users/me/checkout-info", payload);
    return data;
  },

  async listAddresses() {
    const { data } = await apiClient.get("/users/me/addresses");
    return data.addresses || [];
  },

  async addAddress(payload) {
    const { data } = await apiClient.post("/users/me/addresses", payload);
    return data.addresses || [];
  },

  async setDefaultAddress(addressId) {
    const { data } = await apiClient.patch(`/users/me/addresses/${addressId}/default`);
    return data.addresses || [];
  },

  async deleteAddress(addressId) {
    const { data } = await apiClient.delete(`/users/me/addresses/${addressId}`);
    return data.addresses || [];
  },

  async getWishlist() {
    const { data } = await apiClient.get("/users/me/wishlist");
    return data;
  },

  async toggleWishlist(productId) {
    const { data } = await apiClient.post(`/users/me/wishlist/${productId}`);
    return data;
  },

  async deleteMyAccount() {
    const { data } = await apiClient.delete("/users/me");
    return data;
  },

  async listUsersAdmin(search = "") {
    const { data } = await apiClient.get("/users/admin/all", {
      params: search ? { search } : undefined,
    });
    return data.users || [];
  },

  async adminUpdateUser(userId, payload) {
    const { data } = await apiClient.patch(`/users/admin/${userId}`, payload);
    return data;
  },
};
