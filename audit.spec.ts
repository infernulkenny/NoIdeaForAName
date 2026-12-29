import { test, expect } from '@playwright/test';

test.use({ ignoreHTTPSErrors: true });

const baseURL = 'http://localhost:3000';

const viewports = [
  { name: '320px', width: 320, height: 768 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1440px', width: 1440, height: 900 },
];

const modes = ['light', 'dark'] as const;

for (const vp of viewports) {
  for (const mode of modes) {
    test(`audit ${vp.name} ${mode} mode`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(baseURL, { waitUntil: 'networkidle' });

      // Force the mode via data attribute (ThemeContext reads localStorage)
      await page.evaluate((m) => {
        document.documentElement.dataset.mode = m;
        document.documentElement.style.colorScheme = m;
        localStorage.setItem('obsidian-color-mode', m);
      }, mode);

      // Reload to apply mode
      await page.reload({ waitUntil: 'networkidle' });

      // Take screenshot
      await page.screenshot({ path: `audit-${vp.name}-${mode}.png`, fullPage: true });

      // Check horizontal scroll
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      const viewportWidth = vp.width;
      const horizontalScroll = bodyWidth > viewportWidth;
      console.log(`[${vp.name} ${mode}] body.scrollWidth=${bodyWidth} viewport=${viewportWidth} horizontalScroll=${horizontalScroll}`);

      // Check for raw grey shades in active views (computed styles)
      const greyShades = await page.evaluate(() => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
        const found = new Set<string>();
        const rawGrey = /(gray|slate|zinc)-\d+/;
        const black85 = /bg-black\/85/;
        while (walker.nextNode()) {
          const el = walker.currentNode as HTMLElement;
          const cls = el.getAttribute('class') || '';
          if (rawGrey.test(cls) || black85.test(cls)) found.add(cls);
          // Also check inline styles
          const style = el.getAttribute('style') || '';
          if (/gray|slate|zinc/i.test(style)) found.add(style);
        }
        return Array.from(found);
      });
      console.log(`[${vp.name} ${mode}] grey shade classes found:`, greyShades);

      // Check for emoji icons
      const emojiCount = await page.evaluate(() => {
        const text = document.body.innerText || '';
        const emojiRegex = /[\u{1F300}-\u{1F9FF}]|\u{2600}-\u{26FF}|\u{2700}-\u{27BF}/u;
        let count = 0;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          if (emojiRegex.test(walker.currentNode.textContent || '')) count++;
        }
        return count;
      });
      console.log(`[${vp.name} ${mode}] emoji text nodes:`, emojiCount);

      // Check button labels are not clipped (white-space: nowrap)
      const nowrapButtons = await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        return buttons.map(b => {
          const cs = getComputedStyle(b);
          return {
            text: b.textContent?.trim().slice(0, 40),
            nowrap: cs.whiteSpace === 'nowrap',
            overflowHidden: cs.overflow === 'hidden',
            width: cs.width,
            display: cs.display,
          };
        });
      });
      console.log(`[${vp.name} ${mode}] button nowrap check:`, nowrapButtons.filter(b => !b.nowrap && b.text.length > 0));
    });
  }
}

test('prefers-reduced-motion reduce', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  const reduced = await page.evaluate(() => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  console.log('[reduced-motion] matches:', reduced);
  // Force it via CSS injection
  await page.addStyleTag({ content: '@media (prefers-reduced-motion: reduce) { * { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }' });
  await page.screenshot({ path: 'audit-reduced-motion.png', fullPage: true });
});
