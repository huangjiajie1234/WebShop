import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    name: "Bubble隐德来希set（徽章+挂件）",
    description: "徽章、挂件",
    price: 3500,
    imageUrl: "/products/bubble-endelise-set.png",
    category: "BUBBLE系列",
    sortIndex: 130,
    soldOut: false,
  },
  {
    name: "Bubble史尔特尔set（徽章+挂件）",
    description: "徽章、挂件",
    price: 3500,
    imageUrl: "/products/bubble-surtr-set.png",
    category: "BUBBLE系列",
    sortIndex: 140,
    soldOut: false,
  },
  {
    name: "单人全套赠品拍立得（首发特典）左",
    description: "拍立得",
    price: 7000,
    imageUrl: "/products/bubble-polaroid-endelise.png",
    category: "BUBBLE系列",
    sortIndex: 170,
    soldOut: false,
  },
  {
    name: "单人全套赠品拍立得（首发特典）右",
    description: "拍立得",
    price: 7000,
    imageUrl: "/products/bubble-polaroid-surtr.png",
    category: "BUBBLE系列",
    sortIndex: 175,
    soldOut: false,
  },
  {
    name: "Bubble史尔特尔立牌",
    description: "亚克力立牌",
    price: 3500,
    imageUrl: "/products/bubble-surtr-stand.png",
    category: "BUBBLE系列",
    sortIndex: 160,
    soldOut: false,
  },
  {
    name: "Bubble隐德来希立牌",
    description: "亚克力立牌",
    price: 3500,
    imageUrl: "/products/bubble-endelise-stand.png",
    category: "BUBBLE系列",
    sortIndex: 150,
    soldOut: false,
  },
  {
    name: "allset特典 双人镭射票",
    description: "镭射票",
    price: 14000,
    imageUrl: "/products/bubble-laser-ticket.png",
    category: "BUBBLE系列",
    sortIndex: 180,
    soldOut: false,
  },
  {
    name: "隐德来希冬装款（徽章+透卡）",
    description: "徽章、透卡",
    price: 3500,
    imageUrl: "/products/fashion-endelise-winter.png",
    category: "时装系列",
    sortIndex: 110,
    soldOut: false,
  },
  {
    name: "史尔特尔音律款（徽章+透卡）",
    description: "徽章、透卡",
    price: 3500,
    imageUrl: "/products/fashion-surtr-music.png",
    category: "时装系列",
    sortIndex: 120,
    soldOut: false,
  },
  {
    name: "Ruby史尔特尔set（徽章+挂件）",
    description: "徽章、挂件",
    price: 4500,
    imageUrl: "/products/ruby-surtr-set.png",
    category: "RUBY系列",
    sortIndex: 50,
    soldOut: false,
  },
  {
    name: "Ruby史尔特尔立牌",
    description: "亚克力立牌",
    price: 4000,
    imageUrl: "/products/ruby-surtr-stand.png",
    category: "RUBY系列",
    sortIndex: 70,
    soldOut: false,
  },
  {
    name: "allset特典 双人贝壳光透卡",
    description: "贝壳光透卡",
    price: 17000,
    imageUrl: "/products/ruby-shell-card.png",
    category: "RUBY系列",
    sortIndex: 90,
    soldOut: false,
  },
  {
    name: "Ruby隐德来希set（徽章+挂件）",
    description: "徽章、挂件",
    price: 4500,
    imageUrl: "/products/ruby-endelise-set.png",
    category: "RUBY系列",
    sortIndex: 60,
    soldOut: false,
  },
  {
    name: "Ruby隐德来希立牌",
    description: "亚克力立牌",
    price: 4000,
    imageUrl: "/products/ruby-endelise-stand.png",
    category: "RUBY系列",
    sortIndex: 80,
    soldOut: false,
  },
  {
    name: "冰激凌set（徽章+镭射票+立牌）",
    description: "徽章、镭射票、立牌",
    price: 6000,
    imageUrl: "/products/ice-cream-set.png",
    category: "单品",
    sortIndex: 30,
    soldOut: false,
  },
  {
    name: "史尔特尔PVC海报组",
    description: "PVC海报",
    price: 5000,
    imageUrl: "/products/surtr-pvc-posters.png",
    category: "单品",
    sortIndex: 40,
    soldOut: false,
  },
  {
    name: "Gliemmer",
    description: "FATE主题同人本",
    price: 6000,
    imageUrl: "/products/gliemmer.png",
    category: "单品",
    sortIndex: 10,
    soldOut: false,
  },
  {
    name: "明日香生日纪念",
    description: "明日香主题同人本",
    price: 7000,
    imageUrl: "/products/asuka-birthday.png",
    category: "单品",
    sortIndex: 20,
    soldOut: false,
  },
  {
    name: "说明",
    description: "",
    price: 0,
    imageUrl: "/products/notice-blank.png",
    category: null,
    sortIndex: 100,
    soldOut: false,
    notice: true,
  },
];

async function main() {
  console.log("开始填充商品...");

  const removed = await prisma.product.deleteMany({
    where: { name: { notIn: products.map((product) => product.name) } },
  });

  let created = 0;
  let updated = 0;
  for (const product of products) {
    const existing = await prisma.product.findFirst({
      where: { name: product.name },
      select: { id: true },
    });
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          description: product.description,
          price: product.price,
          imageUrl: product.imageUrl,
          category: product.category,
          soldOut: product.soldOut,
          notice: "notice" in product ? Boolean(product.notice) : false,
          sortIndex: product.sortIndex,
        },
      });
      updated += 1;
    } else {
      await prisma.product.create({ data: product });
      created += 1;
    }
  }

  const total = await prisma.product.count();
  console.log(`移除 ${removed.count} 个旧商品，更新 ${updated} 个，新增 ${created} 个，当前共 ${total} 个`);
}

main()
  .catch((error) => {
    console.error("填充数据错误:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
