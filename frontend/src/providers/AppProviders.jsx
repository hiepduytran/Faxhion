import { useEffect } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { store } from "@/store";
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
import { connectSocket, disconnectSocket } from "@/lib/realtime/socketClient";

function AppBootstrap({ children }) {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authLoading = useSelector(selectAuthLoading);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("faxhion_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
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

  return children;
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
