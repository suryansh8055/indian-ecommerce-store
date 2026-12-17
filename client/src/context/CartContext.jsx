import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CART_STORAGE_KEY = "bharatbazaar_cart";
const CartContext = createContext(null);

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [items]);

  const addToCart = useCallback((product, qty = 1) => {
    const productId = product?._id || product?.productId;
    if (!productId || !product.stock || product.stock <= 0) {
      return;
    }

    const safeQty = Math.max(1, Math.floor(Number(qty) || 1));

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.productId === productId);
      if (existingIndex !== -1) {
        return prev.map((item, idx) => {
          if (idx !== existingIndex) return item;
          const maxStock = product.stock ?? item.stock;
          return {
            ...item,
            title: product.title ?? item.title,
            price: product.price ?? item.price,
            image: product.images?.[0] ?? product.image ?? item.image,
            stock: maxStock,
            qty: Math.min(maxStock, item.qty + safeQty),
          };
        });
      }

      return [
        ...prev,
        {
          productId,
          title: product.title,
          price: Number(product.price),
          image: product.images?.[0] || product.image || "",
          category: product.category || "",
          stock: product.stock,
          qty: Math.min(product.stock, safeQty),
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const updateQty = useCallback((productId, nextQty) => {
    const parsed = Math.floor(Number(nextQty));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }

    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, qty: Math.min(item.stock || parsed, Math.max(1, parsed)) }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      addToCart,
      removeFromCart,
      updateQty,
      clearCart,
    }),
    [items, totalItems, subtotal, addToCart, removeFromCart, updateQty, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
};
