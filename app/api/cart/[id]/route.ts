import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { z } from "zod";

const updateQuantitySchema = z.object({
  quantity: z.number().int().min(0),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "未登录" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = updateQuantitySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "无效的输入" },
        { status: 400 }
      );
    }

    const { quantity } = parsed.data;

    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: { product: true },
    });

    if (!cartItem) {
      return NextResponse.json(
        { error: "购物车项不存在" },
        { status: 404 }
      );
    }

    if (quantity === 0) {
      await prisma.cartItem.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    const updated = await prisma.cartItem.update({
      where: { id },
      data: { quantity },
      include: { product: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("更新购物车错误:", error);
    return NextResponse.json(
      { error: "更新购物车失败" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "未登录" },
        { status: 401 }
      );
    }

    const { id } = await params;
    
    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!cartItem) {
      return NextResponse.json(
        { error: "购物车项不存在" },
        { status: 404 }
      );
    }

    await prisma.cartItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除购物车项错误:", error);
    return NextResponse.json(
      { error: "删除购物车项失败" },
      { status: 500 }
    );
  }
}
