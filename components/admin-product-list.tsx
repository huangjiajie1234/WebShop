"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import ProductVisual from "@/components/product-visual";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Edit, Trash2, Plus } from "lucide-react";

function SortIndexEditor({ id, sortIndex }: { id: string; sortIndex: number }) {
  const router = useRouter();
  const [value, setValue] = useState(String(sortIndex));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValue(String(sortIndex));
  }, [sortIndex]);

  const save = async () => {
    const next = Number.parseInt(value, 10);
    if (!Number.isInteger(next)) {
      setValue(String(sortIndex));
      return;
    }
    if (next === sortIndex) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortIndex: next }),
      });
      if (!response.ok) {
        setValue(String(sortIndex));
        alert("序号保存失败");
        return;
      }
      router.refresh();
    } catch (error) {
      console.error(error);
      setValue(String(sortIndex));
      alert("序号保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <label className="flex items-center gap-2 text-sm text-neutral-500">
      序号
      <Input
        aria-label="序号"
        type="number"
        step={1}
        value={value}
        disabled={saving}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => {
          void save();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
        className="h-8 w-20 px-2 text-sm tabular-nums"
      />
    </label>
  );
}

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  category: string | null;
  soldOut: boolean;
  notice?: boolean;
  sortIndex: number;
};

export default function AdminProductList({ products }: { products: Product[] }) {
  const router = useRouter();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const formatPrice = (price: number) => {
    return `¥${(price / 100).toFixed(2)}`;
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      price: Math.round(parseFloat(formData.get("price") as string) * 100),
      imageUrl: formData.get("imageUrl") as string || null,
      category: formData.get("category") as string || null,
      soldOut: formData.get("soldOut") === "on",
      notice: formData.get("notice") === "on",
      sortIndex: Number.parseInt(formData.get("sortIndex") as string, 10),
    };

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setIsCreateOpen(false);
        router.refresh();
      } else {
        alert("创建失败");
      }
    } catch (error) {
      console.error(error);
      alert("创建失败");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingProduct) return;

    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      price: Math.round(parseFloat(formData.get("price") as string) * 100),
      imageUrl: formData.get("imageUrl") as string || null,
      category: formData.get("category") as string || null,
      soldOut: formData.get("soldOut") === "on",
      notice: formData.get("notice") === "on",
      sortIndex: Number.parseInt(formData.get("sortIndex") as string, 10),
    };

    try {
      const response = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setIsEditOpen(false);
        setEditingProduct(null);
        router.refresh();
      } else {
        alert("更新失败");
      }
    } catch (error) {
      console.error(error);
      alert("更新失败");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这个产品吗?")) return;

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.refresh();
      } else {
        alert("删除失败");
      }
    } catch (error) {
      console.error(error);
      alert("删除失败");
    }
  };

  const ProductForm = ({ product }: { product?: Product }) => {
    const defaultPrice = product ? (product.price / 100).toFixed(2) : "";

    return (
      <form onSubmit={product ? handleUpdate : handleCreate} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">商品名称</Label>
          <Input
            id="name"
            name="name"
            defaultValue={product?.name}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">商品描述</Label>
          <Textarea
            id="description"
            name="description"
            defaultValue={product?.description}
            rows={3}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price">价格 (元)</Label>
          <Input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0"
            defaultValue={defaultPrice}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="imageUrl">图片地址</Label>
          <Input
            id="imageUrl"
            name="imageUrl"
            type="text"
            placeholder="/products/xxx.png"
            defaultValue={product?.imageUrl || ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sortIndex">序号</Label>
          <Input
            id="sortIndex"
            name="sortIndex"
            type="number"
            step="1"
            defaultValue={product?.sortIndex ?? 0}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">分类</Label>
          <Input
            id="category"
            name="category"
            defaultValue={product?.category || ""}
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="notice"
            name="notice"
            defaultChecked={product?.notice}
            className="rounded"
          />
          <Label htmlFor="notice">说明贴图</Label>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="soldOut"
            name="soldOut"
            defaultChecked={product?.soldOut}
            className="rounded"
          />
          <Label htmlFor="soldOut">已售罄</Label>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "保存中..." : "保存"}
        </Button>
      </form>
    );
  };

  return (
    <div>
      <div className="mb-6">
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="mr-2 h-4 w-4" />
            添加商品
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>添加商品</DialogTitle>
              <DialogDescription>创建新的商品</DialogDescription>
            </DialogHeader>
            <ProductForm />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <Card key={product.id}>
            <CardContent className="p-4">
              <ProductVisual
                name={product.name}
                category={product.category}
                imageUrl={product.imageUrl}
                soldOut={product.soldOut}
                className="mb-4 aspect-square rounded border border-neutral-200"
              />
              <h3 className="font-medium text-neutral-900 mb-1">{product.name}</h3>
              <p className="text-sm text-neutral-600 line-clamp-2 mb-2">
                {product.description}
              </p>
              {product.category && (
                <Badge variant="outline" className="text-xs mb-2">
                  {product.category}
                </Badge>
              )}
              {product.soldOut && (
                <Badge variant="secondary" className="mb-2">
                  已售罄
                </Badge>
              )}
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <div className="text-lg font-semibold text-neutral-900">
                  {formatPrice(product.price)}
                </div>
                <SortIndexEditor id={product.id} sortIndex={product.sortIndex} />
              </div>
              <div className="flex gap-2">
                <Dialog
                  open={isEditOpen && editingProduct?.id === product.id}
                  onOpenChange={(open) => {
                    setIsEditOpen(open);
                    if (!open) setEditingProduct(null);
                  }}
                >
                  <DialogTrigger
                    render={
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setEditingProduct(product)}
                      />
                    }
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    编辑
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>编辑商品</DialogTitle>
                      <DialogDescription>更新商品信息</DialogDescription>
                    </DialogHeader>
                    <ProductForm product={editingProduct || undefined} />
                  </DialogContent>
                </Dialog>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(product.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
