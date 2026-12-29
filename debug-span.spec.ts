import { test } from '@playwright/test';

test.use({ ignoreHTTPSErrors: true });

const baseURL = 'http://localhost:3000';

test('debug span overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 768 });
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.documentElement.dataset.mode = 'light';
    document.documentElement.style.colorScheme = 'light';
    localStorage.setItem('obsidian-color-mode', 'light');
  });
  await page.reload({ waitUntil: 'networkidle' });

  const overflowInfo = await page.evaluate(() => {
    const vpW = window.innerWidth;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    const overflowing = [];
    while (walker.nextNode()) {
      const el = walker.currentNode as HTMLElement;
      const rect = el.getBoundingClientRect();
      if (rect.right > vpW + 2) {
        // Get parent chain
        let parent = el.parentElement;
        const chain: string[] = [];
        let p: HTMLElement | null = el;
        for (let i = 0; i < 6 && p; i++) {
          chain.push(`${p.tagName}.${p.className || ''}`);
          p = p.parentElement;
        }
        overflowing.push({
          tag: el.tagName,
          class: el.getAttribute('class') || '',
          text: (el.textContent || '').slice(0, 60),
          right: Math.round(rect.right),
          left: Math.round(rect.left),
          width: Math.round(rect.width),
          chain: chain.join(' > '),
        });
      }
    }
    return overflowing;
  });
  console.log('OVERFLOW:', JSON.stringify(overflowInfo, null, 2));

  await page.screenshot({ path: 'debug-span-320.png', fullPage: true });
});
