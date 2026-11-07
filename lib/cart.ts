import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const GUEST_COOKIE = "cart_guest";

const GUEST_TOKEN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type CartOwner = {
  ownerKey: string;
  guestToken: string | null;
};

export async function resolveCartOwner(): Promise<CartOwner> {
  const session = await auth();
  if (session?.user?.id) {
    return { ownerKey: `user:${session.user.id}`, guestToken: null };
  }

  const jar = await cookies();
  const existing = jar.get(GUEST_COOKIE)?.value;
  if (existing && GUEST_TOKEN.test(existing)) {
    return { ownerKey: `guest:${existing}`, guestToken: null };
  }

  const guestToken = crypto.randomUUID();
  return { ownerKey: `guest:${guestToken}`, guestToken };
}

export function withGuestCookie<T extends NextResponse>(
  response: T,
  owner: CartOwner
) {
  if (!owner.guestToken) return response;
  response.cookies.set(GUEST_COOKIE, owner.guestToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export async function loadCart(ownerKey: string) {
  const cartItems = await prisma.cartItem.findMany({
    where: { ownerKey },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  const items = cartItems.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    product: item.product,
    isAvailable: !item.product.soldOut,
    currentPrice: item.product.price,
  }));

  const total = items
    .filter((item) => item.isAvailable)
    .reduce((sum, item) => sum + item.currentPrice * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, total, count };
}
