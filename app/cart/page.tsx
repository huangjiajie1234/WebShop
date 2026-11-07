"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/header";
import ProductVisual from "@/components/product-visual";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Trash2, Minus, Plus } from "lucide-react";
import { useCart } from "@/components/cart-provider";

export default function CartPage() {
  const { items, total, loading, updateQuantity, removeItem } = useCart();
  const [session, setSession] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const formatPrice = (price: number) => {
    return `¥${(price / 100).toFixed(2)}`;
  };

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/auth/session");
        const data = await response.json();
        setSession(data);
      } catch (err) {
        console.error(err);
      }
    };
    void fetchSession();
  }, []);

  const changeQuantity = async (itemId: string, quantity: number) => {
    setError(null);
    const result = await updateQuantity(itemId, quantity);
    if (!result.ok) setError(result.error || "更新失败");
  };

  const deleteItem = async (itemId: string) => {
    setError(null);
    const result = await removeItem(itemId);
    if (!result.ok) setError(result.error || "删除失败");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f4f1]">
        <Header session={session} />
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-neutral-500">
          加载中...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f4f1]">
      <Header session={session} />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6 flex items-end justify-between gap-3">
          <h1 className="text-3xl font-light tracking-tight text-neutral-900">购物车</h1>
          <Link href="/" className="text-sm text-neutral-600 underline-offset-4 hover:underline">
            继续选购
          </Link>
        </div>
        {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center text-neutral-500">
            购物车是空的
          </div>
        ) : (
          <div className="lg:grid lg:grid-cols-3 lg:items-start lg:gap-8">
            <div className="space-y-3 pb-36 lg:col-span-2 lg:pb-0">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-neutral-200 bg-white p-3 sm:p-4"
                >
                  <div className="flex gap-3 sm:gap-4">
                    <ProductVisual
                      name={item.product.name}
                      category={null}
                      imageUrl={item.product.imageUrl}
                      soldOut={!item.isAvailable}
                      className="h-24 w-24 shrink-0 rounded-xl sm:h-28 sm:w-28"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-medium text-neutral-900">
                            {item.product.name}
                          </h3>
                          {!item.isAvailable && (
                            <Badge variant="secondary" className="mt-1">
                              已售罄
                            </Badge>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`移除${item.product.name}`}
                          className="h-11 min-h-11 w-11 shrink-0"
                          onClick={() => deleteItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="mb-3 text-base tabular-nums text-neutral-900">
                        {formatPrice(item.currentPrice)}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          aria-label="减少数量"
                          className="h-11 min-h-11 w-11"
                          onClick={() =>
                            changeQuantity(item.id, Math.max(0, item.quantity - 1))
                          }
                          disabled={!item.isAvailable}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) =>
                            changeQuantity(item.id, parseInt(e.target.value) || 0)
                          }
                          className="h-11 w-16 text-center"
                          min="0"
                          disabled={!item.isAvailable}
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          aria-label="增加数量"
                          className="h-11 min-h-11 w-11"
                          onClick={() => changeQuantity(item.id, item.quantity + 1)}
                          disabled={!item.isAvailable}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur lg:static lg:rounded-2xl lg:border lg:p-6">
              <div className="mx-auto max-w-6xl">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="text-xs text-neutral-500 lg:text-base lg:font-medium lg:text-neutral-900">
                    结算总计
                  </div>
                  <div className="text-xl font-medium tabular-nums text-neutral-900">
                    {formatPrice(total)}
                  </div>
                </div>
                <p className="mt-1 text-xs leading-5 text-neutral-500 lg:mt-4 lg:text-sm">
                  售罄商品不计入总计。此演示商城不支持结账和支付。
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
