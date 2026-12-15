import { test, expect } from '../fixtures';

test.describe('hidden elements', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/hidden-elements'); });

  test('field appears after opening it', async ({ page }) => {
    await expect(page.getByLabel('Nickname')).toHaveCount(0);
    await page.getByTestId('edit-nickname').click();
    await page.getByLabel('Nickname').fill('Sam');
    await expect(page.getByLabel('Nickname')).toHaveValue('Sam');
  });

  test('banner blocks the click until accepted', async ({ page }) => {
    await page.getByRole('dialog', { name: 'Cookie consent' }).getByRole('button', { name: 'Accept cookies' }).click();
    await page.getByTestId('subscribe').click();
    await expect(page.getByTestId('subscribe-result')).toHaveText('Subscribed');
  });

  test('disabled until enabled', async ({ page }) => {
    await expect(page.getByTestId('company-name')).toBeDisabled();
    await page.getByTestId('enable-editing').click();
    await expect(page.getByTestId('company-name')).toBeEnabled();
    await page.getByTestId('company-name').fill('Kestrel');
  });

  test('invisible real checkbox behind a switch', async ({ page }) => {
    const sw = page.getByRole('switch', { name: 'Email alerts' });
    await sw.check();
    await expect(sw).toBeChecked();
  });

  test('real badge text vs text drawn by CSS', async ({ page }) => {
    await expect(page.getByTestId('sale-badge')).toHaveText('Sale');
    const drawn = page.locator('.pr-pseudo-sale').first();
    await expect(drawn).toHaveText('');
    const content = await drawn.evaluate((el) => getComputedStyle(el, '::before').content + getComputedStyle(el, '::after').content);
    expect(content).toContain('Sale');
  });
});

test.describe('svg and canvas', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/svg-and-canvas'); });

  test('svg icon button', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete item' }).click();
    await expect(page.getByTestId('svg-delete-result')).toHaveText('Deleted');
  });

  test('svg bar by xpath name()', async ({ page }) => {
    await page.locator('//*[name()="svg"][@data-testid="sales-chart"]/*[name()="rect"][@data-testid="bar-wed"]').click();
    await expect(page.getByTestId('chart-result')).toHaveText('Wed: 7 orders');
  });

  test('svg bar by test id', async ({ page }) => {
    await page.getByTestId('bar-mon').click();
    await expect(page.getByTestId('chart-result')).toHaveText(/^Mon: \d+ orders$/);
  });

  test('canvas tile via accessible fallback button', async ({ page }) => {
    await page.getByRole('button', { name: 'Green' }).click();
    await expect(page.getByTestId('canvas-result')).toHaveText('Green tile');
  });

  test('canvas tile by coordinates', async ({ page }) => {
    await page.getByTestId('tiles-canvas').click({ position: { x: 110, y: 40 } });
    await expect(page.getByTestId('canvas-result')).toHaveText('Green tile');
  });

  test('svg inside a shadow root', async ({ page }) => {
    await page.getByRole('button', { name: 'Add to favourites' }).click();
    await expect(page.getByText('Added', { exact: true }).first()).toBeVisible();
  });
});

test.describe('broken links', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/practice/broken-links'); });

  test('exactly two of five links are broken', async ({ page, request }) => {
    await expect(page.getByTestId('link-list').locator('a')).toHaveCount(5);
    const hrefs = await page.getByTestId('link-list').locator('a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    expect(hrefs).toHaveLength(5);
    const statuses = await Promise.all(hrefs.map(async (h) => (await request.get(h)).status()));
    expect(statuses.filter((s) => s >= 400)).toHaveLength(2);
  });

  test('icon link has an accessible name', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Open cart' })).toHaveAttribute('href', '/practice/shop/cart');
  });

  test('padded link text normalises', async ({ page }) => {
    await expect(page.getByTestId('track-order')).toHaveText('Track my order');
  });

  test('file download', async ({ page }) => {
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download-orders').click()]);
    expect(download.suggestedFilename()).toBe('orders-sample.csv');
  });
});

test.describe('generated ids', () => {
  test('saves the profile with stable locators', async ({ page }) => {
    await page.goto('/practice/generated-ids');
    await page.getByTestId('gen-name').fill('Ada Park');
    await page.getByTestId('gen-email').fill('ada@example.com');
    await page.getByTestId('gen-save').click();
    await expect(page.getByTestId('gen-result')).toHaveText('Profile saved.');
  });

  test('test ids survive release v2', async ({ page }) => {
    await page.goto('/practice/generated-ids?release=2');
    await page.getByTestId('gen-name').fill('Ada Park');
    await page.getByTestId('gen-save').click();
    await expect(page.getByTestId('gen-result')).toHaveText('Profile saved.');
  });
});

test.describe('localized text', () => {
  for (const [lang, place, placed, total] of [
    ['en', 'Place order', 'Order placed.', /Total: \$149\.00/],
    ['de', 'Bestellung aufgeben', 'Bestellung aufgegeben.', /Gesamt: 149,00\s€/],
  ] as const) {
    test(`checkout in ${lang}`, async ({ page }) => {
      await page.goto(`/practice/localized-text?lang=${lang}`);
      await expect(page.getByTestId('l10n-place-order')).toHaveText(place);
      await expect(page.getByTestId('l10n-total')).toHaveText(total);
      await page.getByTestId('l10n-email').fill('ada@example.com');
      await page.getByTestId('l10n-place-order').click();
      await expect(page.getByTestId('l10n-result')).toHaveText(placed);
    });
  }

  test('language switch changes copy without reload', async ({ page }) => {
    await page.goto('/practice/localized-text');
    await page.getByRole('radio', { name: 'Deutsch' }).check();
    await expect(page).toHaveURL(/lang=de/);
    await expect(page.getByTestId('l10n-place-order')).toHaveText('Bestellung aufgeben');
  });
});

test.describe('A/B variants', () => {
  for (const release of ['1', '2']) {
    test(`subscribe works on release ${release}`, async ({ page }) => {
      await page.goto(`/practice/ab-variants?release=${release}`);
      await page.getByTestId('ab-email').fill('ada@example.com');
      await page.getByTestId('ab-subscribe').click();
      await expect(page.getByTestId('ab-result')).toHaveText('You are on the list.');
    });
  }

  test('variant is exposed on the form', async ({ page }) => {
    await page.goto('/practice/ab-variants?release=2');
    await expect(page.getByTestId('ab-signup')).toHaveAttribute('data-variant', 'b');
  });
});
