import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { canManageUsers } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { getShopSettings } from "@/lib/shop-settings";

const patchSchema = z.object({
  registrationOpen: z.boolean(),
});

export async function GET() {
  try {
    const settings = await getShopSettings();
    return NextResponse.json({
      registrationOpen: settings.registrationOpen,
    });
  } catch (error) {
    console.error("读取站点设置错误:", error);
    return NextResponse.json({ error: "读取设置失败" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user || !canManageUsers(session.user.role)) {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "无效的输入" }, { status: 400 });
    }

    const settings = await getShopSettings();
    const updated = await prisma.shopSettings.update({
      where: { id: settings.id },
      data: { registrationOpen: parsed.data.registrationOpen },
    });

    return NextResponse.json({
      registrationOpen: updated.registrationOpen,
    });
  } catch (error) {
    console.error("更新站点设置错误:", error);
    return NextResponse.json({ error: "更新设置失败" }, { status: 500 });
  }
}