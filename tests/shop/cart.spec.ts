import { test, expect } from '../fixtures';
import { addToCart, cartLink } from '../helpers';

async function cartWith(page, ...ids: string[]) {
  await page.goto('/practice/shop');
  for (const id of ids) await addToCart(page, id);
  await cartLink(page).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your cart');
}

test('empty cart says so', async ({ page }) => {
  await page.goto('/practice/shop/cart');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your cart is empty');
  await page.getByRole('link', { name: 'Browse products' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All products');
});

test('lists each line with its price', async ({ page }) => {
  await cartWith(page, 'pocket-speaker', 'step-band');
  await expect(page.getByRole('list', { name: 'Cart items' }).getByRole('listitem')).toHaveCount(2);
  await expect(page.getByTestId('order-total')).toHaveText('$108.00');
});

test('changing quantity updates the total', async ({ page }) => {
  await cartWith(page, 'pocket-speaker');
  await page.getByLabel('Quantity for Pocket Speaker').fill('3');
  await expect(page.getByTestId('order-total')).toHaveText('$177.00');
  await expect(cartLink(page)).toHaveAccessibleName('Cart, 3 items');
});

test('quantity zero removes the line', async ({ page }) => {
  await cartWith(page, 'pocket-speaker', 'step-band');
  await page.getByLabel('Quantity for Step Band').fill('0');
  await expect(page.getByTestId('cart-line-step-band')).toHaveCount(0);
});

test('Remove deletes a line', async ({ page }) => {
  await cartWith(page, 'loop-watch', 'step-band');
  await page.getByTestId('cart-line-loop-watch').getByText('Remove').click();
  await expect(page.getByTestId('cart-line-loop-watch')).toHaveCount(0);
  await expect(page.getByTestId('order-total')).toHaveText('$49.00');
});

test('removing the last line empties the cart', async ({ page }) => {
  await cartWith(page, 'loop-watch');
  await page.getByTestId('cart-line-loop-watch').getByText('Remove').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your cart is empty');
});

test('valid coupon in a shadow root applies 10% off', async ({ page }) => {
  await cartWith(page, 'loop-watch');
  await page.getByLabel('Coupon code').fill('save10');
  await page.getByRole('button', { name: 'Apply coupon' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'applied' })).toHaveText('SAVE10 applied.');
  await expect(page.getByTestId('order-summary')).toContainText('Discount (SAVE10)');
  await expect(page.getByTestId('order-total')).toHaveText('$224.10');
});

test('invalid coupon shows an error', async ({ page }) => {
  await cartWith(page, 'loop-watch');
  await page.getByLabel('Coupon code').fill('FREESTUFF');
  await page.getByRole('button', { name: 'Apply coupon' }).click();
  await expect(page.getByText('That code is not valid.')).toBeVisible();
  await expect(page.getByTestId('order-total')).toHaveText('$249.00');
});

test('product name in the cart links to the product', async ({ page }) => {
  await cartWith(page, 'trail-phone');
  await page.getByTestId('cart-line-trail-phone').getByRole('link', { name: 'Trail Phone' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Trail Phone');
});

test('Checkout while signed out goes to sign-in', async ({ page }) => {
  await cartWith(page, 'trail-phone');
  await page.getByTestId('checkout').click();
  await expect(page).toHaveURL(/sign-in\?next=checkout/);
});
