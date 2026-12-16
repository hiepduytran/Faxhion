import { createContext, useState, useEffect, useCallback } from "react";
import Loading from "@/components/common/Loading/Loading";
import { productsApi } from "@/lib/api/products.api";
import { categoriesApi } from "@/lib/api/categories.api";
import { couponsApi } from "@/lib/api/coupons.api";
import { flashSalesApi } from "@/lib/api/flash-sales.api";
import { cartApi } from "@/lib/api/cart.api";
import { usersApi } from "@/lib/api/users.api";
import { useAuth } from "./AuthContext";

export const ShopContext = createContext(null);

export function parseCartKey(key) {
  const parts = String(key).split("::");
  return {
    productId: Number(parts[0]),
    size: parts[1] || "M",
    color: parts[2] || "Default",
  };
}

export function ShopContextProvider({ children }) {
  const { user, isAuthenticated, authLoading } = useAuth();
  const [all_product, setAllProduct] = useState([]);
  const [categories, setCategories] = useState([]);
  const [flashSalePrices, setFlashSalePrices] = useState({});
  const [cartItems, setCartItems] = useState({});
  const [selectedCartKeys, setSelectedCartKeys] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [appliedFreeship, setAppliedFreeship] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshProducts = useCallback(async () => {
    try {
      const [products, sales] = await Promise.all([
        productsApi.list(),
        flashSalesApi.listActive().catch(() => []),
      ]);
      setAllProduct(products || []);

      const fsMap = {};
      for (const sale of sales || []) {
        for (const item of sale.items || []) {
          if (item.soldCount < item.stockLimit) {
            fsMap[item.productId] = item;
          }
        }
      }
      setFlashSalePrices(fsMap);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshCategories = useCallback(async () => {
    try {
      const list = await categoriesApi.listPublic();
      setCategories(list || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems({});
      setSelectedCartKeys([]);
      setWishlistIds([]);
      setAppliedCoupon(null);
      setAppliedFreeship(null);
      return;
    }
    try {
      const [cart, wl] = await Promise.all([
        cartApi.getCart(),
        usersApi.getWishlist(),
      ]);
      const normalized = cart || {};
      setCartItems(normalized);
      setSelectedCartKeys(
        Object.keys(normalized).filter((k) => Number(normalized[k]) > 0)
      );
      setWishlistIds(wl.wishlistIds || []);
    } catch (error) {
      console.error("Error fetching cart/wishlist:", error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshProducts();
    refreshCategories();
  }, [refreshProducts, refreshCategories]);

  useEffect(() => {
    if (!authLoading) {
      refreshCart();
    }
  }, [authLoading, refreshCart]);

  const handleAddToCart = async (itemID, options = {}) => {
    const size = options.size || "M";
    const color = options.color || "Default";
    const key = `${itemID}::${size}::${color}`;

    setCartItems((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
    setSelectedCartKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));

    if (isAuthenticated) {
      try {
        const updated = await cartApi.addItem({
          itemKey: key,
          itemId: itemID,
          size,
          color,
          quantity: 1,
        });
        setCartItems(updated);
      } catch (error) {
        console.error("Error adding to cart:", error);
      }
    }
  };

  const handleRemoveFromCart = async (itemKey) => {
    const key = String(itemKey);
    setCartItems((prev) => {
      const current = prev[key] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: current - 1 };
    });

    if (isAuthenticated) {
      try {
        const updated = await cartApi.removeItem(key);
        setCartItems(updated);
        setSelectedCartKeys((prev) =>
          prev.filter((k) => Number(updated[k]) > 0)
        );
      } catch (error) {
        console.error("Error removing from cart:", error);
      }
    }
  };

  const toggleSelectCartKey = (key) => {
    setSelectedCartKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleSelectAllCart = () => {
    const allKeys = Object.keys(cartItems).filter((k) => Number(cartItems[k]) > 0);
    if (selectedCartKeys.length === allKeys.length) {
      setSelectedCartKeys([]);
    } else {
      setSelectedCartKeys(allKeys);
    }
  };

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) return null;
    const res = await usersApi.toggleWishlist(productId);
    setWishlistIds(res.wishlistIds || []);
    return res;
  };

  const removePurchasedKeysFromCart = (keys) => {
    const purchasedSet = new Set(keys || []);
    setCartItems((prev) => {
      const next = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!purchasedSet.has(k) && Number(v) > 0) {
          next[k] = v;
        }
      }
      return next;
    });
    setSelectedCartKeys((prev) => prev.filter((k) => !purchasedSet.has(k)));
    setAppliedCoupon(null);
    setAppliedFreeship(null);
  };

  const clearCartState = () => {
    setCartItems({});
    setSelectedCartKeys([]);
    setAppliedCoupon(null);
    setAppliedFreeship(null);
  };

  const getCartDetailedItems = () => {
    const items = [];
    for (const [key, qty] of Object.entries(cartItems)) {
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
  };

  const getSelectedCartItems = () => {
    return getCartDetailedItems().filter((item) => item.selected);
  };

  const getTotalCartAmount = () => {
    const totalAmount = getSelectedCartItems().reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    return Math.round(totalAmount * 100) / 100;
  };

  const getDiscountAmount = () => {
    if (!appliedCoupon) return 0;
    const subtotal = getTotalCartAmount();
    if (subtotal <= 0) return 0;
    return Math.min(appliedCoupon.discountAmount || 0, subtotal);
  };

  const getFinalCartAmount = () => {
    const subtotal = getTotalCartAmount();
    const discount = getDiscountAmount();
    return Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  };

  const applyCoupon = async (code) => {
    const subtotal = getTotalCartAmount();
    const res = await couponsApi.validate(code, subtotal);
    if (res.coupon.scope === "FREESHIP") {
      setAppliedFreeship({
        code: res.coupon.code,
        coupon: res.coupon,
      });
    } else {
      setAppliedCoupon({
        code: res.coupon.code,
        discountAmount: res.discountAmount,
        coupon: res.coupon,
      });
    }
    return res;
  };

  const removeCoupon = () => setAppliedCoupon(null);
  const removeFreeship = () => setAppliedFreeship(null);

  const getTotalCartItems = () => {
    let totalItems = 0;
    for (const qty of Object.values(cartItems)) {
      if (qty > 0) totalItems += qty;
    }
    return totalItems;
  };

  const contextValue = {
    user: user || {},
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
    refreshCart,
    clearCartState,
    removePurchasedKeysFromCart,
    handleAddToCart,
    handleRemoveFromCart,
    toggleSelectCartKey,
    toggleSelectAllCart,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    removeFreeship,
    getCartDetailedItems,
    getSelectedCartItems,
    getTotalCartAmount,
    getDiscountAmount,
    getFinalCartAmount,
    getTotalCartItems,
  };

  if (loading || authLoading) {
    return <Loading />;
  }

  return (
    <ShopContext.Provider value={contextValue}>
      {children}
    </ShopContext.Provider>
  );
}

export default ShopContextProvider;
