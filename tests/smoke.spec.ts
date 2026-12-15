import { test, expect } from './fixtures';

// Every public practice route answers and renders its main heading.
const ROUTES = [
  '/practice', '/practice/selenium', '/practice/playwright', '/practice/cypress',
  '/practice/shadow-dom', '/practice/iframes', '/practice/dropdowns', '/practice/web-tables',
  '/practice/xpath', '/practice/form-controls', '/practice/alerts-and-modals', '/practice/mouse-hover',
  '/practice/drag-and-drop', '/practice/waits', '/practice/window-handles', '/practice/svg-and-canvas',
  '/practice/hidden-elements', '/practice/broken-links', '/practice/virtualized-lists',
  '/practice/generated-ids', '/practice/localized-text', '/practice/ab-variants', '/practice/selector-survival',
  '/practice/shop', '/practice/shop/cart', '/practice/shop/sign-in', '/practice/shop/checkout', '/practice/shop/orders',
  '/practice/admin', '/practice/admin/orders', '/practice/admin/products', '/practice/admin/users', '/practice/admin/settings',
];

test.describe('smoke: every route loads', () => {
  for (const path of ROUTES) {
    test(`${path} renders a level-1 heading`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBeLessThan(400);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    });
  }
});
