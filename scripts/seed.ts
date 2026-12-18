import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    name: "Bubble隐德来希set（徽章+挂件）",
    description: "BUBBLE系列隐德来希款，含徽章与挂件。",
    price: 3500,
    imageUrl: "/products/bubble-endelise-set.png",
    category: "BUBBLE系列",
    soldOut: false,
  },
  {
    name: "Bubble史尔特尔set（徽章+挂件）",
    description: "BUBBLE系列史尔特尔款，含徽章与挂件。",
    price: 3500,
    imageUrl: "/products/bubble-surtr-set.png",
    category: "BUBBLE系列",
    soldOut: false,
  },
  {
    name: "单人全套赠品拍立得（首发特典）",
    description: "单人全套购买附赠的首发特典拍立得。",
    price: 7000,
    imageUrl: "/products/bubble-polaroid.png",
    category: "BUBBLE系列",
    soldOut: false,
  },
  {
    name: "Bubble史尔特尔立牌",
    description: "BUBBLE系列史尔特尔亚克力立牌。",
    price: 3500,
    imageUrl: "/products/bubble-surtr-stand.png",
    category: "BUBBLE系列",
    soldOut: false,
  },
  {
    name: "Bubble隐德来希立牌",
    description: "BUBBLE系列隐德来希亚克力立牌。",
    price: 3500,
    imageUrl: "/products/bubble-endelise-stand.png",
    category: "BUBBLE系列",
    soldOut: false,
  },
  {
    name: "allset特典 双人镭射票",
    description: "全套特典双人镭射票。",
    price: 14000,
    imageUrl: "/products/bubble-laser-ticket.png",
    category: "BUBBLE系列",
    soldOut: false,
  },
  {
    name: "隐德来希冬装款（徽章+透卡）",
    description: "时装系列隐德来希冬装款，含徽章与透卡。",
    price: 3500,
    imageUrl: "/products/fashion-endelise-winter.png",
    category: "时装系列",
    soldOut: false,
  },
  {
    name: "史尔特尔音律款（徽章+透卡）",
    description: "时装系列史尔特尔音律款，含徽章与透卡。",
    price: 3500,
    imageUrl: "/products/fashion-surtr-music.png",
    category: "时装系列",
    soldOut: false,
  },
  {
    name: "Ruby史尔特尔set（徽章+挂件）",
    description: "RUBY系列史尔特尔款，含徽章与挂件。",
    price: 4500,
    imageUrl: "/products/ruby-surtr-set.png",
    category: "RUBY系列",
    soldOut: false,
  },
  {
    name: "Ruby史尔特尔立牌",
    description: "RUBY系列史尔特尔亚克力立牌。",
    price: 4000,
    imageUrl: "/products/ruby-surtr-stand.png",
    category: "RUBY系列",
    soldOut: false,
  },
  {
    name: "allset特典 双人贝壳光透卡",
    description: "全套特典双人贝壳光透卡。",
    price: 17000,
    imageUrl: "/products/ruby-shell-card.png",
    category: "RUBY系列",
    soldOut: false,
  },
  {
    name: "Ruby隐德来希set（徽章+挂件）",
    description: "RUBY系列隐德来希款，含徽章与挂件。",
    price: 4500,
    imageUrl: "/products/ruby-endelise-set.png",
    category: "RUBY系列",
    soldOut: false,
  },
  {
    name: "Ruby隐德来希立牌",
    description: "RUBY系列隐德来希亚克力立牌。",
    price: 4000,
    imageUrl: "/products/ruby-endelise-stand.png",
    category: "RUBY系列",
    soldOut: false,
  },
  {
    name: "冰激凌set（徽章+镭射票+立牌）",
    description: "含徽章、镭射票与立牌。",
    price: 6000,
    imageUrl: "/products/ice-cream-set.png",
    category: "单品",
    soldOut: false,
  },
  {
    name: "史尔特尔PVC海报组",
    description: "史尔特尔 PVC 海报两张一组。",
    price: 5000,
    imageUrl: "/products/surtr-pvc-posters.png",
    category: "单品",
    soldOut: false,
  },
  {
    name: "Gliemmer",
    description: "Gliemmer。",
    price: 6000,
    imageUrl: "/products/gliemmer.png",
    category: "单品",
    soldOut: false,
  },
  {
    name: "明日香生日纪念",
    description: "明日香生日纪念。",
    price: 7000,
    imageUrl: "/products/asuka-birthday.png",
    category: "单品",
    soldOut: false,
  },
];

async function main() {
  console.log("开始填充商品...");

  const removed = await prisma.product.deleteMany({
    where: { name: { notIn: products.map((product) => product.name) } },
  });

  const existing = await prisma.product.findMany({ select: { name: true } });
  const existingNames = new Set(existing.map((product) => product.name));
  const toCreate = products.filter((product) => !existingNames.has(product.name));

  for (const product of toCreate) {
    await prisma.product.create({
      data: product,
    });
  }

  const total = await prisma.product.count();
  console.log(`移除 ${removed.count} 个旧商品，新增 ${toCreate.length} 个，当前共 ${total} 个`);
}

main()
  .catch((error) => {
    console.error("填充数据错误:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
