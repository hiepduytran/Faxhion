import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const queryKeys = {
  products: (params?: Record<string, any>) => (params ? ["products", params] : ["products"]),
  categories: ["categories"],
  activeFlashSales: ["flash-sales", "active"],
  myOrders: ["orders", "my"],
  adminAnalytics: ["analytics", "admin"],
};
