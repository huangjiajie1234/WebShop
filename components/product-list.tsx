"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { BlurFade } from "@/components/ui/blur-fade";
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

export default function ProductList({
  products,
  category: categoryProp,
  onCategoryChange,
}: {
  products: Product[];
  category?: string;
  onCategoryChange?: (category: string) => void;
}) {
  const { addToCart, soldOutById, priceById } = useCart();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [internalCategory, setInternalCategory] = useState("全部");
  const category = categoryProp ?? internalCategory;
  const setCategory = onCategoryChange ?? setInternalCategory;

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
      <div className="-mx-4 mb-8 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {categories.map((name) => {
          const active = name === category;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setCategory(name)}
              className={`h-11 shrink-0 px-3 text-sm tracking-[0.16em] ${
                active
                  ? "text-neutral-900 underline decoration-brand decoration-2 underline-offset-8"
                  : "text-neutral-500"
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
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
          {visible.map((product, index) => {
            const soldOut = soldOutById[product.id] ?? product.soldOut;
            const price = priceById[product.id] ?? product.price;
            return (
              <BlurFade
                key={product.id}
                inView
                delay={index * 0.04}
                direction="up"
                offset={8}
              >
                <article id={`shop-${product.id}`} className="scroll-mt-24">
                  <ProductVisual
                    name={product.name}
                    category={product.category}
                    imageUrl={product.imageUrl}
                    soldOut={soldOut}
                    className="aspect-[3/4] w-full"
                  />
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {product.category && (
                        <div className="text-[10px] tracking-[0.2em] text-neutral-500">
                          {product.category}
                        </div>
                      )}
                      <h3 className="truncate text-sm text-neutral-900 sm:text-base">
                        {product.name}
                      </h3>
                    </div>
                    <div className="shrink-0 text-sm tabular-nums text-neutral-900">
                      {formatPrice(price)}
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-neutral-500">
                    {product.description}
                  </p>
                  <Button
                    variant={soldOut ? "outline" : "default"}
                    onClick={() => handleAdd(product.id)}
                    disabled={soldOut || loading === product.id}
                    className="mt-3 h-11 min-h-11 w-full rounded-none"
                  >
                    {loading === product.id ? "添加中..." : soldOut ? "已售罄" : "加入购物车"}
                  </Button>
                </article>
              </BlurFade>
            );
          })}
        </div>
      )}
    </div>
  );
}
