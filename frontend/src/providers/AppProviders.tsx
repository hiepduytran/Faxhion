import { useEffect } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider, theme as antdTheme } from "antd";
import toast from "react-hot-toast";
import { store, type AppDispatch } from "@/store";
import { queryClient } from "@/lib/query/queryClient";
import {
  fetchCurrentUser,
  selectIsAuthenticated,
  selectAuthLoading,
} from "@/store/slices/authSlice";
import { syncCartAndWishlist } from "@/store/slices/cartSlice";
import {
  fetchNotificationsThunk,
  pushRealtimeNotification,
  resetNotifications,
} from "@/store/slices/notificationSlice";
import { selectTheme } from "@/store/slices/uiSlice";
import { connectSocket, disconnectSocket } from "@/lib/realtime/socketClient";

function AppBootstrap({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch<AppDispatch>();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authLoading = useSelector(selectAuthLoading);
  const currentTheme = useSelector(selectTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!isAuthenticated) {
      disconnectSocket();
      dispatch(resetNotifications());
      return undefined;
    }

    dispatch(syncCartAndWishlist());
    dispatch(fetchNotificationsThunk());

    const socket = connectSocket();
    const handleNotification = (item) => {
      dispatch(pushRealtimeNotification(item));
      toast(`${item.title}: ${item.message}`, { icon: "🔔" });
    };

    socket.on("notification:new", handleNotification);
    return () => {
      socket.off("notification:new", handleNotification);
    };
  }, [authLoading, isAuthenticated, dispatch]);

  return (
    <ConfigProvider
      theme={{
        algorithm:
          currentTheme === "dark"
            ? antdTheme.darkAlgorithm
            : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: "#F57224",
          colorInfo: "#0F146D",
          colorLink: "#0F146D",
          borderRadius: 6,
          fontFamily:
            "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
        components: {
          Button: {
            fontWeight: 600,
          },
          Layout: {
            siderBg: currentTheme === "dark" ? "#111827" : "#0F146D",
            headerBg: currentTheme === "dark" ? "#111827" : "#FFFFFF",
          },
          Menu: {
            darkItemBg: "transparent",
            darkItemSelectedBg: "#F57224",
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}

export function AppProviders({ children }) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppBootstrap>{children}</AppBootstrap>
      </QueryClientProvider>
    </Provider>
  );
}
