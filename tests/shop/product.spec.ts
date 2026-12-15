import { test, expect } from '../fixtures';
import { cartLink } from '../helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/practice/shop/product?id=aero-headphones');
});

test('shows name, price and blurb', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aero Headphones');
  await expect(page.getByText('$149.00', { exact: true })).toBeVisible();
  await expect(page.getByText('Over-ear, 40-hour battery, folds flat.').first()).toBeVisible();
});

test('adds the chosen quantity', async ({ page }) => {
  await page.getByTestId('quantity').selectOption('3');
  await page.getByTestId('add-to-cart').click();
  await expect(cartLink(page)).toHaveAccessibleName('Cart, 3 items');
  await expect(page.getByTestId('toast')).toHaveText('Added 3 × Aero Headphones to your cart.');
});

test('Specs tab lists the specs', async ({ page }) => {
  await page.getByRole('tab', { name: 'Specs' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('Bluetooth 5.3');
});

test('Reviews tab shows the rating', async ({ page }) => {
  await page.getByRole('tab', { name: 'Reviews' }).click();
  await expect(page.getByRole('tabpanel')).toHaveText('Rated 4.7 out of 5.');
});

test('tabs move with arrow keys', async ({ page }) => {
  await page.getByRole('tab', { name: 'Description' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Specs' })).toHaveAttribute('aria-selected', 'true');
});

test('wishlist button inside nested shadow roots', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to wishlist' }).click();
  await expect(page.getByTestId('toast')).toHaveText('Saved Aero Headphones for later.');
});

test('Open in new tab opens the same product', async ({ page, context }) => {
  const [tab] = await Promise.all([context.waitForEvent('page'), page.getByTestId('new-tab-link').click()]);
  await expect(tab).toHaveURL(/product\?id=aero-headphones/);
  await expect(tab.getByRole('heading', { level: 1 })).toHaveText('Aero Headphones');
});

test('breadcrumb goes back to all products', async ({ page }) => {
  await page.getByRole('link', { name: 'All products' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All products');
});

test('unknown product id shows not found', async ({ page }) => {
  await page.goto('/practice/shop/product?id=no-such-thing');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Product not found');
});

for (const [id, name, price] of [
  ['field-camera', 'Field Camera', '$899.00'],
  ['studio-laptop', 'Studio Laptop 14', '$1499.00'],
  ['step-band', 'Step Band', '$49.00'],
]) {
  test(`product page for ${id}`, async ({ page }) => {
    await page.goto(`/practice/shop/product?id=${id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page.getByText(price, { exact: true })).toBeVisible();
  });
}
