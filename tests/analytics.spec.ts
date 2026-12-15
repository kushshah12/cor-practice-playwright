import { test, expect } from './fixtures';
test('analytics requests are blocked', async ({ page }) => {
  const sent: string[] = [];
  page.on('requestfinished', (r) => { if (/posthog\.com/.test(r.url())) sent.push(r.url()); });
  await page.goto('/practice/shop');
  await page.getByTestId('product-step-band').getByText('Buy now').click();
  await page.waitForTimeout(2000);
  expect(sent).toEqual([]);
});
