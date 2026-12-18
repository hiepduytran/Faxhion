import { useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import {
  addToCartThunk,
  removeFromCartThunk,
  toggleWishlistThunk,
  applyCouponThunk,
  toggleSelectCartKey as toggleSelectCartKeyAction,
  toggleSelectAllCart as toggleSelectAllCartAction,
  removeCoupon as removeCouponAction,
  removeFreeship as removeFreeshipAction,
  removePurchasedKeys as removePurchasedKeysAction,
  clearCart as clearCartAction,
  parseCartKey,
  selectCartItems,
  selectSelectedCartKeys,
  selectWishlistIds,
  selectAppliedCoupon,
  selectAppliedFreeship,
  selectTotalCartItems,
} from "@/store/slices/cartSlice";
import { selectUser } from "@/store/slices/authSlice";
import {
  useProductsQuery,
  useCategoriesQuery,
  useActiveFlashSalesQuery,
  useInvalidateCatalog,
} from "@/lib/query/useCatalogQueries";

export function useShop() {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector(selectUser) || {};
  const cartItems = useSelector(selectCartItems);
  const selectedCartKeys = useSelector(selectSelectedCartKeys);
  const wishlistIds = useSelector(selectWishlistIds);
  const appliedCoupon = useSelector(selectAppliedCoupon);
  const appliedFreeship = useSelector(selectAppliedFreeship);
  const totalCartItems = useSelector(selectTotalCartItems);

  const { data: all_product = [] } = useProductsQuery();
  const { data: categories = [] } = useCategoriesQuery();
  const { flashSalePrices } = useActiveFlashSalesQuery();
  const { refreshProducts, refreshCategories } = useInvalidateCatalog();

  const detailedItems = useMemo(() => {
    const items = [];
    for (const [key, rawQty] of Object.entries(cartItems)) {
      const qty = Number(rawQty);
      if (qty > 0) {
        const { productId, size, color } = parseCartKey(key);
        const product = all_product.find((p) => p.id === productId);
        if (product) {
          const variant = (product.variants || []).find(
            (v) => v.size === size && v.color === color
          );
          const basePrice = variant?.price ?? product.new_price;
          const fs = flashSalePrices[productId];
          const isFlashSale = Boolean(
            fs && qty <= (fs.maxPerUser || 2) && fs.soldCount + qty <= fs.stockLimit
          );
          const unitPrice = isFlashSale ? Math.min(basePrice, fs.salePrice) : basePrice;

          items.push({
            key,
            product,
            productId,
            shopId: product.shopId || "OFFICIAL",
            shopName: product.shopName || "Faxhion Official",
            size,
            color,
            quantity: qty,
            unitPrice,
            originalPrice: basePrice,
            isFlashSale,
            selected: selectedCartKeys.includes(key),
          });
        }
      }
    }
    return items;
  }, [cartItems, all_product, flashSalePrices, selectedCartKeys]);

  const selectedItems = useMemo(
    () => detailedItems.filter((item) => item.selected),
    [detailedItems]
  );

  const getCartDetailedItems = useCallback(() => detailedItems, [detailedItems]);
  const getSelectedCartItems = useCallback(() => selectedItems, [selectedItems]);

  const getTotalCartAmount = useCallback(() => {
    const sum = selectedItems.reduce(
      (acc, item) => acc + item.unitPrice * item.quantity,
      0
    );
    return Math.round(sum * 100) / 100;
  }, [selectedItems]);

  const getDiscountAmount = useCallback(() => {
    if (!appliedCoupon) return 0;
    const subtotal = getTotalCartAmount();
    if (subtotal <= 0) return 0;
    return Math.min(appliedCoupon.discountAmount || 0, subtotal);
  }, [appliedCoupon, getTotalCartAmount]);

  const getFinalCartAmount = useCallback(() => {
    const subtotal = getTotalCartAmount();
    const discount = getDiscountAmount();
    return Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  }, [getTotalCartAmount, getDiscountAmount]);

  const getTotalCartItems = useCallback(() => totalCartItems, [totalCartItems]);

  return {
    user,
    all_product,
    categories,
    flashSalePrices,
    cartItems,
    selectedCartKeys,
    wishlistIds,
    appliedCoupon,
    appliedFreeship,
    refreshProducts,
    refreshCategories,
    handleAddToCart: (itemID, options = {}) =>
      dispatch(addToCartThunk({ itemID, ...options })),
    handleRemoveFromCart: (itemKey) => dispatch(removeFromCartThunk(itemKey)),
    toggleSelectCartKey: (key) => dispatch(toggleSelectCartKeyAction(key)),
    toggleSelectAllCart: () => dispatch(toggleSelectAllCartAction()),
    toggleWishlist: (productId) => dispatch(toggleWishlistThunk(productId)).unwrap(),
    applyCoupon: (code) =>
      dispatch(
        applyCouponThunk({ code, subtotal: getTotalCartAmount() })
      ).unwrap(),
    removeCoupon: () => dispatch(removeCouponAction()),
    removeFreeship: () => dispatch(removeFreeshipAction()),
    removePurchasedKeysFromCart: (keys) => dispatch(removePurchasedKeysAction(keys)),
    clearCartState: () => dispatch(clearCartAction()),
    getCartDetailedItems,
    getSelectedCartItems,
    getTotalCartAmount,
    getDiscountAmount,
    getFinalCartAmount,
    getTotalCartItems,
  };
}
