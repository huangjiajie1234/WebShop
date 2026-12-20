import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import StoreFrame from "@/components/store-frame";
import AdminProductList from "@/components/admin-product-list";
import AdminUserList from "@/components/admin-user-list";
import AdminSiteSettings from "@/components/admin-site-settings";
import { canAccessAdmin, canManageUsers } from "@/lib/permissions";
import { getShopSettings } from "@/lib/shop-settings";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user || !canAccessAdmin(session.user.role)) {
    redirect("/");
  }

  const products = await prisma.product.findMany({
    orderBy: { sortIndex: "asc" },
  });

  const shopSettings = canManageUsers(session.user.role)
    ? await getShopSettings()
    : null;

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
          <p className="text-neutral-600">
            {canManageUsers(session.user.role)
              ? "管理商品、站点与账号"
              : "管理商品和库存（管理员权限）"}
          </p>
        </div>

        {canManageUsers(session.user.role) && shopSettings && (
          <section className="mb-10">
            <h2 className="mb-4 text-xl font-medium text-neutral-900">站点与账号</h2>
            <div className="mb-6">
              <AdminSiteSettings registrationOpen={shopSettings.registrationOpen} />
            </div>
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