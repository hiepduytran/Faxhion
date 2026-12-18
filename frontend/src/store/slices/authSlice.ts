import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authApi } from "@/lib/api/auth.api";
import { getAccessToken, setAccessToken } from "@/lib/api/client";
import { ROLES } from "@/constants/enums";

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    if (!getAccessToken()) {
      return null;
    }
    try {
      const profile = await authApi.me();
      return profile;
    } catch (err) {
      setAccessToken(null);
      return rejectWithValue(err.message);
    }
  }
);

export const loginThunk = createAsyncThunk(
  "auth/login",
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await authApi.login(credentials);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const signupThunk = createAsyncThunk(
  "auth/signup",
  async (payload: { username: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await authApi.signup(payload);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const logoutThunk = createAsyncThunk("auth/logout", async () => {
  await authApi.logout();
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    authLoading: true,
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.authLoading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.authLoading = false;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.user = null;
        state.authLoading = false;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.user = action.payload?.user || null;
        state.authLoading = false;
      })
      .addCase(signupThunk.fulfilled, (state, action) => {
        state.user = action.payload?.user || null;
        state.authLoading = false;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.authLoading = false;
      });
  },
});

export const { setUser } = authSlice.actions;

export const selectUser = (state) => state.auth.user;
export const selectAuthLoading = (state) => state.auth.authLoading;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user);
export const selectIsAdmin = (state) => state.auth.user?.role === ROLES.ADMIN;

export default authSlice.reducer;
