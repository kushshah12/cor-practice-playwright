import { expect, type Page } from '@playwright/test';

export const SHOPPER = { email: 'shopper@example.com', password: 'practice123', name: 'Sam Shopper' };
export const ADMIN = { email: 'admin@example.com', password: 'admin123', name: 'Alex Admin' };
export const CARD = { number: '4242 4242 4242 4242', expiry: '12/30', cvc: '123' };

// The shop keeps its state in memory: a full page load (page.goto) resets the cart,
// the session and orders. After the first goto, move around by clicking links.

export async function signInShopper(page: Page, path = '/practice/shop/sign-in') {
  await page.goto(path);
  await page.getByTestId('email-input').fill(SHOPPER.email);
  await page.getByTestId('password-input').fill(SHOPPER.password);
  await page.getByTestId('sign-in').click();
}

export async function signInAdmin(page: Page) {
  await page.goto('/practice/admin');
  await page.getByRole('textbox', { name: 'Work email' }).fill(ADMIN.email);
  await page.getByTestId('admin-password-input').fill(ADMIN.password);
  await page.getByTestId('admin-sign-in').click();
  await expect(page.getByRole('navigation', { name: 'Admin' })).toBeVisible();
}

export async function adminNav(page: Page, name: 'Orders' | 'Products' | 'Users' | 'Settings') {
  await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

export async function addToCart(page: Page, productId: string) {
  await page.getByTestId(`product-${productId}`).getByText('Buy now').click();
}

export const cartLink = (page: Page) => page.getByTestId('cart-link');

export async function fillCard(page: Page, card = CARD) {
  const frame = page.frameLocator('iframe[title="Card details"]');
  await frame.getByLabel('Card number').fill(card.number);
  await frame.getByLabel('Expiry').fill(card.expiry);
  await frame.getByLabel('CVC').fill(card.cvc);
}

export async function fillAddress(page: Page) {
  await page.getByLabel('Street address').fill('1 Harbour Road');
  await page.getByPlaceholder('City').fill('Bristol');
  await page.getByPlaceholder('Postcode').fill('BS1 4DJ');
}
