import { createSlice } from "@reduxjs/toolkit";

function loadPref(key, fallback) {
  if (typeof window === "undefined") return fallback;
  return window.localStorage.getItem(key) || fallback;
}

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    lang: loadPref("faxhion_lang", "en"),
    currency: loadPref("faxhion_currency", "USD"),
    theme: loadPref("faxhion_theme", "light"),
    exchangeRateVnd: 25000,
  },
  reducers: {
    setLang(state, action) {
      state.lang = action.payload;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("faxhion_lang", action.payload);
      }
    },
    setCurrency(state, action) {
      state.currency = action.payload;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("faxhion_currency", action.payload);
      }
    },
    toggleTheme(state) {
      state.theme = state.theme === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        window.localStorage.setItem("faxhion_theme", state.theme);
        document.documentElement.setAttribute("data-theme", state.theme);
      }
    },
    setExchangeRateVnd(state, action) {
      if (action.payload > 0) state.exchangeRateVnd = action.payload;
    },
  },
});

export const { setLang, setCurrency, toggleTheme, setExchangeRateVnd } =
  uiSlice.actions;

export const selectLang = (state) => state.ui.lang;
export const selectCurrency = (state) => state.ui.currency;
export const selectTheme = (state) => state.ui.theme;
export const selectExchangeRateVnd = (state) => state.ui.exchangeRateVnd;

export default uiSlice.reducer;
