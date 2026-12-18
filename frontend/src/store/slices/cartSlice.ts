import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { cartApi } from "@/lib/api/cart.api";
import { usersApi } from "@/lib/api/users.api";
import { couponsApi } from "@/lib/api/coupons.api";
import { logoutThunk } from "./authSlice";

export function parseCartKey(key) {
  const parts = String(key).split("::");
  return {
    productId: Number(parts[0]),
    size: parts[1] || "M",
    color: parts[2] || "Default",
  };
}

const GUEST_CART_KEY = "faxhion_guest_cart";

function loadGuestCart() {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveGuestCart(items) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items || {}));
  } catch {
    // ignore storage quota errors
  }
}

export const syncCartAndWishlist = createAsyncThunk(
  "cart/syncCartAndWishlist",
  async () => {
    const guestItems = loadGuestCart();
    const hasGuestItems = Object.values(guestItems).some((q) => Number(q) > 0);
    const [cart, wl] = await Promise.all([
      hasGuestItems ? cartApi.merge(guestItems) : cartApi.getCart(),
      usersApi.getWishlist(),
    ]);
    if (hasGuestItems) {
      saveGuestCart({});
    }
    return {
      items: cart || {},
      wishlistIds: wl.wishlistIds || [],
    };
  }
);

export const addToCartThunk = createAsyncThunk(
  "cart/addToCart",
  async (
    { itemID, size = "M", color = "Default" }: { itemID: number; size?: string; color?: string },
    { getState }
  ) => {
    const key = `${itemID}::${size}::${color}`;
    const isAuthenticated = Boolean((getState() as any).auth.user);
    if (isAuthenticated) {
      const updated = await cartApi.addItem({
        itemKey: key,
        itemId: itemID,
        size,
        color,
        quantity: 1,
      });
      return { key, items: updated, synced: true };
    }
    return { key, synced: false };
  }
);

export const removeFromCartThunk = createAsyncThunk(
  "cart/removeFromCart",
  async (itemKey: string | number, { getState }) => {
    const key = String(itemKey);
    const isAuthenticated = Boolean((getState() as any).auth.user);
    if (isAuthenticated) {
      const updated = await cartApi.removeItem(key);
      return { key, items: updated, synced: true };
    }
    return { key, synced: false };
  }
);

export const toggleWishlistThunk = createAsyncThunk(
  "cart/toggleWishlist",
  async (productId: number, { rejectWithValue }) => {
    try {
      const res = await usersApi.toggleWishlist(productId);
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const applyCouponThunk = createAsyncThunk(
  "cart/applyCoupon",
  async ({ code, subtotal }: { code: string; subtotal: number }, { rejectWithValue }) => {
    try {
      const res = await couponsApi.validate(code, subtotal);
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const initialGuestCart = loadGuestCart();

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: initialGuestCart,
    selectedKeys: Object.keys(initialGuestCart).filter(
      (k) => Number(initialGuestCart[k]) > 0
    ),
    wishlistIds: [],
    appliedCoupon: null,
    appliedFreeship: null,
  },
  reducers: {
    toggleSelectCartKey(state, action) {
      const key = action.payload;
      if (state.selectedKeys.includes(key)) {
        state.selectedKeys = state.selectedKeys.filter((k) => k !== key);
      } else {
        state.selectedKeys.push(key);
      }
    },
    toggleSelectAllCart(state) {
      const allKeys = Object.keys(state.items).filter(
        (k) => Number(state.items[k]) > 0
      );
      if (state.selectedKeys.length === allKeys.length) {
        state.selectedKeys = [];
      } else {
        state.selectedKeys = allKeys;
      }
    },
    removeCoupon(state) {
      state.appliedCoupon = null;
    },
    removeFreeship(state) {
      state.appliedFreeship = null;
    },
    removePurchasedKeys(state, action) {
      const purchasedSet = new Set(action.payload || []);
      const next = {};
      for (const [k, v] of Object.entries(state.items)) {
        if (!purchasedSet.has(k) && Number(v) > 0) {
          next[k] = v;
        }
      }
      state.items = next;
      state.selectedKeys = state.selectedKeys.filter((k) => !purchasedSet.has(k));
      state.appliedCoupon = null;
      state.appliedFreeship = null;
    },
    clearCart(state) {
      state.items = {};
      state.selectedKeys = [];
      state.appliedCoupon = null;
      state.appliedFreeship = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(syncCartAndWishlist.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.selectedKeys = Object.keys(action.payload.items).filter(
          (k) => Number(action.payload.items[k]) > 0
        );
        state.wishlistIds = action.payload.wishlistIds;
      })
      .addCase(addToCartThunk.pending, (state, action) => {
        const { itemID, size = "M", color = "Default" } = action.meta.arg;
        const key = `${itemID}::${size}::${color}`;
        state.items[key] = (state.items[key] || 0) + 1;
        if (!state.selectedKeys.includes(key)) {
          state.selectedKeys.push(key);
        }
      })
      .addCase(addToCartThunk.fulfilled, (state, action) => {
        if (action.payload.synced && action.payload.items) {
          state.items = action.payload.items;
        } else {
          saveGuestCart(state.items);
        }
      })
      .addCase(removeFromCartThunk.pending, (state, action) => {
        const key = String(action.meta.arg);
        const current = state.items[key] || 0;
        if (current <= 1) {
          delete state.items[key];
          state.selectedKeys = state.selectedKeys.filter((k) => k !== key);
        } else {
          state.items[key] = current - 1;
        }
      })
      .addCase(removeFromCartThunk.fulfilled, (state, action) => {
        if (action.payload.synced && action.payload.items) {
          state.items = action.payload.items;
          state.selectedKeys = state.selectedKeys.filter(
            (k) => Number(action.payload.items[k]) > 0
          );
        } else {
          saveGuestCart(state.items);
        }
      })
      .addCase(toggleWishlistThunk.fulfilled, (state, action) => {
        state.wishlistIds = action.payload?.wishlistIds || [];
      })
      .addCase(applyCouponThunk.fulfilled, (state, action) => {
        const res = action.payload;
        if (res.coupon?.scope === "FREESHIP") {
          state.appliedFreeship = { code: res.coupon.code, coupon: res.coupon };
        } else {
          state.appliedCoupon = {
            code: res.coupon.code,
            discountAmount: res.discountAmount,
            coupon: res.coupon,
          };
        }
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.items = {};
        state.selectedKeys = [];
        state.wishlistIds = [];
        state.appliedCoupon = null;
        state.appliedFreeship = null;
      });
  },
});

export const {
  toggleSelectCartKey,
  toggleSelectAllCart,
  removeCoupon,
  removeFreeship,
  removePurchasedKeys,
  clearCart,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectSelectedCartKeys = (state) => state.cart.selectedKeys;
export const selectWishlistIds = (state) => state.cart.wishlistIds;
export const selectAppliedCoupon = (state) => state.cart.appliedCoupon;
export const selectAppliedFreeship = (state) => state.cart.appliedFreeship;
export const selectTotalCartItems = (state: any): number =>
  Object.values(state.cart.items as Record<string, number>).reduce(
    (sum: number, qty: number) => sum + (Number(qty) > 0 ? Number(qty) : 0),
    0
  );

export default cartSlice.reducer;
