import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.OWNER_EMAIL;
  const password = process.env.OWNER_PASSWORD;

  if (!email || !password) {
    console.error("错误: 请设置 OWNER_EMAIL 和 OWNER_PASSWORD 环境变量");
    process.exit(1);
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    if (existingUser.role === "OWNER") {
      console.log(`管理员账户已存在: ${email}`);
      return;
    }

    await prisma.user.update({
      where: { email },
      data: { role: "OWNER" },
    });
    console.log(`已将用户 ${email} 升级为管理员`);
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role: "OWNER",
    },
  });

  console.log(`已创建管理员账户: ${email}`);
}

main()
  .catch((error) => {
    console.error("错误:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
