import { useDispatch, useSelector } from "react-redux";
import {
  fetchNotificationsThunk,
  markAllReadThunk,
  selectNotifications,
  selectUnreadCount,
} from "@/store/slices/notificationSlice";
import { getSocket } from "@/lib/realtime/socketClient";

export function useNotifications() {
  const dispatch = useDispatch();
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);

  return {
    socket: getSocket(),
    notifications,
    unreadCount,
    refreshNotifications: () => dispatch(fetchNotificationsThunk()),
    markAllRead: () => dispatch(markAllReadThunk()),
  };
}
