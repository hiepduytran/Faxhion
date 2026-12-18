import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import {
  fetchCurrentUser,
  loginThunk,
  signupThunk,
  logoutThunk,
  selectUser,
  selectAuthLoading,
  selectIsAuthenticated,
  selectIsAdmin,
} from "@/store/slices/authSlice";

export function useAuth() {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector(selectUser);
  const authLoading = useSelector(selectAuthLoading);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);

  return {
    user,
    authLoading,
    isAuthenticated,
    isAdmin,
    login: (credentials) => dispatch(loginThunk(credentials)).unwrap(),
    signup: (payload) => dispatch(signupThunk(payload)).unwrap(),
    logout: () => dispatch(logoutThunk()).unwrap(),
    refreshUser: () => dispatch(fetchCurrentUser()).unwrap(),
  };
}
