import { test, expect } from '../fixtures';
import { ADMIN, adminNav, signInAdmin } from '../helpers';

test.describe('sign in', () => {
  test('wrong password is rejected', async ({ page }) => {
    await page.goto('/practice/admin');
    await page.getByRole('textbox', { name: 'Work email' }).fill(ADMIN.email);
    await page.getByTestId('admin-password-input').fill('nope');
    await page.getByTestId('admin-sign-in').click();
    await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect.');
  });

  test('shopper credentials do not open the admin', async ({ page }) => {
    await page.goto('/practice/admin');
    await page.getByRole('textbox', { name: 'Work email' }).fill('shopper@example.com');
    await page.getByTestId('admin-password-input').fill('practice123');
    await page.getByTestId('admin-sign-in').click();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('signs in and shows the admin name', async ({ page }) => {
    await signInAdmin(page);
    await expect(page.getByText(ADMIN.name)).toBeVisible();
  });

  test('sign out returns to the sign-in screen', async ({ page }) => {
    await signInAdmin(page);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Admin sign in');
  });

  for (const screen of ['orders', 'products', 'users', 'settings']) {
    test(`/${screen} asks to sign in when signed out`, async ({ page }) => {
      await page.goto(`/practice/admin/${screen}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Sign in to see ${screen}`);
    });
  }

  test('sidebar marks the current screen', async ({ page }) => {
    await signInAdmin(page);
    await adminNav(page, 'Users');
    await expect(page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Users' })).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('orders', () => {
  test.beforeEach(async ({ page }) => {
    await signInAdmin(page);
    await adminNav(page, 'Orders');
  });

  test('shows 12 orders over two pages', async ({ page }) => {
    await expect(page.getByText('12 orders')).toBeVisible();
    await expect(page.getByText('Page 1 of 2')).toBeVisible();
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByText('Page 2 of 2')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  test('sorts by total', async ({ page }) => {
    const table = page.getByTestId('admin-orders');
    await table.getByRole('button', { name: 'Total' }).click();
    await expect(table.getByRole('columnheader', { name: 'Total' })).toHaveAttribute('aria-sort', 'ascending');
    await table.getByRole('button', { name: 'Total' }).click();
    await expect(table.getByRole('columnheader', { name: 'Total' })).toHaveAttribute('aria-sort', 'descending');
    await expect(table.getByRole('row').nth(1)).toContainText('$1499.00');
  });

  test('edits an order status', async ({ page }) => {
    const table = page.getByTestId('admin-orders');
    await table.getByRole('button', { name: 'Edit status for KG-2041' }).click();
    await page.getByLabel('Status for KG-2041').fill('Refunded');
    await table.getByRole('button', { name: 'Save' }).click();
    await expect(table.getByRole('row', { name: /KG-2041/ })).toContainText('Refunded');
    await expect(page.getByTestId('toast')).toHaveText('Order KG-2041 updated.');
  });
});

test.describe('products', () => {
  test.beforeEach(async ({ page }) => {
    await signInAdmin(page);
    await adminNav(page, 'Products');
  });

  test('edits a product after confirming', async ({ page }) => {
    await page.getByLabel('Product name').fill('Aero Headphones Pro');
    await page.getByPlaceholder('Price (USD)').fill('199');
    await page.getByTestId('save-product').click();
    const dialog = page.getByRole('dialog', { name: 'Save changes to Aero Headphones Pro?' });
    await dialog.getByTestId('confirm-save').click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('toast')).toHaveText('Saved Aero Headphones Pro.');
    await expect(page.getByTestId('product-list')).toContainText('$199.00');
  });

  test('cancel keeps the old details', async ({ page }) => {
    await page.getByLabel('Product name').fill('Renamed');
    await page.getByTestId('save-product').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByTestId('product-list')).not.toContainText('Renamed');
  });

  test('rejects a bad price', async ({ page }) => {
    await page.getByPlaceholder('Price (USD)').fill('12.345');
    await page.getByTestId('save-product').click();
    await expect(page.getByText('Enter a price like 49 or 49.99.')).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('rejects an empty name', async ({ page }) => {
    await page.getByLabel('Product name').fill('  ');
    await page.getByTestId('save-product').click();
    await expect(page.getByLabel('Product name')).toHaveAccessibleDescription('Enter a name.');
  });

  test('picker switches the product being edited', async ({ page }) => {
    await page.getByTestId('product-picker').selectOption({ label: 'Trail Phone' });
    await expect(page.getByLabel('Product name')).toHaveValue('Trail Phone');
    await expect(page.getByPlaceholder('Price (USD)')).toHaveValue('699');
  });

  test('stock slider sets stock', async ({ page }) => {
    await page.getByTestId('product-stock').fill('120');
    await page.getByTestId('save-product').click();
    await page.getByTestId('confirm-save').click();
    await expect(page.getByTestId('product-list').getByRole('row', { name: /Aero Headphones/ })).toContainText('120');
  });

  test('available-from date in a shadow root', async ({ page }) => {
    await page.getByRole('button', { name: /December 24, \d{4}|^\w+ 24, \d{4}$/ }).first().click();
    await page.getByTestId('save-product').click();
    await page.getByTestId('confirm-save').click();
    await expect(page.getByTestId('product-list').getByRole('row', { name: /Aero Headphones/ })).toContainText(/\d{4}-\d{2}-24/);
  });

  test('renamed product shows in the catalog table', async ({ page }) => {
    await page.getByLabel('Product name').fill('Aero Max');
    await page.getByTestId('save-product').click();
    await page.getByTestId('confirm-save').click();
    await expect(page.getByTestId('product-list')).toContainText('Aero Max');
  });
});

test.describe('users', () => {
  test.beforeEach(async ({ page }) => {
    await signInAdmin(page);
    await adminNav(page, 'Users');
  });

  test('lists the team', async ({ page }) => {
    await expect(page.getByRole('list', { name: 'Team' }).getByRole('listitem')).toHaveCount(5);
  });

  test('right-click changes a role', async ({ page }) => {
    await page.getByTestId('user-u2').click({ button: 'right' });
    await page.getByRole('menu', { name: 'Actions for Bea Brooks' }).getByRole('menuitem', { name: 'Make support' }).click();
    await expect(page.getByTestId('user-u2')).toContainText('Support');
    await expect(page.getByTestId('toast')).toHaveText('Bea Brooks is now support.');
  });

  test('delete asks for confirmation; dismissing keeps the user', async ({ page }) => {
    page.once('dialog', (d) => d.dismiss());
    await page.getByTestId('user-u5').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Delete user' }).click();
    await expect(page.getByTestId('user-u5')).toBeVisible();
  });

  test('delete removes the user after accepting', async ({ page }) => {
    page.once('dialog', (d) => d.accept());
    await page.getByTestId('user-u5').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Delete user' }).click();
    await expect(page.getByTestId('user-u5')).toHaveCount(0);
    await expect(page.getByTestId('toast')).toHaveText('Deleted Eko Evans.');
  });

  test('support rota reorders with move buttons', async ({ page }) => {
    const rota = page.getByRole('list', { name: 'Support rota' });
    await rota.getByRole('button', { name: 'Move Bea Brooks · Manager up' }).click();
    await expect(rota.getByRole('listitem').first()).toContainText('Bea Brooks');
  });
});

test.describe('settings', () => {
  test.beforeEach(async ({ page }) => {
    await signInAdmin(page);
    await adminNav(page, 'Settings');
  });

  test('saves the store name', async ({ page }) => {
    await page.getByRole('button', { name: 'Store' }).click();
    await page.getByLabel('Store name').fill('Kestrel Outlet');
    await page.getByText('Save', { exact: true }).click();
    await expect(page.getByTestId('toast')).toHaveText('Settings saved.');
  });

  test('toggles order emails', async ({ page }) => {
    await page.getByRole('button', { name: 'Notifications' }).click();
    const box = page.getByTestId('order-emails');
    await expect(box).toBeChecked();
    await box.uncheck();
    await expect(box).not.toBeChecked();
  });

  test('accordion sections open and close', async ({ page }) => {
    const btn = page.getByRole('button', { name: 'Danger zone' });
    await btn.click();
    await expect(page.getByTestId('reset-data')).toBeVisible();
    await btn.click();
    await expect(page.getByTestId('reset-data')).toBeHidden();
  });

  test('reset practice data signs out after confirming', async ({ page }) => {
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'Danger zone' }).click();
    await page.getByTestId('reset-data').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Admin sign in');
  });

  test('help chat sends through nested frames', async ({ page }) => {
    const chat = page.frameLocator('iframe[title="Help center"]').frameLocator('iframe[title="Chat"]');
    await chat.getByLabel('Message').fill('Need help');
    await chat.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByTestId('toast')).toHaveText('Message sent: Need help');
  });

  test('activity log loads more on demand', async ({ page }) => {
    await expect(page.getByTestId('lazy-item-8')).toBeVisible();
    await page.getByRole('button', { name: 'Load more' }).click();
    await expect(page.getByTestId('lazy-item-16')).toBeVisible();
  });
});
