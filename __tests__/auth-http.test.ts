/**
 * HTTP层认证授权测试
 * 测试实际的HTTP handler认证和权限拒绝
 */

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

// 测试1: 未登录访问购物车API应返回401
const testUnauthenticatedCartAccess = test('未登录访问购物车API返回401', async () => {
  const response = await fetch(`${BASE_URL}/api/cart`, {
    method: 'GET',
    headers: { 'Cookie': '' }
  });
  
  if (response.status !== 401) {
    throw new Error(`期望401,实际${response.status}`);
  }
});

// 测试2: 未登录添加到购物车应返回401
const testUnauthenticatedAddToCart = test('未登录添加购物车返回401', async () => {
  const response = await fetch(`${BASE_URL}/api/cart`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Cookie': ''
    },
    body: JSON.stringify({ productId: 'test', quantity: 1 })
  });
  
  if (response.status !== 401) {
    throw new Error(`期望401,实际${response.status}`);
  }
});

// 测试3: 普通用户创建产品应返回403
const testRegularUserCreateProduct = test('普通用户创建产品返回403(需实际session)', async () => {
  // 注册普通用户
  const email = `test-http-${Date.now()}@example.com`;
  await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'Test123!' })
  });
  
  // 登录获取session
  const loginRes = await fetch(`${BASE_URL}/api/auth/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      email, 
      password: 'Test123!',
      callbackUrl: '/'
    }),
    redirect: 'manual'
  });
  
  const cookies = loginRes.headers.get('set-cookie') || '';
  
  // 尝试创建产品
  const createRes = await fetch(`${BASE_URL}/api/products`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Cookie': cookies
    },
    body: JSON.stringify({
      name: 'Test Product',
      description: 'Test',
      price: 10000
    })
  });
  
  if (createRes.status !== 403) {
    throw new Error(`期望403,实际${createRes.status}`);
  }
});

// 测试4: 无session修改产品应返回403
const testUnauthenticatedUpdateProduct = test('无session修改产品返回403', async () => {
  const response = await fetch(`${BASE_URL}/api/products/test-id`, {
    method: 'PATCH',
    headers: { 
      'Content-Type': 'application/json',
      'Cookie': ''
    },
    body: JSON.stringify({ name: 'Hacked' })
  });
  
  if (response.status !== 403) {
    throw new Error(`期望403,实际${response.status}`);
  }
});

// 测试5: 无session删除产品应返回403
const testUnauthenticatedDeleteProduct = test('无session删除产品返回403', async () => {
  const response = await fetch(`${BASE_URL}/api/products/test-id`, {
    method: 'DELETE',
    headers: { 'Cookie': '' }
  });
  
  if (response.status !== 403) {
    throw new Error(`期望403,实际${response.status}`);
  }
});

// 主测试运行器
async function runTests() {
  console.log('\n=== HTTP认证授权测试 ===\n');
  console.log(`测试目标: ${BASE_URL}\n`);
  
  await testUnauthenticatedCartAccess();
  await testUnauthenticatedAddToCart();
  await testRegularUserCreateProduct();
  await testUnauthenticatedUpdateProduct();
  await testUnauthenticatedDeleteProduct();
  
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
    console.log('\n✓ 所有HTTP认证测试通过!\n');
    process.exit(0);
  }
}

runTests().catch((error) => {
  console.error('测试运行器错误:', error);
  process.exit(1);
});
