import { test, expect } from '@playwright/test';

test('create and complete a recipe', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Назва рецепта').fill('E2E Борщ');
  await page.getByLabel('Час приготування').fill('120');
  await page.getByRole('button', { name: 'Додати' }).click();
  await expect(page.getByRole('status')).toHaveText('Рецепт додано');
  const item = page.getByRole('listitem').filter({ hasText: 'E2E Борщ' });
  await expect(item).toContainText('E2E Борщ — 120 хв');
  await page.getByRole('button', { name: 'Відзначити приготованим: E2E Борщ' }).click();
  await expect(item).toHaveText('E2E Борщ — 120 хв — приготовано');
});

test('rejects short title', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Назва рецепта').fill('ab');
  await page.getByLabel('Час приготування').fill('30');
  await page.getByRole('button', { name: 'Додати' }).click();
  await expect(page.getByRole('status')).toHaveText('Некоректна назва');
});

test('rejects minutes out of range', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Назва рецепта').fill('E2E Вареники');
  for (const value of ['0', '241']) {
    await page.getByLabel('Час приготування').fill(value);
    await page.getByRole('button', { name: 'Додати' }).click();
    await expect(page.getByRole('status')).toHaveText('Некоректний час');
  }
  await expect(page.getByRole('listitem').filter({ hasText: 'E2E Вареники' })).toHaveCount(0);
});

test('keyboard: Tab order and submit with Enter', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Назва рецепта').focus();
  await page.keyboard.type('E2E Клавіатура');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Час приготування')).toBeFocused();
  await page.keyboard.type('45');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Додати' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Рецепт додано');
  await expect(page.getByRole('listitem').filter({ hasText: 'E2E Клавіатура' }))
    .toContainText('E2E Клавіатура — 45 хв');
});
