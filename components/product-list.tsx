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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <Card key={product.id} className="overflow-hidden border-neutral-200">
          <div className="aspect-square relative bg-neutral-100">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-neutral-400">
                暂无图片
              </div>
            )}
            {product.soldOut && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Badge variant="secondary" className="bg-white text-neutral-900">
                  已售罄
                </Badge>
              </div>
            )}
          </div>
          <CardContent className="p-4">
            <h3 className="font-medium text-neutral-900 mb-1">{product.name}</h3>
            <p className="text-sm text-neutral-600 line-clamp-2 mb-2">
              {product.description}
            </p>
            {product.category && (
              <Badge variant="outline" className="text-xs mb-2">
                {product.category}
              </Badge>
            )}
            <div className="text-lg font-semibold text-neutral-900">
              {formatPrice(product.price)}
            </div>
          </CardContent>
          <CardFooter className="p-4 pt-0">
            <Button
              className="w-full"
              onClick={() => addToCart(product.id)}
              disabled={product.soldOut || loading === product.id}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              {product.soldOut ? "已售罄" : "加入购物车"}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
