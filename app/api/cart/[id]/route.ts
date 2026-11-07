import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { loadCart, resolveCartOwner, withGuestCookie } from "@/lib/cart";

const updateQuantitySchema = z.object({
  quantity: z.number().int().min(0),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await resolveCartOwner();
    const { id } = await params;
    const body = await request.json();
    const parsed = updateQuantitySchema.safeParse(body);

    if (!parsed.success) {
      return withGuestCookie(
        NextResponse.json({ error: "无效的输入" }, { status: 400 }),
        owner
      );
    }

    const { quantity } = parsed.data;
    const cartItem = await prisma.cartItem.findFirst({
      where: { id, ownerKey: owner.ownerKey },
      include: { product: true },
    });

    if (!cartItem) {
      return withGuestCookie(
        NextResponse.json({ error: "购物车项不存在" }, { status: 404 }),
        owner
      );
    }

    if (cartItem.product.soldOut && quantity > cartItem.quantity) {
      return withGuestCookie(
        NextResponse.json({ error: "产品已售罄" }, { status: 400 }),
        owner
      );
    }

    if (quantity === 0) {
      await prisma.cartItem.delete({ where: { id } });
    } else {
      await prisma.cartItem.update({
        where: { id },
        data: { quantity },
      });
    }

    const cart = await loadCart(owner.ownerKey);
    return withGuestCookie(NextResponse.json(cart), owner);
  } catch (error) {
    console.error("更新购物车错误:", error);
    return NextResponse.json({ error: "更新购物车失败" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await resolveCartOwner();
    const { id } = await params;
    const cartItem = await prisma.cartItem.findFirst({
      where: { id, ownerKey: owner.ownerKey },
    });

    if (!cartItem) {
      return withGuestCookie(
        NextResponse.json({ error: "购物车项不存在" }, { status: 404 }),
        owner
      );
    }

    await prisma.cartItem.delete({ where: { id } });
    const cart = await loadCart(owner.ownerKey);
    return withGuestCookie(NextResponse.json(cart), owner);
  } catch (error) {
    console.error("删除购物车项错误:", error);
    return NextResponse.json({ error: "删除购物车项失败" }, { status: 500 });
  }
}
