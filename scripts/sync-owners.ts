import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function ownerEmailsFromEnv(): string[] {
  const emails = new Set<string>();
  if (process.env.OWNER_EMAIL?.trim()) {
    emails.add(process.env.OWNER_EMAIL.trim());
  }
  const list = process.env.OWNER_EMAILS?.split(",") ?? [];
  for (const item of list) {
    const email = item.trim();
    if (email) emails.add(email);
  }
  return [...emails];
}

async function main() {
  const emails = ownerEmailsFromEnv();
  const promoteAll = process.env.PROMOTE_EXISTING_USERS_TO_OWNER === "1";

  if (emails.length === 0 && !promoteAll) {
    console.error("请设置 OWNER_EMAIL / OWNER_EMAILS，或 PROMOTE_EXISTING_USERS_TO_OWNER=1");
    process.exit(1);
  }

  for (const email of emails) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.warn(`未找到用户，已跳过: ${email}`);
      continue;
    }
    if (user.role === "OWNER") {
      console.log(`已是所有者: ${email}`);
      continue;
    }
    await prisma.user.update({
      where: { email },
      data: { role: "OWNER" },
    });
    console.log(`已设为所有者: ${email}`);
  }

  if (promoteAll) {
    const count = await prisma.user.count();
    if (count <= 2) {
      const updated = await prisma.user.updateMany({
        where: { role: { not: "OWNER" } },
        data: { role: "OWNER" },
      });
      console.log(`已将 ${updated.count} 个账号设为所有者（当前共 ${count} 个用户）`);
    } else {
      console.warn("PROMOTE_EXISTING_USERS_TO_OWNER=1 但用户超过 2 个，未批量提升");
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });