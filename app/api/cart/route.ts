import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { z } from "zod";

const addToCartSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "未登录" },
        { status: 401 }
      );
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: {
        product: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const validatedItems = cartItems.map((item) => {
      const isAvailable = !item.product.soldOut;
      return {
        ...item,
        isAvailable,
        currentPrice: item.product.price,
      };
    });

    const total = validatedItems
      .filter((item) => item.isAvailable)
      .reduce((sum, item) => sum + item.currentPrice * item.quantity, 0);

    return NextResponse.json({
      items: validatedItems,
      total,
    });
  } catch (error) {
    console.error("获取购物车错误:", error);
    return NextResponse.json(
      { error: "获取购物车失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "未登录" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = addToCartSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "无效的输入" },
        { status: 400 }
      );
    }

    const { productId, quantity } = parsed.data;

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { error: "产品不存在" },
        { status: 404 }
      );
    }

    if (product.soldOut) {
      return NextResponse.json(
        { error: "产品已售罄" },
        { status: 400 }
      );
    }

    const existingItem = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId: session.user.id,
          productId,
        },
      },
    });

    let cartItem;
    if (existingItem) {
      cartItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
        include: { product: true },
      });
    } else {
      cartItem = await prisma.cartItem.create({
        data: {
          userId: session.user.id,
          productId,
          quantity,
        },
        include: { product: true },
      });
    }

    return NextResponse.json(cartItem);
  } catch (error) {
    console.error("添加到购物车错误:", error);
    return NextResponse.json(
      { error: "添加到购物车失败" },
      { status: 500 }
    );
  }
}
