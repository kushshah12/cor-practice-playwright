import { test, expect } from '../fixtures';

test.describe('waits', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/waits'); });

  test('late content: wait for aria-busy to clear', async ({ page }) => {
    const recs = page.getByRole('region', { name: 'Recommendations' });
    await expect(recs).toHaveAttribute('aria-busy', 'false');
    await expect(recs.getByText('Aero Headphones')).toBeVisible();
  });

  test('spinner, then result', async ({ page }) => {
    await page.getByTestId('load-orders').click();
    await expect(page.getByRole('progressbar', { name: 'Loading orders' })).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Loading orders' })).toBeHidden();
    await expect(page.getByTestId('orders-result')).toHaveText('3 orders found.');
  });

  test('two stacked toasts', async ({ page }) => {
    await page.getByTestId('toast-stack').locator('..').getByRole('button', { name: 'Both at once' }).click().catch(async () => {
      await page.getByRole('button', { name: 'Both at once' }).first().click();
    });
    await expect(page.getByTestId('toast-shipped')).toHaveText('Order KG-2101 shipped.');
    await expect(page.getByTestId('toast-shipped')).toBeHidden({ timeout: 5000 });
  });

  test('lazy list loads more', async ({ page }) => {
    await expect(page.getByTestId('lazy-item-8')).toBeVisible();
    await page.getByRole('button', { name: 'Load more' }).click();
    await expect(page.getByTestId('lazy-item-20')).toBeVisible();
  });
});

test.describe('web tables', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/web-tables'); });

  test('reads a cell by row', async ({ page }) => {
    await expect(page.getByTestId('row-ORD-1002').getByRole('cell').nth(3)).toHaveText('$56.50');
  });

  test('edits a customer name', async ({ page }) => {
    const row = page.getByTestId('orders-table').getByRole('row', { name: /ORD-1003/ });
    await row.getByRole('button', { name: 'Edit customer for ORD-1003' }).click();
    await page.getByLabel('Customer for ORD-1003').fill('Zed Young');
    await page.getByTestId('orders-table').getByRole('button', { name: 'Save' }).click();
    await expect(row).toContainText('Zed Young');
  });

  test('sorts by total, both directions', async ({ page }) => {
    const table = page.getByTestId('orders-table');
    const header = table.getByRole('columnheader', { name: /Total/ });
    await table.getByRole('button', { name: 'Total' }).click();
    await expect(header).toHaveAttribute('aria-sort', 'ascending');
    await table.getByRole('button', { name: 'Total' }).click();
    await expect(header).toHaveAttribute('aria-sort', 'descending');
  });

  test('sort by customer puts Ada first', async ({ page }) => {
    const table = page.getByTestId('orders-table');
    await table.getByRole('button', { name: 'Customer', exact: true }).click();
    await expect(table.getByRole('row').nth(1)).toContainText('Ada Park');
  });

  test('virtual table renders rows on scroll', async ({ page }) => {
    await page.getByTestId('virtual-table').evaluate((el) => { el.scrollTop = 40 * 300; });
    await expect(page.getByTestId('vrow-ORD-1301')).toBeVisible();
    await expect(page.getByTestId('vrow-ORD-1001')).toHaveCount(0);
  });

  test('duplicate-looking rows are told apart by test id', async ({ page }) => {
    await expect(page.locator('[data-testid^="dup-DUP-"]')).toHaveCount(8);
  });
});

test.describe('virtualized list', () => {
  test('scrolls to ORD-742', async ({ page }) => {
    await page.goto('/practice/virtualized-lists');
    const grid = page.getByRole('grid', { name: 'Orders, 1,000 rows' });
    const list = page.getByTestId('order-list');
    const row = grid.getByRole('row', { name: /^ORD-742 / });
    for (let i = 0; i < 200 && !(await row.count()); i++) {
      await list.evaluate((el) => el.scrollBy(0, el.clientHeight));
      await page.waitForTimeout(20); // let the list render the new window
    }
    await expect(row).toContainText('Rosa Quinn');
  });

  test('first rows are removed after scrolling away', async ({ page }) => {
    await page.goto('/practice/virtualized-lists');
    const grid = page.getByRole('grid', { name: 'Orders, 1,000 rows' });
    await expect(grid.getByRole('row', { name: /^ORD-1 / })).toBeVisible();
    await page.getByTestId('order-list').evaluate((el) => { el.scrollTop = el.scrollHeight; });
    await expect(grid.getByRole('row', { name: /^ORD-1 / })).toHaveCount(0);
    await expect(grid.getByRole('row', { name: /^ORD-1000 / })).toBeVisible();
  });
});

test.describe('xpath', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/xpath'); });

  test('value in a table row by neighbour text', async ({ page }) => {
    const total = page.locator('//table[@data-testid="xp-table"]//tr[td[normalize-space()="Bo Chen"]]/td[3]');
    await expect(total).toHaveText('$56.00');
  });

  test('starts-with for an id that changes every build', async ({ page }) => {
    await page.locator('//input[starts-with(@id, "search-")]').first().fill('headphones');
    await expect(page.locator('//input[starts-with(@id, "search-")]').first()).toHaveValue('headphones');
  });

  test('Edit button for Bo Chen by accessible name', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Edit Bo Chen' })).toBeVisible();
  });

  test('checkbox that differs by one attribute', async ({ page }) => {
    const sms = page.locator('//label[normalize-space()="Text me"]/input[@name="notify" and @value="sms"]');
    await sms.check();
    await expect(sms).toBeChecked();
    await expect(page.getByRole('checkbox', { name: 'Email me' })).not.toBeChecked();
  });

  test('button text in another script', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'जमा करें' })).toBeVisible();
  });

  test('XPath tester reports matches', async ({ page }) => {
    await page.getByRole('textbox', { name: 'XPath' }).fill('//table[@data-testid="xp-table"]//tbody/tr');
    await expect(page.getByRole('status').filter({ hasText: /match/ }).first()).toContainText('4');
  });

  test('XPath tester flags a syntax error', async ({ page }) => {
    await page.getByRole('textbox', { name: 'XPath' }).fill('//button[');
    await expect(page.getByRole('status').first()).not.toContainText('Type an XPath');
  });
});
