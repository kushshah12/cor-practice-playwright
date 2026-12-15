import { test as base, expect, type Page } from '@playwright/test';

/**
 * The site is prerendered, then React replaces that HTML with live nodes (createRoot, not hydrate).
 * Typing into the prerendered copy is lost, so wait until the page heading belongs to React.
 */
export async function waitForApp(page: Page) {
  await page.waitForFunction(() => {
    const h1 = document.querySelector('#root h1');
    return !!h1 && Object.keys(h1).some((k) => k.startsWith('__reactFiber'));
  });
}

export const test = base.extend({
  // Block analytics so test runs never count as real visitors on the practice site.
  context: async ({ context }, use) => {
    await context.route(/posthog\.com/, (route) => route.abort());
    await use(context);
  },
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const res = await goto(url, options);
      await waitForApp(page);
      return res;
    };
    await use(page);
  },
});

export { expect };
