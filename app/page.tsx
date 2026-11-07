import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import ProductList from "@/components/product-list";
import Header from "@/components/header";
import MobileCartBar from "@/components/mobile-cart-bar";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await auth();
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-[#f6f4f1]">
      <Header session={session} />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pb-16 sm:pt-10">
        <section className="mb-6 sm:mb-10">
          <p className="text-xs tracking-[0.28em] text-neutral-500">ATELIER</p>
          <h1 className="mt-2 text-3xl font-light tracking-tight text-neutral-900 sm:text-5xl">
            臻选商品
          </h1>
          <p className="mt-2 max-w-xl text-sm text-neutral-600 sm:text-base">
            发现生活中的美好细节
          </p>
        </section>
        <ProductList products={products} />
      </main>
      <MobileCartBar />
    </div>
  );
}
