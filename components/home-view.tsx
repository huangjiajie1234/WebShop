"use client";

import ProductList from "@/components/product-list";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  category: string | null;
  soldOut: boolean;
};

export default function HomeView({ products }: { products: Product[] }) {
  return (
    <section id="shop" className="scroll-mt-20 px-4 pb-28 pt-6 sm:px-8 sm:pb-16 sm:pt-8">
      <ProductList products={products} />
    </section>
  );
}
