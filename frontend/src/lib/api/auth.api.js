import { apiClient, setAccessToken } from "./client";

export const authApi = {
  async login(credentials) {
    const { data } = await apiClient.post("/auth/login", credentials);
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    }
    return data;
  },

  async signup(payload) {
    const { data } = await apiClient.post("/auth/signup", payload);
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    }
    return data;
  },

  async me() {
    const { data } = await apiClient.get("/auth/me");
    return data.user;
  },

  async logout() {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      setAccessToken(null);
    }
  },

  async forgotPassword(email) {
    const { data } = await apiClient.post("/auth/forgot-password", { email });
    return data;
  },

  async resetPassword(payload) {
    const { data } = await apiClient.post("/auth/reset-password", payload);
    return data;
  },
};
