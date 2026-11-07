# 部署指南

本文档提供臻选商城系统的完整部署说明。

## 快速部署(Docker)

### 前提条件

- Docker 20.10+
- Docker Compose V2+

### 步骤

1. **克隆仓库**

```bash
git clone <your-repo-url>
cd <your-repo-name>
```

2. **配置环境变量**

复制环境变量模板:

```bash
cp .env.example .env
```

编辑 `.env` 文件,设置以下关键变量:

```bash
# 生成安全密钥: openssl rand -base64 32
NEXTAUTH_SECRET="your-production-secret-key-here"

# 应用URL(生产环境替换为实际域名)
NEXTAUTH_URL="https://your-domain.com"

# 管理员账户(首次部署后建议修改)
OWNER_EMAIL="admin@your-domain.com"
OWNER_PASSWORD="your-secure-password-here"

# 数据库连接(Docker Compose会自动使用这些凭据)
DATABASE_URL="postgresql://shop:shoppass@db:5432/shop?schema=public"
```

3. **启动服务**

```bash
docker-compose up -d
```

首次启动会自动执行:
- 数据库迁移
- 创建管理员账户
- 填充示例数据

4. **访问应用**

- 前台: http://localhost:3000
- 管理后台: http://localhost:3000/admin (使用管理员账户登录)

## 生产部署

### 使用自定义域名

1. 更新 `.env` 中的 `NEXTAUTH_URL`:

```bash
NEXTAUTH_URL="https://shop.yourdomain.com"
```

2. 配置反向代理(Nginx示例):

```nginx
server {
    listen 80;
    server_name shop.yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name shop.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 数据持久化

Docker Compose配置已包含数据卷:

```yaml
volumes:
  postgres_data:
```

数据库数据将持久保存在Docker卷中。

### 备份数据库

```bash
# 导出数据库
docker-compose exec db pg_dump -U shop shop > backup.sql

# 恢复数据库
docker-compose exec -T db psql -U shop shop < backup.sql
```

## 手动部署(无Docker)

### 前提条件

- Node.js 20+
- PostgreSQL 14+

### 步骤

1. **安装依赖**

```bash
npm install
```

2. **配置数据库**

创建PostgreSQL数据库和用户:

```sql
CREATE USER shop WITH PASSWORD 'shoppass';
CREATE DATABASE shop OWNER shop;
GRANT ALL PRIVILEGES ON DATABASE shop TO shop;
```

3. **配置环境变量**

复制并编辑 `.env`:

```bash
cp .env.example .env
# 编辑.env文件,设置DATABASE_URL和其他变量
```

4. **运行数据库迁移**

```bash
npx prisma generate
npx prisma db push
```

5. **初始化管理员账户**

```bash
npm run init:owner
```

6. **填充示例数据(可选)**

```bash
npm run db:seed
```

7. **构建应用**

```bash
npm run build
```

8. **启动应用**

```bash
npm start
```

应用将在 http://localhost:3000 启动。

## 环境变量说明

| 变量名 | 必需 | 说明 | 示例 |
|--------|------|------|------|
| `DATABASE_URL` | ✅ | PostgreSQL连接字符串 | `postgresql://user:pass@host:5432/db` |
| `NEXTAUTH_SECRET` | ✅ | NextAuth加密密钥(32字节) | 使用 `openssl rand -base64 32` 生成 |
| `NEXTAUTH_URL` | ✅ | 应用完整URL | `https://shop.example.com` |
| `OWNER_EMAIL` | ✅ | 管理员邮箱 | `admin@example.com` |
| `OWNER_PASSWORD` | ✅ | 管理员密码 | 至少8位,包含大小写字母和数字 |

## 安全建议

### 密码安全

- 管理员密码至少12位
- 包含大小写字母、数字和特殊字符
- 首次部署后立即修改默认密码

### 密钥管理

- 生产环境必须使用强随机密钥
- 不要在代码中硬编码密钥
- 不要将 `.env` 文件提交到版本控制

### HTTPS

- 生产环境必须启用HTTPS
- 使用Let's Encrypt等服务获取免费证书
- 配置HSTS头部增强安全性

### 数据库

- 使用强密码
- 限制数据库访问仅来自应用服务器
- 定期备份数据

## 故障排除

### 应用无法启动

检查:
1. 数据库是否可访问
2. 环境变量是否正确配置
3. 端口3000是否被占用

查看日志:

```bash
docker-compose logs -f app
```

### 数据库连接失败

检查:
1. PostgreSQL服务是否运行
2. `DATABASE_URL` 是否正确
3. 数据库用户权限是否正确

测试连接:

```bash
docker-compose exec db psql -U shop shop
```

### 管理员无法登录

重置管理员密码:

```bash
# 更新.env中的OWNER_PASSWORD
# 重新运行初始化脚本
npm run init:owner
```

## 监控和维护

### 查看应用日志

```bash
# 查看所有服务日志
docker-compose logs -f

# 只查看应用日志
docker-compose logs -f app

# 只查看数据库日志
docker-compose logs -f db
```

### 重启服务

```bash
# 重启所有服务
docker-compose restart

# 只重启应用
docker-compose restart app
```

### 更新应用

```bash
# 拉取最新代码
git pull

# 重新构建并启动
docker-compose up -d --build
```

## 性能优化

### 数据库索引

Prisma已自动创建基本索引。如需优化查询性能,可添加额外索引:

```sql
-- 按分类查询优化
CREATE INDEX idx_products_category ON products(category);

-- 购物车查询优化
CREATE INDEX idx_cart_items_user_product ON cart_items(user_id, product_id);
```

### 应用缓存

考虑添加Redis缓存:
- 商品列表缓存
- 用户session缓存
- API响应缓存

### CDN加速

- 配置CDN缓存静态资源
- 使用Next.js Image优化图片
- 启用Gzip/Brotli压缩

## 扩展部署

### 负载均衡

使用多个应用实例配合负载均衡器:

```yaml
services:
  app1:
    build: .
    # ...
  app2:
    build: .
    # ...
  nginx:
    image: nginx
    # 配置负载均衡
```

### 数据库主从复制

配置PostgreSQL主从复制以提高读性能和可用性。

### 容器编排

使用Kubernetes部署以获得更好的可扩展性和容错能力。

## 许可证

MIT
