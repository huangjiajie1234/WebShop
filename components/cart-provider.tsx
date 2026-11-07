"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string | null;
    soldOut: boolean;
  };
  isAvailable: boolean;
  currentPrice: number;
};

type CartState = {
  items: CartItem[];
  total: number;
  count: number;
};

type CartContextValue = CartState & {
  loading: boolean;
  soldOutById: Record<string, boolean>;
  priceById: Record<string, number>;
  refresh: () => Promise<void>;
  addToCart: (productId: string) => Promise<{ ok: boolean; error?: string }>;
  updateQuantity: (itemId: string, quantity: number) => Promise<{ ok: boolean; error?: string }>;
  removeItem: (itemId: string) => Promise<{ ok: boolean; error?: string }>;
};

const CartContext = createContext<CartContextValue | null>(null);

let cartRequest: Promise<CartState | null> | null = null;

function fetchCart() {
  if (!cartRequest) {
    cartRequest = fetch("/api/cart", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as CartState;
      })
      .finally(() => {
        cartRequest = null;
      });
  }
  return cartRequest;
}

function applyCart(
  data: CartState,
  setItems: (items: CartItem[]) => void,
  setTotal: (total: number) => void,
  setCount: (count: number) => void
) {
  setItems(data.items || []);
  setTotal(data.total || 0);
  setCount(data.count || 0);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [soldOutById, setSoldOutById] = useState<Record<string, boolean>>({});
  const [priceById, setPriceById] = useState<Record<string, number>>({});
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const data = await fetchCart();
      if (!data || id !== requestId.current) return;
      applyCart(data, setItems, setTotal, setCount);
    } catch (error) {
      console.error(error);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  const mutate = useCallback(
    async (url: string, init: RequestInit) => {
      const response = await fetch(url, {
        ...init,
        credentials: "include",
        headers: { "Content-Type": "application/json", ...(init.headers || {}) },
      });
      const data = await response.json();
      if (!response.ok) {
        return { ok: false as const, error: data.error as string | undefined };
      }
      const id = ++requestId.current;
      applyCart(data, setItems, setTotal, setCount);
      if (id === requestId.current) setLoading(false);
      return { ok: true as const };
    },
    []
  );

  const addToCart = useCallback(
    async (productId: string) => {
      await fetchCart();
      return mutate("/api/cart", {
        method: "POST",
        body: JSON.stringify({ productId, quantity: 1 }),
      });
    },
    [mutate]
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      await fetchCart();
      return mutate(`/api/cart/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
      });
    },
    [mutate]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      await fetchCart();
      return mutate(`/api/cart/${itemId}`, { method: "DELETE" });
    },
    [mutate]
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const source = new EventSource("/api/events");
    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as {
          type?: string;
          id?: string;
          soldOut?: boolean;
          price?: number;
        };
        if (data.type !== "product" || !data.id || typeof data.soldOut !== "boolean") {
          return;
        }
        setSoldOutById((prev) => ({ ...prev, [data.id!]: data.soldOut! }));
        if (typeof data.price === "number") {
          setPriceById((prev) => ({ ...prev, [data.id!]: data.price! }));
        }
        void refresh();
      } catch (error) {
        console.error(error);
      }
    };
    return () => source.close();
  }, [refresh]);

  return (
    <CartContext.Provider
      value={{
        items,
        total,
        count,
        loading,
        soldOutById,
        priceById,
        refresh,
        addToCart,
        updateQuantity,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) {
    throw new Error("useCart must be used within CartProvider");
  }
  return value;
}
