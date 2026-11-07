import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import ProductList from "@/components/product-list";
import Header from "@/components/header";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await auth();
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-white">
      <Header session={session} />
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-12 pb-8 border-b border-neutral-200">
          <h1 className="text-4xl font-light text-neutral-900 mb-3 tracking-tight">
            臻选商品
          </h1>
          <p className="text-neutral-600 font-light">
            发现生活中的美好细节
          </p>
        </div>
        <ProductList products={products} />
      </main>
    </div>
  );
}
