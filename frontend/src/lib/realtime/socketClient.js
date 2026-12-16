import { io } from "socket.io-client";
import { getAccessToken } from "@/lib/api/client";

const SOCKET_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1"
).replace(/\/api\/v1\/?$/, "");

let socketInstance = null;

export function connectSocket() {
  if (socketInstance) return socketInstance;
  socketInstance = io(SOCKET_URL, {
    auth: { token: getAccessToken() },
    transports: ["websocket", "polling"],
  });
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}

export function getSocket() {
  return socketInstance;
}
