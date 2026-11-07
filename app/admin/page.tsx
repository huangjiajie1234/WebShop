import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Header from "@/components/header";
import AdminProductList from "@/components/admin-product-list";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "OWNER") {
    redirect("/");
  }

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-[#f6f4f1]">
      <Header session={session} />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-light text-neutral-900 mb-2">管理后台</h1>
          <p className="text-neutral-600">管理商品和库存</p>
        </div>
        <AdminProductList products={products} />
      </main>
    </div>
  );
}
