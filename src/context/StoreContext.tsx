"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { CartItem, Product, PurchaseFormula } from "@/types/ecommerce";
import type { AppLocale } from "@/i18n/routing";
import { localizeProduct } from "@/lib/i18n/localize";
import { useCustomerAuth } from "@/context/CustomerAuthContext";

interface StoreContextValue {
  cart: CartItem[];
  favorites: string[];
  isCartOpen: boolean;
  isFavoritesOpen: boolean;
  searchQuery: string;
  activeCategoryFilter: string | null;
  activeBrandFilter: string | null;
  toastMessage: string | null;
  setIsCartOpen: (open: boolean) => void;
  setIsFavoritesOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setActiveCategoryFilter: (slug: string | null) => void;
  setActiveBrandFilter: (slug: string | null) => void;
  addToCart: (
    product: Product,
    quantity?: number,
    formula?: PurchaseFormula,
    selectedColor?: string
  ) => void;
  removeFromCart: (
    productId: string,
    formula?: PurchaseFormula,
    selectedColor?: string
  ) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    formula?: PurchaseFormula,
    selectedColor?: string
  ) => void;
  updateFormula: (
    productId: string,
    oldFormula: PurchaseFormula,
    newFormula: PurchaseFormula,
    selectedColor?: string
  ) => void;
  clearFormula: (formula: PurchaseFormula) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string, productName?: string) => void;
  isFavorite: (productId: string) => boolean;
  cartCount: number;
  cartTotalDA: number;
  favoritesCount: number;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "em_monde_cart_v1";
const FAVORITES_STORAGE_KEY = "em_monde_favorites_v1";

function matchesCartItem(
  item: CartItem,
  productId: string,
  formula?: PurchaseFormula,
  selectedColor?: string
): boolean {
  if (item.product.id !== productId) return false;
  if (formula !== undefined && item.formula !== formula) return false;
  if (selectedColor !== undefined && (item.selectedColor ?? "") !== selectedColor) {
    return false;
  }
  return true;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const tToast = useTranslations("Toast");
  const locale = useLocale() as AppLocale;
  const { session } = useCustomerAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const remoteLoadedForUserRef = useRef<string | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string | null>(null);
  const [activeBrandFilter, setActiveBrandFilter] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      const savedFavs = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        setCart(
          parsed.map((item) => ({
            ...item,
            formula: item.formula ?? 1,
          }))
        );
      }
      if (savedFavs) setFavorites(JSON.parse(savedFavs));
    } catch {
      // Ignore storage read errors in restricted modes
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage write errors
    }
  }, [favorites, hydrated]);

  // Synchronise le panier et les favoris depuis Supabase à la connexion du client
  useEffect(() => {
    if (!hydrated) return;
    const token = session?.access_token;
    const userId = session?.user?.id;
    if (!token || !userId) {
      remoteLoadedForUserRef.current = null;
      return;
    }
    if (remoteLoadedForUserRef.current === userId) return;

    let active = true;
    const headers = { Authorization: `Bearer ${token}` };
    void (async () => {
      try {
        const [cartRes, favRes] = await Promise.all([
          fetch("/api/account/cart", { headers, cache: "no-store" }),
          fetch("/api/account/favorites", { headers, cache: "no-store" }),
        ]);
        if (!active) return;

        if (cartRes.ok) {
          const data = (await cartRes.json()) as { ok?: boolean; items?: CartItem[] };
          if (data.ok && Array.isArray(data.items) && data.items.length > 0) {
            setCart((prev) => {
              const merged = [...data.items!];
              for (const localItem of prev) {
                if (
                  !merged.some((r) =>
                    matchesCartItem(
                      r,
                      localItem.product.id,
                      localItem.formula,
                      localItem.selectedColor ?? ""
                    )
                  )
                ) {
                  merged.push(localItem);
                }
              }
              return merged;
            });
          }
        }

        if (favRes.ok) {
          const data = (await favRes.json()) as { ok?: boolean; favorites?: string[] };
          if (data.ok && Array.isArray(data.favorites) && data.favorites.length > 0) {
            setFavorites((prev) => Array.from(new Set([...data.favorites!, ...prev])));
          }
        }
      } catch {
        // Ignore network errors silently
      } finally {
        if (active) remoteLoadedForUserRef.current = userId;
      }
    })();

    return () => {
      active = false;
    };
  }, [hydrated, session?.access_token, session?.user?.id]);

  // Persiste le panier dans Supabase pour les clients connectés (debounce 500ms)
  useEffect(() => {
    const token = session?.access_token;
    const userId = session?.user?.id;
    if (!hydrated || !token || !userId || remoteLoadedForUserRef.current !== userId) {
      return;
    }
    const timer = setTimeout(() => {
      void fetch("/api/account/cart", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: cart }),
      }).catch(() => undefined);
    }, 500);
    return () => clearTimeout(timer);
  }, [cart, hydrated, session?.access_token, session?.user?.id]);

  // Persiste les favoris dans Supabase pour les clients connectés (debounce 500ms)
  useEffect(() => {
    const token = session?.access_token;
    const userId = session?.user?.id;
    if (!hydrated || !token || !userId || remoteLoadedForUserRef.current !== userId) {
      return;
    }
    const timer = setTimeout(() => {
      void fetch("/api/account/favorites", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ favorites }),
      }).catch(() => undefined);
    }, 500);
    return () => clearTimeout(timer);
  }, [favorites, hydrated, session?.access_token, session?.user?.id]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      formula: PurchaseFormula = 1,
      selectedColor?: string
    ) => {
      const normalizedColor = selectedColor ?? "";
      setCart((prev) => {
        const existing = prev.find((item) =>
          matchesCartItem(item, product.id, formula, normalizedColor)
        );
        if (existing) {
          return prev.map((item) =>
            matchesCartItem(item, product.id, formula, normalizedColor)
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [
          ...prev,
          {
            product,
            quantity,
            formula,
            ...(selectedColor ? { selectedColor } : {}),
          },
        ];
      });
      const locProduct = localizeProduct(product, locale);
      const displayName = selectedColor
        ? `${locProduct.name} (${selectedColor})`
        : locProduct.name;
      setToastMessage(tToast("addedToCart", { name: displayName }));
    },
    [locale, tToast]
  );

  const removeFromCart = useCallback(
    (productId: string, formula?: PurchaseFormula, selectedColor?: string) => {
      setCart((prev) =>
        prev.filter((item) => !matchesCartItem(item, productId, formula, selectedColor))
      );
      setToastMessage(tToast("removedFromCart"));
    },
    [tToast]
  );

  const updateQuantity = useCallback(
    (
      productId: string,
      quantity: number,
      formula?: PurchaseFormula,
      selectedColor?: string
    ) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter((item) => !matchesCartItem(item, productId, formula, selectedColor))
        );
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          matchesCartItem(item, productId, formula, selectedColor)
            ? { ...item, quantity }
            : item
        )
      );
    },
    []
  );

  const updateFormula = useCallback(
    (
      productId: string,
      oldFormula: PurchaseFormula,
      newFormula: PurchaseFormula,
      selectedColor?: string
    ) => {
      if (oldFormula === newFormula) return;
      setCart((prev) => {
        const movingItem = prev.find((item) =>
          matchesCartItem(item, productId, oldFormula, selectedColor)
        );
        if (!movingItem) return prev;

        const targetColor = movingItem.selectedColor ?? "";
        const targetExisting = prev.find((item) =>
          matchesCartItem(item, productId, newFormula, targetColor)
        );

        const withoutOld = prev.filter(
          (item) => !matchesCartItem(item, productId, oldFormula, targetColor)
        );

        if (targetExisting) {
          return withoutOld.map((item) =>
            matchesCartItem(item, productId, newFormula, targetColor)
              ? { ...item, quantity: item.quantity + movingItem.quantity }
              : item
          );
        }

        return [...withoutOld, { ...movingItem, formula: newFormula }];
      });
    },
    []
  );

  const clearFormula = useCallback((formula: PurchaseFormula) => {
    setCart((prev) => prev.filter((item) => item.formula !== formula));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleFavorite = useCallback((productId: string, productName?: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      if (productName) {
        setToastMessage(
          exists
            ? tToast("removedFromFavorites", { name: productName })
            : tToast("addedToFavorites", { name: productName })
        );
      }
      return next;
    });
  }, [tToast]);

  const isFavorite = useCallback(
    (productId: string) => favorites.includes(productId),
    [favorites]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotalDA = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.priceDA * item.quantity, 0),
    [cart]
  );

  const favoritesCount = favorites.length;

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      favorites,
      isCartOpen,
      isFavoritesOpen,
      searchQuery,
      activeCategoryFilter,
      activeBrandFilter,
      toastMessage,
      setIsCartOpen,
      setIsFavoritesOpen,
      setSearchQuery,
      setActiveCategoryFilter,
      setActiveBrandFilter,
      addToCart,
      removeFromCart,
      updateQuantity,
      updateFormula,
      clearFormula,
      clearCart,
      toggleFavorite,
      isFavorite,
      cartCount,
      cartTotalDA,
      favoritesCount,
    }),
    [
      cart,
      favorites,
      isCartOpen,
      isFavoritesOpen,
      searchQuery,
      activeCategoryFilter,
      activeBrandFilter,
      toastMessage,
      addToCart,
      removeFromCart,
      updateQuantity,
      updateFormula,
      clearFormula,
      clearCart,
      toggleFavorite,
      isFavorite,
      cartCount,
      cartTotalDA,
      favoritesCount,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore doit être utilisé à l'intérieur de StoreProvider");
  }
  return ctx;
}
