import { test, expect, waitForApp } from '../fixtures';

test.describe('alerts and modals', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/alerts-and-modals'); });

  test('modal: Cancel keeps the product', async ({ page }) => {
    await page.getByTestId('open-dialog').click();
    const dialog = page.getByRole('dialog', { name: 'Delete this product?' });
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('dialog-outcome')).toHaveText('Kept');
  });

  test('modal: Delete confirms', async ({ page }) => {
    await page.getByTestId('open-dialog').click();
    await page.getByRole('dialog', { name: 'Delete this product?' }).getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByTestId('dialog-outcome')).toHaveText('Deleted');
  });

  test('modal: Escape closes it', async ({ page }) => {
    await page.getByTestId('open-dialog').click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('toast appears, then goes', async ({ page }) => {
    await page.getByTestId('save-changes').click();
    await expect(page.getByTestId('toast')).toHaveText('Changes saved');
    await expect(page.getByTestId('toast')).toBeHidden({ timeout: 5000 });
  });

  test('tooltip on hover', async ({ page }) => {
    await page.getByRole('button', { name: 'Shipping info' }).hover();
    await expect(page.getByRole('tooltip')).toHaveText('Ships in 2 business days');
  });

  test('native alert', async ({ page }) => {
    let message = '';
    page.once('dialog', (d) => { message = d.message(); d.accept(); });
    await page.getByTestId('alert-button').click();
    await expect(page.getByTestId('dialog-result')).toHaveText('Alert closed');
    expect(message).toBe('Your session will expire in 5 minutes.');
  });

  test('native confirm: accept', async ({ page }) => {
    page.once('dialog', (d) => d.accept());
    await page.getByTestId('confirm-button').click();
    await expect(page.getByTestId('dialog-result')).toHaveText('Confirmed');
  });

  test('native confirm: dismiss', async ({ page }) => {
    page.once('dialog', (d) => d.dismiss());
    await page.getByTestId('confirm-button').click();
    await expect(page.getByTestId('dialog-result')).toHaveText('Cancelled');
  });

  test('native prompt: type a value', async ({ page }) => {
    page.once('dialog', (d) => d.accept('Winter picks'));
    await page.getByTestId('prompt-button').click();
    await expect(page.getByTestId('dialog-result')).toHaveText('You entered: Winter picks');
  });

  test('native prompt: default value', async ({ page }) => {
    page.once('dialog', (d) => d.accept(d.defaultValue()));
    await page.getByTestId('prompt-button').click();
    await expect(page.getByTestId('dialog-result')).toHaveText('You entered: Summer picks');
  });

  test('native prompt: cancel', async ({ page }) => {
    page.once('dialog', (d) => d.dismiss());
    await page.getByTestId('prompt-button').click();
    await expect(page.getByTestId('dialog-result')).toHaveText('Prompt cancelled');
  });
});

test.describe('mouse hover', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/mouse-hover'); });

  test('nested hover menu reaches Two-factor', async ({ page }) => {
    await page.getByRole('menuitem', { name: 'Account' }).hover();
    await page.getByRole('menuitem', { name: 'Security' }).hover();
    await page.getByRole('menuitem', { name: 'Two-factor' }).click();
    await expect(page.getByTestId('menu-result')).toHaveText('Selected: Two-factor');
  });

  test('top-level item without a submenu', async ({ page }) => {
    await page.getByRole('menuitem', { name: 'Help' }).click();
    await expect(page.getByTestId('menu-result')).toHaveText('Selected: Help');
  });

  test('right-click menu', async ({ page }) => {
    await page.getByTestId('context-area').click({ button: 'right' });
    await page.getByRole('menu', { name: 'Row actions' }).getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.getByTestId('context-result')).toHaveText('Chose: Delete');
  });
});

test.describe('drag and drop', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/drag-and-drop'); });
  const order = (page) => page.getByRole('list', { name: 'Homepage sections' }).locator('[data-testid^="drag-"]');

  test('dragTo moves a row', async ({ page }) => {
    await page.getByTestId('drag-gift-guide').dragTo(page.getByTestId('drag-summer-sale'));
    await expect(order(page).first()).toHaveAttribute('data-testid', 'drag-gift-guide');
  });

  test('move buttons reorder', async ({ page }) => {
    await page.getByRole('button', { name: 'Move Best sellers up' }).click();
    await expect(order(page).nth(1)).toHaveAttribute('data-testid', 'drag-best-sellers');
  });

  test('edge move buttons are disabled', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Move Summer sale banner up' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Move Gift guide down' })).toBeDisabled();
  });

  test('tabs switch panels', async ({ page }) => {
    await page.getByRole('tab', { name: 'Specs' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('200 gsm');
  });

  test('accordion opens a region', async ({ page }) => {
    await page.getByRole('button', { name: 'Returns' }).click();
    await expect(page.getByRole('region', { name: 'Returns' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Returns' })).toHaveAttribute('aria-expanded', 'true');
  });
});

test.describe('window handles', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/window-handles'); });

  test('new tab opens a product', async ({ page, context }) => {
    const [tab] = await Promise.all([context.waitForEvent('page'), page.getByTestId('new-tab-link').click()]);
    await expect(tab).toHaveURL(/\/practice\/shop\/product/);
    await tab.close();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('pop-up sends a reply back', async ({ page }) => {
    const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByTestId('popup-button').click()]);
    await waitForApp(popup);
    await popup.getByLabel('Reply').fill('All good');
    await popup.getByTestId('popup-send').click();
    await expect(page.getByTestId('popup-reply')).toHaveText('Help window says: All good');
  });
});
