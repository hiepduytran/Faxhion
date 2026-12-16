import { apiClient } from "./client";

export const chatApi = {
  async listRooms() {
    const { data } = await apiClient.get("/chat/rooms");
    return data.rooms || [];
  },

  async listMessages(roomId) {
    const { data } = await apiClient.get(
      `/chat/rooms/${encodeURIComponent(roomId)}/messages`
    );
    return data.messages || [];
  },

  async sendMessage(roomId, payload) {
    const { data } = await apiClient.post(
      `/chat/rooms/${encodeURIComponent(roomId)}/messages`,
      payload
    );
    return data.message;
  },
};
