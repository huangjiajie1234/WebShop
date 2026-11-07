import puppeteer from 'puppeteer';
import { setTimeout } from 'timers/promises';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:43123';
const OUTPUT_DIR = '/opt/cursor/artifacts';

async function takeScreenshot(
  page: any,
  url: string,
  filename: string,
  width: number = 1280,
  height: number = 800
) {
  await page.setViewport({ width, height });
  await page.goto(url, { waitUntil: 'networkidle2' });
  await setTimeout(500); // 等待动画完成
  await page.screenshot({ path: `${OUTPUT_DIR}/${filename}`, fullPage: false });
  console.log(`✓ ${filename}`);
}

async function main() {
  console.log('启动浏览器...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  
  try {
    console.log('\n生成截图:\n');
    
    // 1. 桌面版主页
    await takeScreenshot(page, BASE_URL, 'desktop-home.png', 1280, 800);
    
    // 2. 登录页面
    await takeScreenshot(page, `${BASE_URL}/login`, 'login-page.png', 1280, 800);
    
    // 3. 注册页面
    await takeScreenshot(page, `${BASE_URL}/register`, 'register-page.png', 1280, 800);
    
    // 4. 购物车页面(空)
    await takeScreenshot(page, `${BASE_URL}/cart`, 'cart-empty.png', 1280, 800);
    
    // 5. 移动版主页
    await takeScreenshot(page, BASE_URL, 'mobile-home.png', 375, 667);
    
    console.log('\n✓ 所有截图生成完成\n');
  } catch (error) {
    console.error('生成截图失败:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

main();
