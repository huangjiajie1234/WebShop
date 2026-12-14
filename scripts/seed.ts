import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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
    name: "汝窑盖碗",
    description: "天青色釉面，开片自然。三才盖碗便于注水出汤，适合日常工夫茶。",
    price: 16800,
    imageUrl: "/placeholder-product.svg",
    category: "茶具",
    soldOut: false,
  },
  {
    name: "粗陶公道杯",
    description: "手拉坯成型，胎土厚实。分茶均匀，也可用作小花器。",
    price: 9600,
    imageUrl: "/placeholder-product.svg",
    category: "茶具",
    soldOut: false,
  },
  {
    name: "黑釉茶则",
    description: "铁胎黑釉，口沿微收。取茶时不易洒落，握持舒适。",
    price: 5800,
    imageUrl: "/placeholder-product.svg",
    category: "茶具",
    soldOut: false,
  },
  {
    name: "竹制茶盘",
    description: "老竹拼接，排水槽隐于盘底。体积适中，适合二人茶席。",
    price: 21900,
    imageUrl: "/placeholder-product.svg",
    category: "茶具",
    soldOut: false,
  },
  {
    name: "白瓷品茗杯组",
    description: "德化白瓷四杯一套，薄胎透光。杯口微撇，聚香不烫手。",
    price: 15200,
    imageUrl: "/placeholder-product.svg",
    category: "茶具",
    soldOut: false,
  },
  {
    name: "铸铁茶壶",
    description: "南部铁器工艺，内壁珐琅。保温持久，可直接坐炉。",
    price: 48600,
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
    name: "陶瓷花器",
    description: "哑光釉面，瓶口不对称。插一两枝花即可立于案头。",
    price: 19800,
    imageUrl: "/placeholder-product.svg",
    category: "家居",
    soldOut: false,
  },
  {
    name: "藤编收纳篮",
    description: "印尼藤手工编织，带提手。可放毛毯、杂志或换季衣物。",
    price: 17600,
    imageUrl: "/placeholder-product.svg",
    category: "家居",
    soldOut: false,
  },
  {
    name: "黄铜香薰炉",
    description: "小巧香炉，炉盖镂空云纹。可燃盘香或放置香囊。",
    price: 26800,
    imageUrl: "/placeholder-product.svg",
    category: "家居",
    soldOut: false,
  },
  {
    name: "棉麻餐垫",
    description: "双层缝制，四件套。吸湿耐磨，水洗后更柔软。",
    price: 11200,
    imageUrl: "/placeholder-product.svg",
    category: "家居",
    soldOut: false,
  },
  {
    name: "橡木托盘",
    description: "北美白橡，边缘倒圆。早餐或茶点都可整盘端出。",
    price: 23400,
    imageUrl: "/placeholder-product.svg",
    category: "家居",
    soldOut: false,
  },
  {
    name: "羊毛毡杯垫",
    description: "厚实羊毛毡，四色一组。隔热吸水，桌面不留圈痕。",
    price: 6400,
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
    name: "羊毛围巾",
    description: "内蒙古细羊毛，素色织纹。轻薄保暖，可围可披。",
    price: 27600,
    imageUrl: "/placeholder-product.svg",
    category: "配饰",
    soldOut: false,
  },
  {
    name: "黄铜发簪",
    description: "一根黄铜簪，尾端小圆球。盘发或别在布包上均可。",
    price: 8800,
    imageUrl: "/placeholder-product.svg",
    category: "配饰",
    soldOut: false,
  },
  {
    name: "皮革钥匙扣",
    description: "植鞣革条加黄铜环。用得越久颜色越深。",
    price: 7200,
    imageUrl: "/placeholder-product.svg",
    category: "配饰",
    soldOut: false,
  },
  {
    name: "棉麻发带",
    description: "窄幅织带，可调节松紧。洗脸、读书时把头发束起。",
    price: 4900,
    imageUrl: "/placeholder-product.svg",
    category: "配饰",
    soldOut: false,
  },
  {
    name: "陶瓷胸针",
    description: "手捏小瓷片，釉下彩。别在外套或草帽上。",
    price: 6800,
    imageUrl: "/placeholder-product.svg",
    category: "配饰",
    soldOut: false,
  },
  {
    name: "亚麻渔夫帽",
    description: "硬挺帽檐，内衬纯棉。防晒也挡细雨。",
    price: 16500,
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
  {
    name: "黄铜书签",
    description: "薄片黄铜，边缘抛光。夹页不伤纸，也可当信签压条。",
    price: 5400,
    imageUrl: "/placeholder-product.svg",
    category: "文具",
    soldOut: false,
  },
  {
    name: "棉布笔袋",
    description: "水洗棉帆布，铜拉链。可装钢笔、尺子和橡皮。",
    price: 7800,
    imageUrl: "/placeholder-product.svg",
    category: "文具",
    soldOut: false,
  },
  {
    name: "手帐印章",
    description: "枫木手柄，橡胶印面。日期与小图案两枚一套。",
    price: 9200,
    imageUrl: "/placeholder-product.svg",
    category: "文具",
    soldOut: false,
  },
  {
    name: "钢笔墨水",
    description: "染料墨，50 毫升玻璃瓶。色泽偏暖灰，书写流畅。",
    price: 8600,
    imageUrl: "/placeholder-product.svg",
    category: "文具",
    soldOut: false,
  },
  {
    name: "宣纸便签",
    description: "半生熟宣纸，八十张一叠。适合毛笔小字或钢笔速记。",
    price: 4200,
    imageUrl: "/placeholder-product.svg",
    category: "文具",
    soldOut: false,
  },
  {
    name: "木制镇纸",
    description: "黑胡桃一对，底部贴毡。压宣纸或信笺都稳。",
    price: 11800,
    imageUrl: "/placeholder-product.svg",
    category: "文具",
    soldOut: false,
  },
];

async function main() {
  console.log("开始填充示例数据...");

  const existing = await prisma.product.findMany({ select: { name: true } });
  const existingNames = new Set(existing.map((product) => product.name));
  const toCreate = products.filter((product) => !existingNames.has(product.name));

  for (const product of toCreate) {
    await prisma.product.create({
      data: product,
    });
  }

  const total = await prisma.product.count();
  console.log(`新增 ${toCreate.length} 个商品，当前共 ${total} 个`);
}

main()
  .catch((error) => {
    console.error("填充数据错误:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
