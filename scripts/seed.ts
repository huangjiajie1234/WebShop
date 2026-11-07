import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("开始填充示例数据...");

  const products = [
    {
      name: "手工陶瓷茶杯",
      description: "采用传统工艺制作的手工陶瓷茶杯，温润质感，每一只都独一无二。适合品茗时光。",
      price: 12800,
      imageUrl: "/placeholder-product.svg",
      category: "茶具",
      soldOut: false,
    },
    {
      name: "日式竹编茶叶罐",
      description: "精选天然竹材编织而成，通风透气，有效保持茶叶新鲜。优雅简约的设计融入日常。",
      price: 8900,
      imageUrl: "/placeholder-product.svg",
      category: "茶具",
      soldOut: false,
    },
    {
      name: "亚麻桌旗",
      description: "100%天然亚麻材质，柔软亲肤。简约大方的设计为餐桌增添温暖氛围。",
      price: 15600,
      imageUrl: "/placeholder-product.svg",
      category: "家居",
      soldOut: false,
    },
    {
      name: "铜质烛台",
      description: "黄铜材质，手工打磨。简洁的线条设计，营造温馨的居家氛围。",
      price: 24500,
      imageUrl: "/placeholder-product.svg",
      category: "家居",
      soldOut: false,
    },
    {
      name: "有机棉帆布包",
      description: "采用有机棉帆布制作，环保耐用。大容量设计，适合日常通勤和购物使用。",
      price: 18900,
      imageUrl: "/placeholder-product.svg",
      category: "配饰",
      soldOut: false,
    },
    {
      name: "手工皮革笔记本",
      description: "意大利植鞣革封面，内页采用无酸纸张。随时间使用呈现独特光泽，是书写的好伴侣。",
      price: 32000,
      imageUrl: "/placeholder-product.svg",
      category: "文具",
      soldOut: false,
    },
  ];

  for (const product of products) {
    await prisma.product.create({
      data: product,
    });
  }

  console.log(`已创建 ${products.length} 个示例商品`);
}

main()
  .catch((error) => {
    console.error("填充数据错误:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
