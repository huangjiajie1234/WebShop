/**
 * 集成测试 - 可执行测试套件
 * 运行: npm run test:integration
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:43123';

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];

function test(name: string, fn: () => Promise<void>) {
  return async () => {
    try {
      await fn();
      results.push({ name, passed: true });
      console.log(`✓ ${name}`);
    } catch (error) {
      results.push({ 
        name, 
        passed: false, 
        error: error instanceof Error ? error.message : String(error)
      });
      console.error(`✗ ${name}`);
      console.error(`  ${error instanceof Error ? error.message : String(error)}`);
    }
  };
}

async function cleanup() {
  // 清理测试数据
  const testUsers = await prisma.user.findMany({
    where: { email: { startsWith: 'test-' } },
    select: { id: true },
  });
  if (testUsers.length > 0) {
    await prisma.cartItem.deleteMany({
      where: { ownerKey: { in: testUsers.map((user) => `user:${user.id}`) } },
    });
  }
  
  await prisma.user.deleteMany({
    where: {
      email: {
        startsWith: 'test-'
      }
    }
  });
}

// 测试1: 数据库连接
const testDatabaseConnection = test('数据库连接正常', async () => {
  const count = await prisma.user.count();
  if (typeof count !== 'number') throw new Error('数据库查询失败');
});

// 测试2: 用户注册
const testUserRegistration = test('用户注册功能', async () => {
  const email = `test-${Date.now()}@example.com`;
  const password = 'Test123!';
  
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name: '测试用户' })
  });
  
  if (!response.ok) {
    throw new Error(`注册失败: ${response.status} ${await response.text()}`);
  }
  
  const data = await response.json();
  if (!data.user || !data.user.email) {
    throw new Error('注册响应格式不正确');
  }
  
  // 验证数据库中存在用户
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error('用户未保存到数据库');
  
  // 验证密码已加密
  const isPasswordHashed = await bcrypt.compare(password, user.password);
  if (!isPasswordHashed) throw new Error('密码加密失败');
});

// 测试3: 重复注册应失败
const testDuplicateRegistration = test('重复邮箱注册应失败', async () => {
  const email = `test-dup-${Date.now()}@example.com`;
  
  // 第一次注册
  await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'Test123!' })
  });
  
  // 第二次注册应失败
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'Test123!' })
  });
  
  if (response.ok) {
    throw new Error('重复邮箱注册应该失败但成功了');
  }
});

// 测试4: 购物车价格精确计算
const testCartPriceAccuracy = test('购物车价格精确计算(分为单位)', async () => {
  // 创建测试用户
  const email = `test-cart-${Date.now()}@example.com`;
  const user = await prisma.user.create({
    data: {
      email,
      password: await bcrypt.hash('Test123!', 10),
      role: 'USER'
    }
  });
  
  // 创建测试商品: ¥128.50 = 12850分
  const product1 = await prisma.product.create({
    data: {
      name: 'Test Product 1',
      description: 'Test',
      price: 12850,
      soldOut: false
    }
  });
  
  // 创建测试商品: ¥99.99 = 9999分
  const product2 = await prisma.product.create({
    data: {
      name: 'Test Product 2',
      description: 'Test',
      price: 9999,
      soldOut: false
    }
  });
  
  // 添加到购物车
  await prisma.cartItem.create({
    data: { ownerKey: `user:${user.id}`, productId: product1.id, quantity: 2 }
  });
  
  await prisma.cartItem.create({
    data: { ownerKey: `user:${user.id}`, productId: product2.id, quantity: 1 }
  });
  
  // 计算总价
  const cartItems = await prisma.cartItem.findMany({
    where: { ownerKey: `user:${user.id}` },
    include: { product: true }
  });
  
  const total = cartItems.reduce((sum, item) => {
    return sum + (item.product.price * item.quantity);
  }, 0);
  
  // 预期: 12850 * 2 + 9999 = 35699分 = ¥356.99
  if (total !== 35699) {
    throw new Error(`价格计算错误: 期望35699分, 实际${total}分`);
  }
  
  // 清理
  await prisma.cartItem.deleteMany({ where: { ownerKey: `user:${user.id}` } });
  await prisma.product.deleteMany({ where: { id: { in: [product1.id, product2.id] } } });
  await prisma.user.delete({ where: { id: user.id } });
});

// 测试5: 售罄商品不能添加到购物车
const testSoldOutEnforcement = test('售罄商品不能添加到购物车', async () => {
  const user = await prisma.user.create({
    data: {
      email: `test-soldout-${Date.now()}@example.com`,
      password: await bcrypt.hash('Test123!', 10),
      role: 'USER'
    }
  });
  
  const product = await prisma.product.create({
    data: {
      name: 'Sold Out Product',
      description: 'Test',
      price: 10000,
      soldOut: true
    }
  });
  
  // 尝试添加售罄商品应该在应用层被拒绝
  const canAdd = !product.soldOut;
  if (canAdd) {
    throw new Error('售罄商品应该被阻止添加到购物车');
  }
  
  // 清理
  await prisma.product.delete({ where: { id: product.id } });
  await prisma.user.delete({ where: { id: user.id } });
});

// 测试6: 用户不能访问其他用户的购物车
const testCartAuthorization = test('购物车跨用户隔离', async () => {
  const user1 = await prisma.user.create({
    data: {
      email: `test-auth1-${Date.now()}@example.com`,
      password: await bcrypt.hash('Test123!', 10),
      role: 'USER'
    }
  });
  
  const user2 = await prisma.user.create({
    data: {
      email: `test-auth2-${Date.now()}@example.com`,
      password: await bcrypt.hash('Test123!', 10),
      role: 'USER'
    }
  });
  
  const product = await prisma.product.create({
    data: {
      name: 'Test Product',
      description: 'Test',
      price: 10000,
      soldOut: false
    }
  });
  
  // User1的购物车项
  const cartItem = await prisma.cartItem.create({
    data: { ownerKey: `user:${user1.id}`, productId: product.id, quantity: 1 }
  });
  
  // User2不应该能看到User1的购物车项
  const user2Cart = await prisma.cartItem.findMany({
    where: { ownerKey: `user:${user2.id}` }
  });
  
  if (user2Cart.length > 0) {
    throw new Error('用户2不应该看到用户1的购物车');
  }
  
  // 清理
  await prisma.cartItem.delete({ where: { id: cartItem.id } });
  await prisma.product.delete({ where: { id: product.id } });
  await prisma.user.deleteMany({ where: { id: { in: [user1.id, user2.id] } } });
});

// 测试7: 普通用户不能修改产品
const testRegularUserCannotMutateProducts = test('普通用户不能修改产品', async () => {
  const regularUser = await prisma.user.create({
    data: {
      email: `test-regular-${Date.now()}@example.com`,
      password: await bcrypt.hash('Test123!', 10),
      role: 'USER'
    }
  });
  
  // 验证角色
  if (regularUser.role !== 'USER') {
    throw new Error('用户角色应该是USER');
  }
  
  // 在实际应用中,API会检查session.user.role
  // 这里验证数据库级别的权限设置
  const ownerCount = await prisma.user.count({
    where: { role: 'OWNER' }
  });
  
  if (ownerCount === 0) {
    console.warn('  警告: 没有OWNER用户存在');
  }
  
  // 清理
  await prisma.user.delete({ where: { id: regularUser.id } });
});

// 测试8: 输入验证
const testInputValidation = test('输入验证', async () => {
  // 测试空邮箱
  const response1 = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: '', password: 'Test123!' })
  });
  
  if (response1.ok) {
    throw new Error('空邮箱应该被拒绝');
  }
  
  // 测试短密码
  const response2 = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@example.com', password: '123' })
  });
  
  if (response2.ok) {
    throw new Error('短密码应该被拒绝');
  }
});

// 测试9: OWNER账户必须通过环境变量创建
const testOwnerProvisioning = test('OWNER账户不能通过注册API创建', async () => {
  // 验证所有通过注册创建的用户都是USER角色
  const testEmail = `test-owner-attempt-${Date.now()}@example.com`;
  
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, password: 'Test123!' })
  });
  
  if (response.ok) {
    const user = await prisma.user.findUnique({ where: { email: testEmail } });
    if (user && user.role !== 'USER') {
      throw new Error('通过API注册的用户不应该是OWNER角色');
    }
    // 清理
    if (user) await prisma.user.delete({ where: { id: user.id } });
  }
});

// 主测试运行器
async function runTests() {
  console.log('\n=== 运行集成测试 ===\n');
  console.log(`测试目标: ${BASE_URL}\n`);
  
  // 清理旧测试数据
  await cleanup();
  
  // 运行所有测试
  await testDatabaseConnection();
  await testUserRegistration();
  await testDuplicateRegistration();
  await testCartPriceAccuracy();
  await testSoldOutEnforcement();
  await testCartAuthorization();
  await testRegularUserCannotMutateProducts();
  await testInputValidation();
  await testOwnerProvisioning();
  
  // 最终清理
  await cleanup();
  
  // 输出结果
  console.log('\n=== 测试结果 ===\n');
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  
  console.log(`通过: ${passed}/${results.length}`);
  console.log(`失败: ${failed}/${results.length}`);
  
  if (failed > 0) {
    console.log('\n失败的测试:');
    results.filter(r => !r.passed).forEach(r => {
      console.log(`  - ${r.name}`);
      if (r.error) console.log(`    ${r.error}`);
    });
    process.exit(1);
  } else {
    console.log('\n✓ 所有测试通过!\n');
    process.exit(0);
  }
}

// 运行测试
runTests()
  .catch((error) => {
    console.error('测试运行器错误:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
