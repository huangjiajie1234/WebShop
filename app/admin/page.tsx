import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import StoreFrame from "@/components/store-frame";
import AdminProductList from "@/components/admin-product-list";
import AdminUserList from "@/components/admin-user-list";
import { canManageCatalog, canManageUsers } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user || !canManageCatalog(session.user.role)) {
    redirect("/");
  }

  const products = await prisma.product.findMany({
    orderBy: { sortIndex: "asc" },
  });

  const users = canManageUsers(session.user.role)
    ? await prisma.user.findMany({
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
        },
      })
    : [];

  return (
    <StoreFrame session={session}>
      <main className="px-4 py-6 sm:px-8 sm:py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-light text-neutral-900 mb-2">管理后台</h1>
          <p className="text-neutral-600">管理商品和库存</p>
        </div>

        {canManageUsers(session.user.role) && users.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 text-xl font-medium text-neutral-900">账号与权限</h2>
            <AdminUserList
              users={users.map((user) => ({
                ...user,
                createdAt: user.createdAt.toISOString(),
              }))}
              currentUserId={session.user.id}
            />
          </section>
        )}

        <section>
          {canManageUsers(session.user.role) && (
            <h2 className="mb-4 text-xl font-medium text-neutral-900">商品</h2>
          )}
          <AdminProductList products={products} />
        </section>
      </main>
    </StoreFrame>
  );
}