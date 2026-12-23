// every control on a phone has a tap area of at least 44px, checked by asking the page
// what is really under each point 21px away from the middle of the control
import { expect, test } from '@playwright/test';

test.skip(({ isMobile }) => !isMobile, 'touch sizes only apply to small and touch screens');

for (const path of ['/', '/projects/streamix/', '/projects/hazcast/', '/projects/islandbar/', '/404.html']) {
  test(`controls on ${path} are at least 44px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await expect(page.locator('.section:not(.drawn)')).toHaveCount(0);
    // let the parts that load on scroll appear first
    await page.locator('footer').scrollIntoViewIfNeeded();
    const gallery = page.locator('.case-gallery');
    if (await gallery.count()) {
      await gallery.scrollIntoViewIfNeeded();
      await expect(page.locator('.case-shot-expand').first()).toBeVisible();
    }

    const small = await page.evaluate(() => {
      // the floating button may cover other controls for a moment, it has its own size
      const floating = document.getElementById('back-to-top');
      if (floating) floating.style.display = 'none';
      // the header slides away while scrolling down, so hold it in place
      const header = document.getElementById('site-header');
      if (header) header.style.cssText = 'transform: none; transition: none';

      const inSentence = (element: Element) =>
        element.closest('p') !== null && getComputedStyle(element).display === 'inline';

      return [...document.querySelectorAll<HTMLElement>('a[href], button, input, textarea, select')]
        .filter((element) => element.tabIndex >= 0 && element.checkVisibility({ visibilityProperty: true }))
        .filter((element) => !element.closest('.visually-hidden, .skip-link') && !inSentence(element))
        .filter((element) => {
          if (!header?.contains(element)) element.scrollIntoView({ block: 'center', behavior: 'instant' });
          const box = element.getBoundingClientRect();
          if (box.width <= 1) return false;
          const x = box.left + box.width / 2;
          const y = box.top + box.height / 2;
          const points = [[x - 21, y], [x + 21, y], [x, y - 21], [x, y + 21]] as const;
          return !points.every(([px, py]) => {
            const hit = document.elementFromPoint(px, py);
            return hit !== null && (element.contains(hit) || hit.closest('label')?.contains(element));
          });
        })
        .map((element) => {
          const box = element.getBoundingClientRect();
          return `${element.className || element.tagName} "${element.textContent?.trim().slice(0, 24)}" ${Math.round(box.width)}x${Math.round(box.height)}`;
        });
    });
    expect(small).toEqual([]);
  });
}
