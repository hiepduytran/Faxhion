import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { notificationsApi } from "@/lib/api/notifications.api";
import { logoutThunk } from "./authSlice";

export const fetchNotificationsThunk = createAsyncThunk(
  "notification/fetchMine",
  async () => {
    const data = await notificationsApi.listMine();
    return {
      items: data.notifications || [],
      unreadCount: data.unreadCount || 0,
    };
  }
);

export const markAllReadThunk = createAsyncThunk(
  "notification/markAllRead",
  async () => {
    await notificationsApi.markAllRead();
  }
);

const notificationSlice = createSlice({
  name: "notification",
  initialState: {
    items: [],
    unreadCount: 0,
  },
  reducers: {
    pushRealtimeNotification(state, action) {
      state.items = [action.payload, ...state.items].slice(0, 30);
      state.unreadCount += 1;
    },
    resetNotifications(state) {
      state.items = [];
      state.unreadCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotificationsThunk.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(markAllReadThunk.fulfilled, (state) => {
        state.items = state.items.map((n) => ({ ...n, isRead: true }));
        state.unreadCount = 0;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.items = [];
        state.unreadCount = 0;
      });
  },
});

export const { pushRealtimeNotification, resetNotifications } =
  notificationSlice.actions;

export const selectNotifications = (state) => state.notification.items;
export const selectUnreadCount = (state) => state.notification.unreadCount;

export default notificationSlice.reducer;
