import { test, expect } from '../fixtures';
import { addToCart, cartLink } from '../helpers';

const titles = (page) => page.locator('article[data-testid^="product-"] h3');

test.beforeEach(async ({ page }) => {
  await page.goto('/practice/shop');
});

test('lists all eight products', async ({ page }) => {
  await expect(page.getByTestId('result-count')).toHaveText('8 products');
  await expect(page.locator('article[data-testid^="product-"]')).toHaveCount(8);
});

test('filters by name', async ({ page }) => {
  await page.getByTestId('catalog-filter').fill('camera');
  await expect(page.getByTestId('result-count')).toHaveText('2 products');
  await expect(titles(page)).toHaveText(['Field Camera', 'Instant Camera']);
});

test('name filter is case-insensitive', async ({ page }) => {
  await page.getByTestId('catalog-filter').fill('LOOP');
  await expect(page.getByTestId('result-count')).toHaveText('1 product');
});

test('shows zero products for an unknown name', async ({ page }) => {
  await page.getByTestId('catalog-filter').fill('toaster');
  await expect(page.getByTestId('result-count')).toHaveText('0 products');
});

test('filters by one category', async ({ page }) => {
  await page.getByTestId('category-filter').click();
  await page.getByRole('option', { name: 'Audio' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('2 products');
});

test('filters by two categories', async ({ page }) => {
  await page.getByTestId('category-filter').click();
  await page.getByRole('option', { name: 'Audio' }).click();
  await page.getByRole('option', { name: 'Cameras' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('4 products');
});

test('removes a category chip', async ({ page }) => {
  await page.getByTestId('category-filter').click();
  await page.getByRole('option', { name: 'Wearables' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('2 products');
  await page.getByRole('button', { name: 'Remove Wearables' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('8 products');
});

test('combines name and category filters', async ({ page }) => {
  await page.getByTestId('category-filter').click();
  await page.getByRole('option', { name: 'Cameras' }).click();
  await page.getByTestId('catalog-filter').fill('field');
  await expect(titles(page)).toHaveText(['Field Camera']);
});

const sortSelect = (page) => page.locator('select').filter({ has: page.locator('option', { hasText: 'Top rated' }) });

test('sorts by price, low to high', async ({ page }) => {
  await sortSelect(page).selectOption({ label: 'Price: low to high' });
  await expect(titles(page).first()).toHaveText('Step Band');
  await expect(titles(page).last()).toHaveText('Studio Laptop 14');
});

test('sorts by price, high to low', async ({ page }) => {
  await sortSelect(page).selectOption({ label: 'Price: high to low' });
  await expect(titles(page).first()).toHaveText('Studio Laptop 14');
});

test('sorts by rating', async ({ page }) => {
  await sortSelect(page).selectOption({ label: 'Top rated' });
  await expect(titles(page).first()).toHaveText('Field Camera');
  await expect(titles(page).last()).toHaveText('Step Band');
});

test('caps the price with the slider', async ({ page }) => {
  // Fragile slider: a div track with no role, so it can only be set by clicking a position.
  const track = page.getByText(/^Max price:/).locator('xpath=following-sibling::div[1]');
  const box = (await track.boundingBox())!;
  await track.click({ position: { x: box.width * 0.06, y: box.height / 2 } });
  await expect(page.getByText(/^Max price: (8\d|9\d|10\d)$/)).toBeVisible();
  await expect(page.getByTestId('result-count')).toHaveText('2 products');
});

test('recommendations arrive after a delay', async ({ page }) => {
  const recs = page.getByRole('region', { name: 'Recommendations' });
  await expect(recs.getByRole('listitem')).toHaveCount(3);
  await expect(recs).toContainText('Aero Headphones');
});

test('product title opens the product page', async ({ page }) => {
  await page.getByTestId('product-trail-phone').getByRole('link', { name: 'Trail Phone' }).click();
  await expect(page).toHaveURL(/product\?id=trail-phone/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Trail Phone');
});

test('header search opens a product', async ({ page }) => {
  await page.getByTestId('shop-search').fill('Loop');
  await page.getByRole('option', { name: 'Loop Watch' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Loop Watch');
});

test('header search works with the keyboard', async ({ page }) => {
  const search = page.getByTestId('shop-search');
  await search.fill('Pocket');
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pocket Speaker');
});

test('Buy now adds a product to the cart', async ({ page }) => {
  await addToCart(page, 'pocket-speaker');
  await expect(cartLink(page)).toHaveAccessibleName('Cart, 1 item');
});

test('Buy now shows a confirmation toast', async ({ page }) => {
  await addToCart(page, 'aero-headphones');
  await expect(page.getByTestId('toast')).toHaveText('Added Aero Headphones to your cart.');
});

test('buying the same product twice counts two items', async ({ page }) => {
  await addToCart(page, 'step-band');
  await addToCart(page, 'step-band');
  await expect(cartLink(page)).toHaveAccessibleName('Cart, 2 items');
});
