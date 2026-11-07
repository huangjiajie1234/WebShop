# GitHub交付和云部署指南

## 当前状态

### ✅ 已完成
- 完整功能实现和测试
- Origin仓库(source of truth)
- 生产构建验证
- 安全审计通过

### ❌ 待完成
- GitHub交付
- 云端部署

## 一、GitHub交付

### 方案:手动推送到GitHub

**当前仓库状态:**
- 类型: 纯Origin仓库(非GitHub镜像)
- URL: https://origin.cursor.com/312019748/tmp-087e03865efab884.git
- 可见性: private

**交付步骤:**

#### 步骤1:在GitHub创建仓库

1. 访问 https://github.com/new
2. 创建新仓库(public或private)
3. 不要初始化README、.gitignore或license
4. 记录仓库URL

#### 步骤2:推送代码到GitHub

```bash
cd /workspace

# 添加GitHub remote
git remote add github https://github.com/[your-username]/[repo-name].git

# 推送代码
git push github main

# 可选:设置GitHub为额外推送目标
git remote set-url --add --push origin https://github.com/[your-username]/[repo-name].git
```

#### 步骤3:验证

```bash
# 查看所有remotes
git remote -v

# 应该看到:
# origin  https://origin.cursor.com/... (fetch)
# origin  https://origin.cursor.com/... (push)
# github  https://github.com/... (fetch)
# github  https://github.com/... (push)
```

**注意事项:**
- Origin保持为source of truth
- GitHub作为公开展示/协作平台
- .env文件不会被推送(已在.gitignore中)
- 所有敏感信息已排除

## 二、云端部署

### 支持的部署选项

#### 选项A:Vercel + Neon PostgreSQL(推荐)

**优点:**
- Next.js原生支持
- 免费层可用
- 自动HTTPS
- 全球CDN

**步骤:**

1. **安装Vercel CLI**
```bash
npm i -g vercel
vercel login
```

2. **创建Neon数据库**
- 访问 https://neon.tech
- 创建项目
- 获取连接字符串

3. **配置环境变量**

在Vercel项目设置中添加:
```
DATABASE_URL=postgresql://[neon-connection-string]
NEXTAUTH_SECRET=[generated-by-openssl-rand-base64-32]
NEXTAUTH_URL=https://[your-app].vercel.app
OWNER_EMAIL=[your-admin-email]
OWNER_PASSWORD=[your-secure-password]
```

4. **部署**
```bash
cd /workspace
vercel --prod
```

5. **初始化管理员**

部署后运行一次性命令:
```bash
vercel env pull .env.production
npm run init:owner
```

**成本:** 免费(Hobby层)

---

#### 选项B:Railway

**优点:**
- 一体化平台
- 内置PostgreSQL
- 自动部署
- 简单配置

**步骤:**

1. **创建Railway项目**
- 访问 https://railway.app
- 连接GitHub仓库(需先完成GitHub交付)
- 或从模板创建

2. **添加PostgreSQL**
- 在Railway项目中添加PostgreSQL插件
- Railway自动生成DATABASE_URL

3. **配置环境变量**

在Railway设置中添加:
```
NEXTAUTH_SECRET=[generated]
NEXTAUTH_URL=https://[app-name].up.railway.app
OWNER_EMAIL=[admin-email]
OWNER_PASSWORD=[secure-password]
```

4. **部署**
- Railway自动检测Next.js并部署
- 首次部署后,运行init:owner命令

**成本:** $5/月起

---

#### 选项C:Render

**优点:**
- 免费层可用
- 支持Docker
- 自动部署

**步骤:**

1. **创建Web Service**
- 访问 https://render.com
- 从GitHub仓库创建Web Service

2. **添加PostgreSQL**
- 创建PostgreSQL实例
- 获取内部连接字符串

3. **配置**
- Build Command: `npm install && npm run build`
- Start Command: `npm start`

4. **环境变量**

```
DATABASE_URL=[render-postgres-url]
NEXTAUTH_SECRET=[generated]
NEXTAUTH_URL=https://[app-name].onrender.com
OWNER_EMAIL=[admin-email]
OWNER_PASSWORD=[secure-password]
```

**成本:** 免费层可用(有限制)

---

#### 选项D:自托管VPS(Docker)

**适用于:**
- 完全控制需求
- 已有VPS服务器

**要求:**
- Docker 20.10+
- Docker Compose V2+
- 域名(可选)

**步骤:**

1. **克隆仓库**
```bash
git clone https://github.com/[your-username]/[repo-name].git
cd [repo-name]
```

2. **配置环境变量**
```bash
cp .env.example .env
nano .env  # 编辑环境变量
```

3. **启动服务**
```bash
docker-compose up -d
```

4. **配置反向代理(Nginx)**

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

5. **启用HTTPS(Let's Encrypt)**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

**成本:** VPS费用(约$5-20/月)

---

## 三、部署后验证

### 检查清单

#### 1. 健康检查
```bash
curl https://your-domain.com
# 应该返回HTML
```

#### 2. API测试
```bash
curl https://your-domain.com/api/products
# 应该返回JSON产品列表
```

#### 3. 数据库连接
- 尝试注册新用户
- 检查用户是否保存到数据库

#### 4. 管理员登录
- 使用配置的OWNER_EMAIL和OWNER_PASSWORD登录
- 访问 /admin 确认权限正常

#### 5. 运行生产测试

```bash
# 设置测试URL
export TEST_BASE_URL=https://your-domain.com

# 运行测试(在本地)
npm run test:integration
```

### 常见问题

#### 问题1:数据库连接失败

**症状:** 500错误,日志显示数据库连接超时

**解决:**
- 验证DATABASE_URL格式正确
- 确认数据库实例在运行
- 检查防火墙规则
- Vercel需要使用pooling连接字符串

#### 问题2:NextAuth错误

**症状:** 登录后立即登出

**解决:**
- 确认NEXTAUTH_URL与实际域名匹配
- NEXTAUTH_SECRET必须是32字节的强随机密钥
- 检查cookie设置(HTTPS环境)

#### 问题3:管理员无法访问后台

**症状:** /admin重定向到首页

**解决:**
- 确认已运行init:owner脚本
- 检查用户role是否为"OWNER"
- 清除浏览器cookie重新登录

## 四、安全配置检查

### 部署前必做

#### 1. 生成新的密钥

```bash
# 生成NEXTAUTH_SECRET
openssl rand -base64 32
```

#### 2. 设置强管理员密码

要求:
- 至少12个字符
- 包含大小写字母
- 包含数字
- 包含特殊字符

示例生成器:
```bash
openssl rand -base64 18
```

#### 3. 验证环境变量

```bash
# 检查所有必需变量
echo $DATABASE_URL
echo $NEXTAUTH_SECRET
echo $NEXTAUTH_URL
echo $OWNER_EMAIL
echo $OWNER_PASSWORD
```

#### 4. 禁用开发模式

确认生产环境:
```bash
echo $NODE_ENV  # 应该是"production"
```

### 部署后必做

#### 1. 删除示例数据

```bash
# 如果不需要示例商品
# 在生产数据库中手动删除测试数据
```

#### 2. 修改管理员密码

- 首次登录后立即修改
- 使用强密码
- 定期更换

#### 3. 配置备份

数据库自动备份:
- Neon: 内置备份
- Railway: 配置备份策略
- 自托管: 配置cron备份

## 五、监控和维护

### 日志监控

**Vercel:**
```bash
vercel logs --prod
```

**Railway:**
- 在控制台查看实时日志

**Docker:**
```bash
docker-compose logs -f app
```

### 性能监控

建议集成:
- Vercel Analytics(Vercel部署)
- Sentry(错误追踪)
- New Relic或Datadog(APM)

### 更新部署

**Vercel/Railway/Render:**
```bash
git push github main
# 自动触发重新部署
```

**Docker自托管:**
```bash
git pull
docker-compose down
docker-compose build
docker-compose up -d
```

## 六、成本估算

| 平台 | 应用 | 数据库 | 总计/月 |
|------|------|--------|---------|
| Vercel + Neon | 免费 | 免费 | $0 |
| Railway | $5 | 包含 | $5 |
| Render | 免费* | $7 | $7 |
| VPS(DigitalOcean) | $6 | 包含 | $6 |

\* Render免费层有限制(750小时/月,自动休眠)

## 七、需要的信息

### 完成GitHub交付需要:
1. GitHub用户名
2. 仓库名称
3. 可见性(public/private)

### 完成云端部署需要:
1. 选择的部署平台
2. 管理员邮箱
3. 管理员密码(安全传递)
4. 域名(可选)

**提供这些信息后,我可以完成部署配置。**
