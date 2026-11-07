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
    <div className="min-h-screen bg-neutral-50">
      <Header session={session} />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-light text-neutral-900 mb-2">臻选商品</h1>
          <p className="text-neutral-600">发现生活中的美好细节</p>
        </div>
        <ProductList products={products} />
      </main>
    </div>
  );
}
