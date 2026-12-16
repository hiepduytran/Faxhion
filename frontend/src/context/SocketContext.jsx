import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";
import { getAccessToken } from "@/lib/api/client";
import { notificationsApi } from "@/lib/api/notifications.api";

const SOCKET_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1"
).replace(/\/api\/v1\/?$/, "");

export const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const data = await notificationsApi.listMine();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshNotifications();

    if (!isAuthenticated) {
      setSocket(null);
      return undefined;
    }

    const instance = io(SOCKET_URL, {
      auth: { token: getAccessToken() },
      transports: ["websocket", "polling"],
    });

    instance.on("notification:new", (item) => {
      setNotifications((prev) => [item, ...prev].slice(0, 30));
      setUnreadCount((prev) => prev + 1);
      toast(`${item.title}: ${item.message}`, { icon: "🔔" });
    });

    setSocket(instance);

    return () => {
      instance.disconnect();
    };
  }, [isAuthenticated, refreshNotifications]);

  const markAllRead = async () => {
    await notificationsApi.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        unreadCount,
        refreshNotifications,
        markAllRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error("useSocket must be used within SocketProvider");
  return ctx;
}
