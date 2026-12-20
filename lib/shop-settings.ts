import { prisma } from "@/lib/db";

const SETTINGS_ID = "default";

export async function getShopSettings() {
  return prisma.shopSettings.upsert({
    where: { id: SETTINGS_ID },
    create: { id: SETTINGS_ID, registrationOpen: true },
    update: {},
  });
}

export async function isRegistrationOpen() {
  const settings = await getShopSettings();
  return settings.registrationOpen;
}