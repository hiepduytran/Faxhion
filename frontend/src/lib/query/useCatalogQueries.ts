import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/lib/api/products.api";
import { categoriesApi } from "@/lib/api/categories.api";
import { flashSalesApi } from "@/lib/api/flash-sales.api";
import { queryKeys } from "./queryClient";

export function useProductsQuery() {
  return useQuery({
    queryKey: queryKeys.products(),
    queryFn: () => productsApi.list(),
    initialData: [],
  });
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: () => categoriesApi.listPublic(),
    initialData: [],
  });
}

export function useActiveFlashSalesQuery() {
  const query = useQuery({
    queryKey: queryKeys.activeFlashSales,
    queryFn: () => flashSalesApi.listActive(),
    initialData: [],
  });

  const flashSalePrices = useMemo(() => {
    const map = {};
    for (const sale of query.data || []) {
      for (const item of sale.items || []) {
        if (item.soldCount < item.stockLimit) {
          map[item.productId] = item;
        }
      }
    }
    return map;
  }, [query.data]);

  return { ...query, flashSalePrices };
}

export function useInvalidateCatalog() {
  const qc = useQueryClient();
  return {
    refreshProducts: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.products() }),
        qc.invalidateQueries({ queryKey: queryKeys.activeFlashSales }),
      ]),
    refreshCategories: () =>
      qc.invalidateQueries({ queryKey: queryKeys.categories }),
  };
}
