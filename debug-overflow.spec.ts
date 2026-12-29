import { test } from '@playwright/test';

test.use({ ignoreHTTPSErrors: true });

const baseURL = 'http://localhost:3000';

test('debug 320px horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 768 });
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.documentElement.dataset.mode = 'light';
    document.documentElement.style.colorScheme = 'light';
    localStorage.setItem('obsidian-color-mode', 'light');
  });
  await page.reload({ waitUntil: 'networkidle' });

  // Find elements that overflow the viewport
  const overflowInfo = await page.evaluate(() => {
    const vpW = window.innerWidth;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    const overflowing = [];
    while (walker.nextNode()) {
      const el = walker.currentNode as HTMLElement;
      const rect = el.getBoundingClientRect();
      if (rect.right > vpW + 2 || rect.left < -2) {
        overflowing.push({
          tag: el.tagName,
          class: el.getAttribute('class') || '',
          id: el.id || '',
          right: Math.round(rect.right),
          left: Math.round(rect.left),
          width: Math.round(rect.width),
          computedWidth: getComputedStyle(el).width,
          position: getComputedStyle(el).position,
          overflow: getComputedStyle(el).overflow,
        });
      }
    }
    return overflowing.sort((a, b) => b.right - a.right).slice(0, 20);
  });
  console.log('OVERFLOWING ELEMENTS:', JSON.stringify(overflowInfo, null, 2));

  await page.screenshot({ path: 'debug-320px-light.png', fullPage: true });
});
