#!/bin/bash

# 手动API测试脚本
# 使用前请确保服务器运行在 http://localhost:43123

BASE_URL="http://localhost:43123"
echo "测试API端点: $BASE_URL"
echo ""

# 测试1: 获取所有商品
echo "=== 测试1: 获取商品列表 ==="
curl -s "$BASE_URL/api/products" | python3 -m json.tool | head -30
echo ""

# 测试2: 注册新用户
echo "=== 测试2: 注册新用户 ==="
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!",
    "name": "测试用户"
  }')
echo "$REGISTER_RESPONSE" | python3 -m json.tool
echo ""

# 测试3: 用户登录
echo "=== 测试3: 用户登录 ==="
echo "请通过浏览器测试登录功能"
echo "访问: $BASE_URL/login"
echo "邮箱: test@example.com"
echo "密码: Test123!"
echo ""

# 测试4: 管理员登录
echo "=== 测试4: 管理员登录 ==="
echo "请通过浏览器测试管理员登录"
echo "访问: $BASE_URL/login"
echo "邮箱: owner@example.com"
echo "密码: ChangeMe123!"
echo ""

echo "=== 所有测试完成 ==="
echo "请手动测试以下功能:"
echo "1. 用户注册和登录"
echo "2. 浏览商品并添加到购物车"
echo "3. 购物车数量调整和删除"
echo "4. 管理员后台添加/编辑/删除商品"
echo "5. 商品售罄状态管理"
echo "6. 移动端响应式布局"
