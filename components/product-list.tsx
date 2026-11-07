"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import ProductVisual from "@/components/product-visual";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  category: string | null;
  soldOut: boolean;
};

export default function ProductList({ products }: { products: Product[] }) {
  const { addToCart, soldOutById, priceById } = useCart();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState("全部");

  const categories = useMemo(() => {
    const names = products
      .map((product) => product.category)
      .filter((name): name is string => Boolean(name));
    return ["全部", ...Array.from(new Set(names))];
  }, [products]);

  const visible = products.filter(
    (product) => category === "全部" || product.category === category
  );

  const formatPrice = (price: number) => `¥${(price / 100).toFixed(2)}`;

  const handleAdd = async (productId: string) => {
    setLoading(productId);
    setError(null);
    try {
      const result = await addToCart(productId);
      if (!result.ok) setError(result.error || "添加失败");
    } catch (err) {
      console.error(err);
      setError("添加失败");
    } finally {
      setLoading(null);
    }
  };

  if (products.length === 0) {
    return <div className="py-20 text-center text-neutral-500">暂无商品</div>;
  }

  return (
    <div>
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {categories.map((name) => {
          const active = name === category;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setCategory(name)}
              className={`h-11 shrink-0 rounded-full px-4 text-sm ${
                active
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-700 ring-1 ring-neutral-200"
              }`}
            >
              {name}
            </button>
          );
        })}
      </div>
      {error && <div className="mb-4 text-sm text-red-600">{error}</div>}
      {visible.length === 0 ? (
        <div className="py-16 text-center text-neutral-500">这个分类还没有商品</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {visible.map((product) => {
            const soldOut = soldOutById[product.id] ?? product.soldOut;
            const price = priceById[product.id] ?? product.price;
            return (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white"
              >
                <ProductVisual
                  name={product.name}
                  category={product.category}
                  imageUrl={product.imageUrl}
                  soldOut={soldOut}
                  className="aspect-[4/5] sm:aspect-square"
                />
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  {product.category && (
                    <div className="mb-1 text-[11px] tracking-[0.16em] text-neutral-500">
                      {product.category}
                    </div>
                  )}
                  <h3 className="line-clamp-2 text-sm font-medium text-neutral-900 sm:text-base">
                    {product.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-neutral-600 sm:text-sm">
                    {product.description}
                  </p>
                  <div className="mt-auto pt-3">
                    <div className="mb-2 text-base tabular-nums text-neutral-900 sm:text-lg">
                      {formatPrice(price)}
                    </div>
                    <Button
                      variant={soldOut ? "outline" : "default"}
                      onClick={() => handleAdd(product.id)}
                      disabled={soldOut || loading === product.id}
                      className="h-11 min-h-11 w-full"
                    >
                      {loading === product.id ? "添加中..." : soldOut ? "已售罄" : "加入购物车"}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
