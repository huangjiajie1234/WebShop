import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { loadCart, resolveCartOwner, withGuestCookie } from "@/lib/cart";

const addToCartSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
});

export async function GET() {
  try {
    const owner = await resolveCartOwner();
    const cart = await loadCart(owner.ownerKey);
    return withGuestCookie(NextResponse.json(cart), owner);
  } catch (error) {
    console.error("获取购物车错误:", error);
    return NextResponse.json({ error: "获取购物车失败" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const owner = await resolveCartOwner();
    const body = await request.json();
    const parsed = addToCartSchema.safeParse(body);

    if (!parsed.success) {
      return withGuestCookie(
        NextResponse.json({ error: "无效的输入" }, { status: 400 }),
        owner
      );
    }

    const { productId, quantity } = parsed.data;
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return withGuestCookie(
        NextResponse.json({ error: "产品不存在" }, { status: 404 }),
        owner
      );
    }

    if (product.soldOut) {
      return withGuestCookie(
        NextResponse.json({ error: "产品已售罄" }, { status: 400 }),
        owner
      );
    }

    const existingItem = await prisma.cartItem.findUnique({
      where: {
        ownerKey_productId: {
          ownerKey: owner.ownerKey,
          productId,
        },
      },
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          ownerKey: owner.ownerKey,
          productId,
          quantity,
        },
      });
    }

    const cart = await loadCart(owner.ownerKey);
    return withGuestCookie(NextResponse.json(cart), owner);
  } catch (error) {
    console.error("添加到购物车错误:", error);
    return NextResponse.json({ error: "添加到购物车失败" }, { status: 500 });
  }
}
