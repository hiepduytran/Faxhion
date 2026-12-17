import { useDispatch, useSelector } from "react-redux";
import {
  selectLang,
  selectCurrency,
  selectTheme,
  selectExchangeRateVnd,
  setLang,
  setCurrency,
  toggleTheme,
} from "@/store/slices/uiSlice";
import { dictionaries } from "@/lib/i18n/dictionaries";

export function useI18n() {
  const dispatch = useDispatch();
  const lang = useSelector(selectLang);
  const currency = useSelector(selectCurrency);
  const theme = useSelector(selectTheme);
  const rate = useSelector(selectExchangeRateVnd);

  const dict = dictionaries[lang] || dictionaries.en;
  const t = (key) => dict[key] || key;

  const formatPrice = (amountUsd) => {
    const num = Number(amountUsd) || 0;
    if (currency === "VND") {
      return `${Math.round(num * rate).toLocaleString("vi-VN")}₫`;
    }
    return `$${Math.round(num * 100) / 100}`;
  };

  return {
    lang,
    currency,
    theme,
    t,
    formatPrice,
    toggleLang: () => dispatch(setLang(lang === "vi" ? "en" : "vi")),
    toggleCurrency: () => dispatch(setCurrency(currency === "USD" ? "VND" : "USD")),
    toggleTheme: () => dispatch(toggleTheme()),
  };
}
