import { test, expect } from './fixtures';
import { cartLink } from './helpers';

// Release v2 behaves like a deploy: generated classes and ids change, lists reverse,
// a promo banner wraps content, and fragile copy rewords. Good locators must survive it.

const versions = (page) => page.getByRole('group', { name: 'App version' });

test('v1 is the default', async ({ page }) => {
  await page.goto('/practice/shop');
  await expect(versions(page).getByRole('button', { name: 'v1' })).toHaveAttribute('aria-pressed', 'true');
});

test('switching to v2 updates the URL', async ({ page }) => {
  await page.goto('/practice/shop');
  await versions(page).getByRole('button', { name: 'v2' }).click();
  await expect(page).toHaveURL(/release=2/);
  await expect(versions(page).getByRole('button', { name: 'v2' })).toHaveAttribute('aria-pressed', 'true');
});

test('unknown release falls back to v1', async ({ page }) => {
  await page.goto('/practice/shop?release=9');
  await expect(versions(page).getByRole('button', { name: 'v1' })).toHaveAttribute('aria-pressed', 'true');
});

test('v2 shows the promo banner', async ({ page }) => {
  await page.goto('/practice/shop?release=2');
  await expect(page.getByText('Free shipping on every order this week.')).toBeVisible();
});

test('v2 reverses the product grid', async ({ page }) => {
  await page.goto('/practice/shop?release=2');
  await expect(page.locator('article[data-testid^="product-"]').first()).toHaveAttribute('data-testid', 'product-step-band');
});

test('v2 rewords fragile copy: Buy now becomes Add to bag', async ({ page }) => {
  await page.goto('/practice/shop?release=2');
  const card = page.getByTestId('product-aero-headphones');
  await expect(card.getByText('Buy now')).toHaveCount(0);
  await expect(card.getByText('Add to bag')).toBeVisible();
});

test('v2 changes generated class names', async ({ page }) => {
  const classesOf = async (url: string) => {
    await page.goto(url);
    return page.getByTestId('product-aero-headphones').getByText(/Buy now|Add to bag/).getAttribute('class');
  };
  expect(await classesOf('/practice/shop')).not.toBe(await classesOf('/practice/shop?release=2'));
});

test('good locators survive v2: product page add to cart', async ({ page }) => {
  await page.goto('/practice/shop/product?id=loop-watch&release=2');
  await page.getByTestId('quantity').selectOption('2');
  await page.getByTestId('add-to-cart').click();
  await expect(cartLink(page)).toHaveAccessibleName('Cart, 2 items');
});

test('good locators survive v2: Place order keeps its name and test id', async ({ page }) => {
  await page.goto('/practice/shop/sign-in?release=2');
  await page.getByTestId('email-input').fill('shopper@example.com');
  await page.getByTestId('password-input').fill('practice123');
  await page.getByTestId('sign-in').click();
  await page.getByRole('link', { name: 'Kestrel Goods' }).click();
  await page.getByTestId('product-step-band').getByText('Add to bag').click(); // v2 copy
  await cartLink(page).click();
  await page.getByTestId('checkout').click();
  await expect(page.getByRole('button', { name: 'Place order' })).toHaveAttribute('data-testid', 'place-order');
  await expect(page).toHaveURL(/release=2/);
});

test('release is carried across in-app navigation', async ({ page }) => {
  await page.goto('/practice/shop?release=2');
  await page.getByTestId('product-trail-phone').getByRole('link', { name: 'Trail Phone' }).click();
  await expect(page).toHaveURL(/id=trail-phone.*release=2|release=2.*id=trail-phone/);
});

test('v2 reverses tab order on the fragile tabs only', async ({ page }) => {
  await page.goto('/practice/drag-and-drop?release=2');
  await expect(page.getByRole('tablist', { name: 'Product details' }).getByRole('tab')).toHaveText(['Description', 'Specs', 'Reviews']);
});

test('stable vs fragile labels switch on', async ({ page }) => {
  await page.goto('/practice/form-controls');
  const sw = page.getByRole('switch', { name: 'Label stable vs fragile' });
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await expect(page).toHaveURL(/traps=1/);
  await expect(page.getByRole('note').first()).toBeVisible();
});
