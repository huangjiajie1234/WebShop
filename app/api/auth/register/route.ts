import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { isRegistrationOpen } from "@/lib/shop-settings";
import { credentialsSchema } from "@/lib/account-id";

const registerSchema = credentialsSchema.extend({
  name: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    if (!(await isRegistrationOpen())) {
      return NextResponse.json({ error: "当前未开放注册" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "无效的输入" },
        { status: 400 }
      );
    }

    const { email: accountId, password, name } = parsed.data;

    const existingUser = await prisma.user.findUnique({
      where: { email: accountId },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "该账号已被注册" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email: accountId,
        password: hashedPassword,
        name,
        role: "USER",
      },
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.error("注册错误:", error);
    return NextResponse.json(
      { error: "注册失败" },
      { status: 500 }
    );
  }
}
