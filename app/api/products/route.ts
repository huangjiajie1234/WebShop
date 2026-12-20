import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { canManageCatalog } from "@/lib/permissions";

const productSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  price: z.number().int().min(0),
  imageUrl: z.string().optional(),
  category: z.string().optional(),
  soldOut: z.boolean().optional(),
  notice: z.boolean().optional(),
  sortIndex: z.number().int(),
});

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { sortIndex: "asc" },
    });
    return NextResponse.json(products);
  } catch (error) {
    console.error("获取产品错误:", error);
    return NextResponse.json(
      { error: "获取产品失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user || !canManageCatalog(session.user.role)) {
      return NextResponse.json(
        { error: "无权限" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = productSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "无效的输入" },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: parsed.data,
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("创建产品错误:", error);
    return NextResponse.json(
      { error: "创建产品失败" },
      { status: 500 }
    );
  }
}
