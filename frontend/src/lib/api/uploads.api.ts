import { apiClient } from "./client";

export const uploadsApi = {
  async uploadProductImage(file) {
    const formData = new FormData();
    formData.append("product", file);
    const { data } = await apiClient.post("/uploads/product", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  async uploadAvatar(file) {
    const formData = new FormData();
    formData.append("avatar", file);
    const { data } = await apiClient.post("/uploads/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  async uploadReviewImage(file) {
    const formData = new FormData();
    formData.append("image", file);
    const { data } = await apiClient.post("/uploads/review", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
};
