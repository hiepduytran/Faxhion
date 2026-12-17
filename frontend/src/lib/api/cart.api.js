import { apiClient } from "./client";

export const cartApi = {
  async getCart() {
    const { data } = await apiClient.get("/cart");
    return data.cartData || {};
  },

  async addItem(payload) {
    const body =
      typeof payload === "object"
        ? payload
        : { itemId: payload, quantity: 1 };
    const { data } = await apiClient.post("/cart/items", body);
    return data.cartData || {};
  },

  async merge(items) {
    const { data } = await apiClient.post("/cart/merge", { items });
    return data.cartData || {};
  },

  async removeItem(itemKey) {
    const { data } = await apiClient.delete(
      `/cart/items/${encodeURIComponent(String(itemKey))}`
    );
    return data.cartData || {};
  },

  async clearCart() {
    const { data } = await apiClient.delete("/cart");
    return data.cartData || {};
  },
};
