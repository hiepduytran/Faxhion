import { apiClient } from "./client";

export const categoriesApi = {
  async listPublic() {
    const { data } = await apiClient.get("/categories");
    return data.categories || [];
  },

  async listAllAdmin() {
    const { data } = await apiClient.get("/categories/admin/all");
    return data.categories || [];
  },

  async create(payload) {
    const { data } = await apiClient.post("/categories", payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await apiClient.patch(`/categories/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await apiClient.delete(`/categories/${id}`);
    return data;
  },
};
