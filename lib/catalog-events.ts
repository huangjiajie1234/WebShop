import { prisma } from "@/lib/db";

export type CatalogEvent = {
  type: "product";
  id: string;
  soldOut: boolean;
  price: number;
};

export async function publishCatalogEvent(event: CatalogEvent) {
  const payload = JSON.stringify(event);
  await prisma.$executeRaw`SELECT pg_notify('catalog', ${payload})`;
}
