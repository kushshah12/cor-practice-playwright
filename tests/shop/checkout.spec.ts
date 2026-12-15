import { test, expect } from '../fixtures';
import { addToCart, cartLink, fillAddress, fillCard, SHOPPER, signInShopper } from '../helpers';

/** Sign in, add products, open checkout — all in one page load. */
async function toCheckout(page, ...ids: string[]) {
  await signInShopper(page);
  await page.getByRole('link', { name: 'Kestrel Goods' }).click();
  for (const id of ids) await addToCart(page, id);
  await cartLink(page).click();
  await page.getByTestId('checkout').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Checkout');
}

test('prefills the shopper name', async ({ page }) => {
  await toCheckout(page, 'step-band');
  await expect(page.getByLabel('Full name')).toHaveValue(SHOPPER.name);
});

test('placing an empty form shows every error', async ({ page }) => {
  await toCheckout(page, 'step-band');
  await page.getByTestId('place-order').click();
  await expect(page.getByRole('alert')).toHaveText('Check the highlighted fields and your card details.');
  await expect(page.getByLabel('Street address')).toHaveAccessibleDescription('Enter your street address.');
});

test('bad card number is caught inside the frame', async ({ page }) => {
  await toCheckout(page, 'step-band');
  await fillAddress(page);
  await fillCard(page, { number: '4242 4242 4242 4241', expiry: '12/30', cvc: '123' });
  await page.getByTestId('place-order').click();
  const card = page.frameLocator('iframe[title="Card details"]');
  await expect(card.getByText('Enter a valid card number.')).toBeVisible();
});

test('bad expiry format is caught', async ({ page }) => {
  await toCheckout(page, 'step-band');
  await fillAddress(page);
  await fillCard(page, { number: '4242 4242 4242 4242', expiry: '2030-12', cvc: '123' });
  await page.getByTestId('place-order').click();
  await expect(page.frameLocator('iframe[title="Card details"]').getByText('Use MM/YY.')).toBeVisible();
});

test('invalid postcode is caught', async ({ page }) => {
  await toCheckout(page, 'step-band');
  await fillAddress(page);
  await page.getByPlaceholder('Postcode').fill('!!');
  await fillCard(page);
  await page.getByTestId('place-order').click();
  await expect(page.getByText('Enter a valid postcode.')).toBeVisible();
});

test('express delivery adds $15', async ({ page }) => {
  await toCheckout(page, 'step-band');
  await page.getByText('Express (1–2 days) · $15').click();
  await expect(page.getByTestId('order-total')).toHaveText('$64.00');
});

test('standard delivery is free', async ({ page }) => {
  await toCheckout(page, 'step-band');
  await expect(page.getByTestId('order-summary')).toContainText('Free');
  await expect(page.getByTestId('order-total')).toHaveText('$49.00');
});

test('places an order end to end', async ({ page }) => {
  await toCheckout(page, 'aero-headphones', 'step-band');
  await fillAddress(page);
  await fillCard(page);
  await page.getByTestId('place-order').click();
  await expect(page).toHaveURL(/orders\?placed=KG-2101/);
  await expect(page.getByTestId('toast')).toHaveText('Order KG-2101 placed. No payment was taken.');
  await expect(page.getByTestId('order-history')).toContainText('KG-2101');
  await expect(cartLink(page)).toHaveAccessibleName('Cart, 0 items');
});

test('order total includes coupon and express shipping', async ({ page }) => {
  await signInShopper(page);
  await page.getByRole('link', { name: 'Kestrel Goods' }).click();
  await addToCart(page, 'loop-watch');
  await cartLink(page).click();
  await page.getByLabel('Coupon code').fill('SAVE10');
  await page.getByRole('button', { name: 'Apply coupon' }).click();
  await page.getByTestId('checkout').click();
  await page.getByText('Express (1–2 days) · $15').click();
  await expect(page.getByTestId('order-total')).toHaveText('$239.10');
  await fillAddress(page);
  await fillCard(page);
  await page.getByTestId('place-order').click();
  await expect(page.getByTestId('order-history').getByRole('row', { name: /KG-2101/ })).toContainText('$239.10');
});

test('two orders get consecutive ids', async ({ page }) => {
  await toCheckout(page, 'step-band');
  await fillAddress(page);
  await fillCard(page);
  await page.getByTestId('place-order').click();
  await page.getByRole('link', { name: 'Kestrel Goods' }).click();
  await addToCart(page, 'pocket-speaker');
  await cartLink(page).click();
  await page.getByTestId('checkout').click();
  await fillAddress(page);
  await fillCard(page);
  await page.getByTestId('place-order').click();
  await expect(page).toHaveURL(/placed=KG-2102/);
});

test('sign-in from cart returns to checkout', async ({ page }) => {
  await page.goto('/practice/shop');
  await addToCart(page, 'step-band');
  await cartLink(page).click();
  await page.getByTestId('checkout').click();
  await page.getByTestId('email-input').fill(SHOPPER.email);
  await page.getByTestId('password-input').fill(SHOPPER.password);
  await page.getByTestId('sign-in').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Checkout');
});
