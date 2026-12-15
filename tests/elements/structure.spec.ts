import { test, expect } from '../fixtures';

test.describe('shadow DOM', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/shadow-dom'); });

  test('coupon field inside a shadow root', async ({ page }) => {
    await page.getByLabel('Coupon code').fill('SAVE10');
    // Locators pierce open shadow roots; the shadow input keeps the value.
    await expect(page.getByLabel('Coupon code')).toHaveValue('SAVE10');
    await expect(page.getByRole('button', { name: 'Apply coupon' })).toBeEnabled();
  });

  test('button two shadow roots deep', async ({ page }) => {
    await page.getByRole('button', { name: 'Add to wishlist' }).click();
    await expect(page.getByTestId('wishlist-outer')).toContainText(/saved/i);
  });

  test('date picker days are labelled inside the shadow root', async ({ page }) => {
    const days = page.getByRole('group', { name: /^Available from/ }).getByRole('button');
    await expect(days).toHaveCount(31);
    await expect(days.nth(11)).toHaveAccessibleName('December 12, 2026');
  });

  test('slotted design-system button', async ({ page }) => {
    await page.getByTestId('ds-button').getByRole('button', { name: 'Checkout' }).click();
    await expect(page.getByTestId('ds-result')).not.toBeEmpty();
  });
});

test.describe('iframes', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/iframes'); });

  test('card form inside a frame', async ({ page }) => {
    const card = page.frameLocator('iframe[title="Card details"]');
    await card.getByLabel('Card number').fill('4242 4242 4242 4242');
    await card.getByLabel('Expiry').fill('12/30');
    await card.getByLabel('CVC').fill('123');
    await expect(card.getByLabel('Card number')).toHaveValue('4242 4242 4242 4242');
  });

  test('nested frames: chat inside help center', async ({ page }) => {
    const chat = page.frameLocator('iframe[title="Help center"]').frameLocator('iframe[title="Chat"]');
    await chat.getByLabel('Message').fill('Hi');
    await chat.getByRole('button', { name: 'Send' }).click();
    await expect(chat.getByLabel('Message')).toHaveValue('');
  });

  test('shadow root inside an iframe', async ({ page }) => {
    const frame = page.frameLocator('iframe[title="Newsletter"]');
    await frame.getByTestId('newsletter-subscribe').click();
    await expect(frame.getByText('Subscribed')).toBeVisible();
  });

  test('frames are found by test id too', async ({ page }) => {
    await expect(page.getByTestId('card-frame')).toHaveAttribute('title', 'Card details');
    await expect(page.getByTestId('help-frame')).toHaveAttribute('title', 'Help center');
  });
});

test.describe('dropdowns', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/dropdowns'); });

  test('native select by value', async ({ page }) => {
    await page.getByTestId('native-select').selectOption('phones');
    await expect(page.getByTestId('native-select')).toHaveValue('phones');
  });

  test('native select by label', async ({ page }) => {
    await page.getByTestId('native-select').selectOption({ label: 'Wearables' });
    await expect(page.getByTestId('native-select')).toHaveValue('wearables');
  });

  test('combobox filters suggestions', async ({ page }) => {
    await page.getByTestId('combobox').fill('cam');
    await expect(page.getByRole('listbox', { name: 'Search products' }).getByRole('option')).toHaveText(['Cameras']);
  });

  test('combobox picks a suggestion', async ({ page }) => {
    await page.getByTestId('combobox').fill('cam');
    await page.getByRole('listbox', { name: 'Search products' }).getByRole('option', { name: 'Cameras' }).click();
    await expect(page.getByTestId('combobox')).toHaveValue('Cameras');
  });

  test('multi-select toggles options', async ({ page }) => {
    await page.getByTestId('multi-select').click();
    const audio = page.getByRole('listbox', { name: 'Brands' }).getByRole('option', { name: 'Audio' });
    await audio.click();
    await expect(audio).toHaveAttribute('aria-selected', 'true');
    await audio.click();
    await expect(audio).toHaveAttribute('aria-selected', 'false');
  });

  test('account menu opens and picks', async ({ page }) => {
    await page.getByTestId('account-menu').click();
    await expect(page.getByRole('menu', { name: 'Account' })).toBeVisible();
    await page.getByRole('menu', { name: 'Account' }).getByRole('menuitem').first().click();
    await expect(page.getByRole('menu', { name: 'Account' })).toBeHidden();
  });
});

test.describe('form controls', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/form-controls'); });

  test('email validation on blur', async ({ page }) => {
    const email = page.getByTestId('work-email');
    await email.fill('not-an-email');
    await email.blur();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAccessibleDescription('Enter a valid email.');
  });

  test('valid email clears the error', async ({ page }) => {
    const email = page.getByTestId('work-email');
    await email.fill('ada@example.com');
    await email.blur();
    await expect(email).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('radio group', async ({ page }) => {
    await page.getByRole('radio', { name: 'Pro' }).check();
    await expect(page.getByRole('radio', { name: 'Pro' })).toBeChecked();
    await expect(page.getByRole('radio', { name: 'Free' })).not.toBeChecked();
  });

  test('checkbox', async ({ page }) => {
    await page.getByTestId('newsletter').check();
    await expect(page.getByTestId('newsletter')).toBeChecked();
  });

  test('file upload', async ({ page }) => {
    await page.getByTestId('file-upload').setInputFiles({ name: 'shoe.png', mimeType: 'image/png', buffer: Buffer.from('png') });
    await expect(page.getByText('shoe.png').first()).toBeVisible();
  });

  test('slider with the keyboard', async ({ page }) => {
    await page.getByTestId('slider').press('ArrowRight');
    await expect(page.getByTestId('slider')).toHaveValue('41');
  });

  test('slider with fill', async ({ page }) => {
    await page.getByTestId('slider').fill('75');
    await expect(page.getByRole('slider', { name: /Stock level/ })).toHaveValue('75');
  });

  test('native date input', async ({ page }) => {
    await page.getByTestId('date-field').fill('2026-12-24');
    await expect(page.getByTestId('date-field')).toHaveValue('2026-12-24');
  });
});
