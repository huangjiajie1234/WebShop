import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { publishCatalogEvent } from "@/lib/catalog-events";
import { canManageCatalog } from "@/lib/permissions";

const productUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().int().min(0).optional(),
  imageUrl: z.string().optional(),
  category: z.string().optional(),
  soldOut: z.boolean().optional(),
  notice: z.boolean().optional(),
  sortIndex: z.number().int().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return NextResponse.json(
        { error: "产品不存在" },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("获取产品错误:", error);
    return NextResponse.json(
      { error: "获取产品失败" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user || !canManageCatalog(session.user.role)) {
      return NextResponse.json(
        { error: "无权限" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = productUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "无效的输入" },
        { status: 400 }
      );
    }

    const product = await prisma.product.update({
      where: { id },
      data: parsed.data,
    });

    await publishCatalogEvent({
      type: "product",
      id: product.id,
      soldOut: product.soldOut,
      price: product.price,
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("更新产品错误:", error);
    return NextResponse.json(
      { error: "更新产品失败" },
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
    if (!session?.user || !canManageCatalog(session.user.role)) {
      return NextResponse.json(
        { error: "无权限" },
        { status: 403 }
      );
    }

    const { id } = await params;
    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除产品错误:", error);
    return NextResponse.json(
      { error: "删除产品失败" },
      { status: 500 }
    );
  }
}
