import { test, expect } from '../fixtures';
import { SHOPPER, signInShopper } from '../helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/practice/shop/sign-in');
});

test('shows the practice credentials', async ({ page }) => {
  await expect(page.getByText(SHOPPER.email, { exact: true })).toBeVisible();
  await expect(page.getByText(SHOPPER.password, { exact: true })).toBeVisible();
});

test('empty form shows both field errors', async ({ page }) => {
  await page.getByTestId('sign-in').click();
  await expect(page.getByTestId('email-input')).toHaveAccessibleDescription('Enter your email.');
  await expect(page.getByTestId('password-input')).toHaveAccessibleDescription('Enter your password.');
});

test('malformed email is rejected', async ({ page }) => {
  await page.getByTestId('email-input').fill('shopper@');
  await page.getByTestId('email-input').blur();
  await expect(page.getByTestId('email-input')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByTestId('email-input')).toHaveAccessibleDescription('Enter a valid email.');
});

test('wrong password shows an alert', async ({ page }) => {
  await page.getByTestId('email-input').fill(SHOPPER.email);
  await page.getByTestId('password-input').fill('wrong');
  await page.getByTestId('sign-in').click();
  await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect.');
});

test('Enter submits the form', async ({ page }) => {
  await page.getByTestId('email-input').fill(SHOPPER.email);
  await page.getByTestId('password-input').fill(SHOPPER.password);
  await page.getByTestId('password-input').press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Order history');
});

test('email is trimmed and case-insensitive', async ({ page }) => {
  await page.getByTestId('email-input').fill('  Shopper@Example.com ');
  await page.getByTestId('password-input').fill(SHOPPER.password);
  await page.getByTestId('sign-in').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Order history');
});

test('sign in lands on order history with seeded orders', async ({ page }) => {
  await signInShopper(page);
  const table = page.getByTestId('order-history');
  await expect(table).toContainText('KG-2041');
  await expect(table).toContainText('KG-2087');
});

test('signed-in header shows Orders and Sign out', async ({ page }) => {
  await signInShopper(page);
  const nav = page.getByRole('navigation', { name: 'Account' });
  await expect(nav.getByRole('link', { name: 'Orders' })).toBeVisible();
  await nav.getByRole('button', { name: 'Sign out' }).click();
  await expect(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All products');
});

test('orders while signed out asks to sign in', async ({ page }) => {
  await page.goto('/practice/shop/orders');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in to see your orders');
});

test('checkout while signed out asks to sign in', async ({ page }) => {
  await page.goto('/practice/shop/checkout');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in to check out');
});
