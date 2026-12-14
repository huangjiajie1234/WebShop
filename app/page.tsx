import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import StoreFrame from "@/components/store-frame";
import HomeView from "@/components/home-view";
import MobileCartBar from "@/components/mobile-cart-bar";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await auth();
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <StoreFrame session={session} overlay>
      <HomeView products={products} />
      <MobileCartBar />
    </StoreFrame>
  );
}
