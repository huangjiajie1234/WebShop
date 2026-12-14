"use client";

import HomeHero from "@/components/home-hero";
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
    <>
      <HomeHero />
      <section id="shop" className="scroll-mt-20 px-4 py-12 pb-28 sm:px-8 sm:py-16 sm:pb-20 lg:pl-32">
        <div className="mb-8">
          <p className="text-[11px] tracking-[0.28em] text-brand">SHOP</p>
          <h2 className="mt-2 text-3xl font-medium tracking-tight text-neutral-900">选购</h2>
        </div>
        <ProductList products={products} />
      </section>
    </>
  );
}
