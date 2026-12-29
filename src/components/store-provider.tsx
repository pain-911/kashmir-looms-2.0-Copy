"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { firstProductChoice, variantStock } from "@/lib/product-variants";
import type { CartAddition, CartLine, Product } from "@/lib/types";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/client";

type StoreContextValue = {
  cart: CartLine[];
  wishlist: string[];
  ready: boolean;
  lastAdded: CartAddition | null;
  cartDrawerOpen: boolean;
  cartUpdateVersion: number;
  addToCart: (product: Product, size: string, color: string, quantity?: number, options?: { openDrawer?: boolean }) => boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  setQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  toggleWishlist: (productId: string) => void;
  moveToCart: (product: Product) => void;
  clearCart: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_KEY = "kashmir-loom-cart-v1";
const WISHLIST_KEY = "kashmir-loom-wishlist-v1";
type VariantRow = { id: string; product_id: string; size: string; color: string };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [cloudUser, setCloudUser] = useState<string | null>(null);
  const [cloudReady, setCloudReady] = useState(!hasSupabaseConfig);
  const [lastAdded, setLastAdded] = useState<CartAddition | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [cartUpdateVersion, setCartUpdateVersion] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedCart = localStorage.getItem(CART_KEY);
        const savedWishlist = localStorage.getItem(WISHLIST_KEY);
        if (savedCart) setCart(JSON.parse(savedCart) as CartLine[]);
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist) as string[]);
      } catch {
        localStorage.removeItem(CART_KEY);
        localStorage.removeItem(WISHLIST_KEY);
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist, ready]);

  useEffect(() => {
    if (!ready) return;
    if (!hasSupabaseConfig) return;
    const supabase = createClient();
    let active = true;
    async function syncAccount(userId: string) {
      setCloudReady(false);
      const [{ data: savedCart, error: cartError }, { data: savedWishlist, error: wishlistError }] = await Promise.all([
        supabase.from("cart_items").select("variant_id,quantity").eq("user_id", userId),
        supabase.from("wishlists").select("product_id").eq("user_id", userId),
      ]);
      if (!active) return;
      if (cartError || wishlistError) { setCloudUser(null); setCloudReady(true); return; }
      const variantIds = (savedCart ?? []).map((line) => line.variant_id);
      const { data: variants } = variantIds.length
        ? await supabase.from("product_variants").select("id,product_id,size,color").in("id", variantIds)
        : { data: [] as VariantRow[] };
      if (!active) return;
      const variantMap = new Map((variants ?? []).map((variant) => [variant.id, variant]));
      setCart((current) => {
        const merged = new Map(current.map((line) => [`${line.productId}|${line.size}|${line.color}`, line]));
        for (const saved of savedCart ?? []) {
          const variant = variantMap.get(saved.variant_id);
          if (!variant) continue;
          const key = `${variant.product_id}|${variant.size}|${variant.color}`;
          const currentLine = merged.get(key);
          merged.set(key, { productId: variant.product_id, size: variant.size, color: variant.color, quantity: Math.min(10, Math.max(currentLine?.quantity ?? 0, saved.quantity)) });
        }
        return [...merged.values()];
      });
      setWishlist((current) => [...new Set([...current, ...(savedWishlist ?? []).map((item) => item.product_id)])]);
      setCloudUser(userId);
      setCloudReady(true);
    }
    void supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) void syncAccount(data.user.id);
      else if (active) { setCloudUser(null); setCloudReady(true); }
    });
    const { data: authSubscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "SIGNED_IN" && session?.user) void syncAccount(session.user.id);
      if (event === "SIGNED_OUT") { setCloudUser(null); setCloudReady(true); }
    });
    return () => { active = false; authSubscription.subscription.unsubscribe(); };
  }, [ready]);

  useEffect(() => {
    if (!cloudUser || !cloudReady) return;
    const timer = window.setTimeout(() => {
      void (async () => {
        const supabase = createClient();
        const { data: variants } = await supabase.from("product_variants").select("id,product_id,size,color").eq("active", true);
        const variantByChoice = new Map((variants ?? []).map((variant) => [`${variant.product_id}|${variant.size}|${variant.color}`, variant.id]));
        const rows = cart.flatMap((line) => {
          const variantId = variantByChoice.get(`${line.productId}|${line.size}|${line.color}`);
          return variantId ? [{ user_id: cloudUser, variant_id: variantId, quantity: Math.min(10, line.quantity), updated_at: new Date().toISOString() }] : [];
        });
        await supabase.from("cart_items").delete().eq("user_id", cloudUser);
        if (rows.length) await supabase.from("cart_items").upsert(rows, { onConflict: "user_id,variant_id" });
        const productIds = new Set((variants ?? []).map((variant) => variant.product_id));
        const saved = [...new Set(wishlist)].filter((id) => productIds.has(id)).map((product_id) => ({ user_id: cloudUser, product_id }));
        await supabase.from("wishlists").delete().eq("user_id", cloudUser);
        if (saved.length) await supabase.from("wishlists").upsert(saved, { onConflict: "user_id,product_id" });
      })();
    }, 350);
    return () => window.clearTimeout(timer);
  }, [cart, wishlist, cloudReady, cloudUser]);

  const addToCart = useCallback((product: Product, size: string, color: string, quantity = 1, options?: { openDrawer?: boolean }) => {
    const existing = cart.find((line) => line.productId === product.id && line.size === size && line.color === color);
    const currentQuantity = existing?.quantity ?? 0;
    const addedQuantity = Math.floor(quantity);
    if (addedQuantity < 1 || currentQuantity + addedQuantity > Math.min(variantStock(product, size, color), 10)) return false;
    setCart(existing
      ? cart.map((line) => line === existing ? { ...line, quantity: currentQuantity + addedQuantity } : line)
      : [...cart, { productId: product.id, size, color, quantity: addedQuantity }]);
    setLastAdded({ product, size, color, quantity: addedQuantity });
    if (options?.openDrawer !== false) setCartDrawerOpen(true);
    setCartUpdateVersion((version) => version + 1);
    return true;
  }, [cart]);

  const openCartDrawer = useCallback(() => setCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);
  const moveToCart = useCallback((product: Product) => {
    const choice = firstProductChoice(product);
    const added = addToCart(product, choice.size, choice.color);
    if (added) setWishlist((current) => current.filter((id) => id !== product.id));
  }, [addToCart]);

  const value = useMemo<StoreContextValue>(() => ({
    cart, wishlist, ready, lastAdded, cartDrawerOpen, cartUpdateVersion, addToCart, openCartDrawer, closeCartDrawer,
    setQuantity: (productId, size, color, quantity) => setCart((current) => current.map((line) =>
      line.productId === productId && line.size === size && line.color === color ? { ...line, quantity } : line,
    )),
    removeFromCart: (productId, size, color) => setCart((current) => current.filter((line) =>
      !(line.productId === productId && line.size === size && line.color === color),
    )),
    toggleWishlist: (productId) => setWishlist((current) => current.includes(productId)
      ? current.filter((id) => id !== productId) : [...current, productId]),
    moveToCart,
    clearCart: () => setCart([]),
  }), [cart, wishlist, ready, lastAdded, cartDrawerOpen, cartUpdateVersion, addToCart, openCartDrawer, closeCartDrawer, moveToCart]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}
