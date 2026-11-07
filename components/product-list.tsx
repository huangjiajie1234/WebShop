"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";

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
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const formatPrice = (price: number) => {
    return `¥${(price / 100).toFixed(2)}`;
  };

  const addToCart = async (productId: string) => {
    setLoading(productId);
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || "添加失败");
        return;
      }

      alert("已添加到购物车");
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("添加失败");
    } finally {
      setLoading(null);
    }
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-16 text-neutral-500">
        暂无商品
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {products.map((product, index) => (
        <div key={product.id}>
          {index > 0 && <div className="h-px bg-neutral-200" />}
          <div className="flex gap-6 py-6 hover:bg-neutral-50 transition-colors">
            <div className="w-32 h-32 flex-shrink-0 bg-neutral-100 relative">
              {product.imageUrl ? (
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs">
                  占位图片
                </div>
              )}
              {product.soldOut && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="text-white text-xs font-medium">已售罄</span>
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-normal text-neutral-900 mb-1">
                    {product.name}
                  </h3>
                  {product.category && (
                    <div className="text-xs text-neutral-500 mb-2 uppercase tracking-wider">
                      {product.category}
                    </div>
                  )}
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {product.description}
                  </p>
                </div>
                
                <div className="text-right flex-shrink-0">
                  <div className="text-xl font-light text-neutral-900 mb-3">
                    {formatPrice(product.price)}
                  </div>
                  <Button
                    variant={product.soldOut ? "outline" : "default"}
                    size="sm"
                    onClick={() => addToCart(product.id)}
                    disabled={product.soldOut || loading === product.id}
                    className="min-w-[120px]"
                  >
                    {loading === product.id ? (
                      "添加中..."
                    ) : product.soldOut ? (
                      "已售罄"
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        加入购物车
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
