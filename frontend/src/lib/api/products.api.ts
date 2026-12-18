import { apiClient } from "./client";

export const productsApi = {
  async list(category?: string) {
    const params = category ? { category } : undefined;
    const { data } = await apiClient.get("/products", { params });
    return data.products;
  },

  async listFiltered(params) {
    const cleanParams = {};
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== "" && v !== undefined && v !== null) {
        cleanParams[k] = v;
      }
    });
    const { data } = await apiClient.get("/products", { params: cleanParams });
    return data;
  },

  async getSuggestions(query) {
    const { data } = await apiClient.get("/products/suggestions", {
      params: { q: query },
    });
    return data.suggestions || [];
  },

  async getNewCollection() {
    const { data } = await apiClient.get("/products/new-collection");
    return data.products;
  },

  async getPopularInWomen() {
    const { data } = await apiClient.get("/products/popular-in-women");
    return data.products;
  },

  async search(query) {
    const { data } = await apiClient.get("/products/search", {
      params: { q: query },
    });
    return data.products;
  },

  async getById(id) {
    const { data } = await apiClient.get(`/products/${id}`);
    return data.product;
  },

  async create(payload) {
    const { data } = await apiClient.post("/products", payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await apiClient.patch(`/products/${id}`, payload);
    return data;
  },

  async bulkImport(items) {
    const { data } = await apiClient.post("/products/bulk-import", { items });
    return data;
  },

  async remove(id) {
    const { data } = await apiClient.delete(`/products/${id}`);
    return data;
  },
};
