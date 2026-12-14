import { test, expect } from '@playwright/test';

test('?start=oefenen opent de oefenfase en verdwijnt uit de adresbalk', async ({ page }) => {
  await page.goto('/fresh-bites/');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/fresh-bites/?start=oefenen');
  await expect(page.getByRole('button', { name: 'Overslaan' })).toBeVisible();
  await expect(page).not.toHaveURL(/start=/);
});

test('?start=werkdag zet de cursor in Voornaam', async ({ page }) => {
  await page.goto('/fresh-bites/?start=werkdag');
  await expect(page.getByLabel('Voornaam')).toBeFocused();
  await expect(page).not.toHaveURL(/start=/);
});
