/**
 * 图片渲染测试
 * 验证产品占位图正确显示,无浏览器broken-image图标
 */

import puppeteer from 'puppeteer';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:43123';

async function testImageRendering() {
  console.log('启动图片渲染测试...\n');
  
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  
  try {
    // 测试1: 主页产品列表
    console.log('测试1: 检查主页产品图片...');
    await page.goto(BASE_URL, { waitUntil: 'networkidle2' });
    
    // 检查是否有broken-image图标(img标签且naturalWidth=0)
    const brokenImages = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.filter(img => img.naturalWidth === 0).length;
    });
    
    if (brokenImages > 0) {
      throw new Error(`主页发现${brokenImages}个损坏的图片`);
    }
    
    // 检查是否有"示例商品"文字
    const hasPlaceholderText = await page.evaluate(() => {
      return document.body.textContent?.includes('示例商品') || false;
    });
    
    if (!hasPlaceholderText) {
      throw new Error('主页未找到"示例商品"占位文字');
    }
    
    console.log('✓ 主页产品占位图正确显示\n');
    
    // 测试2: 登录并检查管理后台
    console.log('测试2: 检查管理后台产品图片...');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle2' });
    await page.type('input[name="email"]', 'owner@example.com');
    await page.type('input[name="password"]', 'ChangeMe123!');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
    
    await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle2' });
    
    const adminBrokenImages = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.filter(img => img.naturalWidth === 0).length;
    });
    
    if (adminBrokenImages > 0) {
      throw new Error(`管理后台发现${adminBrokenImages}个损坏的图片`);
    }
    
    const adminHasPlaceholder = await page.evaluate(() => {
      return document.body.textContent?.includes('示例商品') || false;
    });
    
    if (!adminHasPlaceholder) {
      throw new Error('管理后台未找到"示例商品"占位文字');
    }
    
    console.log('✓ 管理后台产品占位图正确显示\n');
    
    // 测试3: 移动端视图
    console.log('测试3: 检查移动端产品图片...');
    await page.setViewport({ width: 375, height: 667 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle2' });
    
    const mobileBrokenImages = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.filter(img => img.naturalWidth === 0).length;
    });
    
    if (mobileBrokenImages > 0) {
      throw new Error(`移动端发现${mobileBrokenImages}个损坏的图片`);
    }
    
    console.log('✓ 移动端产品占位图正确显示\n');
    
    console.log('=== 所有图片渲染测试通过 ===\n');
    
  } catch (error) {
    console.error('图片渲染测试失败:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

testImageRendering();
