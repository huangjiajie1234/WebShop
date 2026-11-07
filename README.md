# 臻选商城

一个生产级的中文电商展示平台,支持产品浏览、购物车管理和管理员后台。

## 功能特性

- **产品展示** - 优雅的产品目录页面,支持分类和库存状态
- **购物车系统** - 完整的购物车功能,支持数量调整和价格计算
- **用户认证** - 基于NextAuth.js的完整认证系统
- **管理后台** - 仅管理员可访问的产品管理界面
- **库存管理** - 售罄商品标记和购物车验证
- **响应式设计** - 适配桌面和移动设备

## 技术栈

- **框架**: Next.js 16 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS + shadcn/ui
- **数据库**: PostgreSQL
- **ORM**: Prisma
- **认证**: NextAuth.js v5
- **部署**: Docker + Docker Compose

## 快速开始

### 使用Docker (推荐)

1. 克隆项目

```bash
git clone <your-repo-url>
cd <your-repo-name>
```

2. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件,设置管理员账户:

```bash
NEXTAUTH_SECRET="your-secret-key-here"  # 使用 openssl rand -base64 32 生成
NEXTAUTH_URL="http://localhost:3000"
OWNER_EMAIL="admin@example.com"
OWNER_PASSWORD="your-secure-password"
DATABASE_URL="postgresql://shop:shoppass@db:5432/shop?schema=public"
```

3. 启动应用

```bash
docker-compose up -d
```

应用将在 http://localhost:3000 启动

### 本地开发

1. 安装依赖

```bash
npm install
```

2. 启动PostgreSQL数据库

```bash
docker-compose up -d db
```

3. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件

4. 运行数据库迁移

```bash
npm run db:push
```

5. 生成Prisma客户端

```bash
npm run db:generate
```

6. 创建管理员账户

```bash
npm run init:owner
```

7. 填充示例数据 (可选)

```bash
npm run db:seed
```

8. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:43123

## 管理员设置

### 首次部署

管理员账户在应用启动时自动创建,使用环境变量中配置的邮箱和密码。

### 修改管理员密码

1. 更新 `.env` 文件中的 `OWNER_PASSWORD`
2. 运行初始化脚本:

```bash
npm run init:owner
```

### 安全注意事项

- **生产环境务必修改默认密码**
- 使用强密码 (至少12位,包含大小写字母、数字和特殊字符)
- 妥善保管 `.env` 文件,不要提交到版本控制
- 使用 `openssl rand -base64 32` 生成安全的 `NEXTAUTH_SECRET`

## 使用指南

### 用户功能

1. **注册账户** - 访问 `/register` 创建新账户
2. **浏览商品** - 主页展示所有可用商品
3. **添加到购物车** - 点击商品的"加入购物车"按钮
4. **管理购物车** - 在 `/cart` 页面调整数量或删除商品
5. **查看总价** - 购物车自动计算可购买商品的总价

### 管理员功能

1. 使用管理员邮箱登录
2. 点击用户菜单,选择"管理后台"
3. 在管理后台可以:
   - 添加新商品
   - 编辑商品信息(名称、描述、价格、图片、分类)
   - 标记商品为售罄状态
   - 删除商品

### 价格说明

所有价格以"分"为单位存储在数据库中,确保精确的货币计算。

- 在API中传入价格时: `12800` 表示 ¥128.00
- 在管理界面输入价格时: 直接输入元,如 `128.00`

## 数据库Schema

### User (用户)

- `id` - 用户ID
- `email` - 邮箱 (唯一)
- `password` - 加密密码
- `name` - 姓名 (可选)
- `role` - 角色 (`USER` 或 `OWNER`)

### Product (商品)

- `id` - 商品ID
- `name` - 商品名称
- `description` - 商品描述
- `price` - 价格 (分)
- `imageUrl` - 图片URL
- `category` - 分类
- `soldOut` - 是否售罄

### CartItem (购物车项)

- `id` - 购物车项ID
- `userId` - 用户ID
- `productId` - 商品ID
- `quantity` - 数量

## API路由

### 认证

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/signin` - 用户登录
- `POST /api/auth/signout` - 用户登出

### 商品

- `GET /api/products` - 获取所有商品
- `POST /api/products` - 创建商品 (仅管理员)
- `GET /api/products/[id]` - 获取单个商品
- `PATCH /api/products/[id]` - 更新商品 (仅管理员)
- `DELETE /api/products/[id]` - 删除商品 (仅管理员)

### 购物车

- `GET /api/cart` - 获取购物车
- `POST /api/cart` - 添加到购物车
- `PATCH /api/cart/[id]` - 更新购物车项数量
- `DELETE /api/cart/[id]` - 删除购物车项

## 部署

### Docker生产部署

1. 构建镜像

```bash
docker build -t shop-app .
```

2. 配置生产环境变量

创建 `.env.production` 文件:

```bash
DATABASE_URL="postgresql://user:password@your-db-host:5432/shop"
NEXTAUTH_SECRET="your-production-secret"
NEXTAUTH_URL="https://your-domain.com"
OWNER_EMAIL="admin@your-domain.com"
OWNER_PASSWORD="your-secure-password"
```

3. 使用docker-compose启动

```bash
docker-compose -f docker-compose.yml up -d
```

### 环境变量说明

| 变量名 | 必需 | 说明 |
|--------|------|------|
| `DATABASE_URL` | 是 | PostgreSQL连接字符串 |
| `NEXTAUTH_SECRET` | 是 | NextAuth加密密钥 |
| `NEXTAUTH_URL` | 是 | 应用完整URL |
| `OWNER_EMAIL` | 是 | 管理员邮箱 |
| `OWNER_PASSWORD` | 是 | 管理员密码 |

## 测试

运行类型检查:

```bash
npm run build
```

## 项目结构

```
.
├── app/                    # Next.js App Router
│   ├── api/               # API路由
│   ├── admin/             # 管理后台页面
│   ├── cart/              # 购物车页面
│   ├── login/             # 登录页面
│   ├── register/          # 注册页面
│   └── page.tsx           # 主页
├── components/            # React组件
│   ├── ui/               # shadcn/ui组件
│   ├── header.tsx        # 导航栏
│   ├── product-list.tsx  # 商品列表
│   └── admin-product-list.tsx  # 管理商品列表
├── lib/                   # 工具库
│   ├── db.ts             # Prisma客户端
│   ├── auth.ts           # NextAuth配置
│   └── utils.ts          # 工具函数
├── prisma/
│   └── schema.prisma     # 数据库模型
├── scripts/
│   ├── init-owner.ts     # 初始化管理员
│   └── seed.ts           # 填充示例数据
├── types/
│   └── next-auth.d.ts    # TypeScript类型定义
├── docker-compose.yml     # Docker Compose配置
├── Dockerfile            # Docker镜像配置
└── README.md             # 项目文档
```

## 已知限制

- **不支持支付**: 这是一个展示型商城,不包含支付和订单提交功能
- **图片上传**: 当前仅支持通过URL添加图片,不支持文件上传
- **库存数量**: 只支持售罄状态标记,不支持精确的库存数量管理

## 许可证

MIT
