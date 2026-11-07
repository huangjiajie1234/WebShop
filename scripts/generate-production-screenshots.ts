import puppeteer from 'puppeteer';
import { setTimeout } from 'timers/promises';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:43123';
const OUTPUT_DIR = '/opt/cursor/artifacts';

async function takeScreenshot(
  page: any,
  filename: string,
  description: string,
  width: number = 1280,
  height: number = 800
) {
  await page.setViewport({ width, height });
  await setTimeout(1000);
  await page.screenshot({ path: `${OUTPUT_DIR}/${filename}`, fullPage: false });
  console.log(`✓ ${description} -> ${filename}`);
}

async function main() {
  console.log('启动浏览器(生产模式截图)...\n');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  
  try {
    // 1. 桌面版主页
    await page.goto(BASE_URL, { waitUntil: 'networkidle2' });
    await takeScreenshot(page, 'prod-desktop-home.png', '桌面版主页', 1280, 800);
    
    // 2. 移动版主页
    await takeScreenshot(page, 'prod-mobile-home.png', '移动版主页', 375, 667);
    
    // 3. 登录页面
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle2' });
    await takeScreenshot(page, 'prod-login.png', '登录页面', 1280, 800);
    
    // 4. 购物车页面(需要登录)
    await page.goto(`${BASE_URL}/cart`, { waitUntil: 'networkidle2' });
    await setTimeout(500);
    const currentUrl = page.url();
    if (currentUrl.includes('/login')) {
      console.log('  ℹ 购物车重定向到登录(预期行为)');
    }
    await takeScreenshot(page, 'prod-cart-redirect.png', '购物车页面(未登录)', 1280, 800);
    
    // 5. 登录管理员账户
    console.log('\n登录管理员账户...');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle2' });
    await page.type('input[name="email"]', 'owner@example.com');
    await page.type('input[name="password"]', 'ChangeMe123!');
    await page.click('button[type="submit"]');
    await setTimeout(2000);
    await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
    
    // 6. 管理后台
    await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle2' });
    await setTimeout(1000);
    await takeScreenshot(page, 'prod-admin-dashboard.png', '管理后台', 1280, 800);
    
    // 7. 已登录用户的主页
    await page.goto(BASE_URL, { waitUntil: 'networkidle2' });
    await takeScreenshot(page, 'prod-logged-in-home.png', '已登录主页', 1280, 800);
    
    console.log('\n✓ 所有生产截图生成完成\n');
  } catch (error) {
    console.error('生成截图失败:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

main();
