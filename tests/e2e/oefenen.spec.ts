import { test, expect, type Page } from '@playwright/test';

async function begin(page: Page) {
  await page.goto('/fresh-bites/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Oefenen' }).click();
  await page.getByRole('button', { name: 'Overslaan' }).click();
}
const post = (page: Page, naam: string) => page.getByRole('button', { name: new RegExp(`^${naam},`) });
async function tik(page: Page, naam: string, keer: number) {
  for (let i = 0; i < keer; i++) await post(page, naam).click();
}

test('opgave 1 in één keer goed', async ({ page }) => {
  await begin(page);
  await tik(page, 'Bank', 1);
  await tik(page, 'Kas', 2);
  await page.getByRole('button', { name: 'Controleer' }).click();
  await expect(page.getByRole('heading', { name: '✅ Goed!' })).toBeVisible();
  await expect(page.getByText('4.100,00 → 4.600,00')).toBeVisible();
  await expect(page.getByText('Activa = passiva ✓')).toBeVisible();
  await page.getByRole('button', { name: 'Volgende' }).click();
  await expect(page.getByText('Oefenen · opgave 2 van 7')).toBeVisible();
});

test('drie keer fout toont de uitwerking', async ({ page }) => {
  await begin(page);
  await tik(page, 'Bank', 2);
  await tik(page, 'Kas', 1);
  const controleer = page.getByRole('button', { name: 'Controleer' });
  await controleer.click();
  await expect(page.getByText('Waar gaat het geld vandaan en waar komt het terecht? Allebei zijn het bezittingen.')).toBeVisible();
  await controleer.click();
  await expect(post(page, 'Bank')).toHaveAccessibleName(/klopt niet$/);
  await expect(page.getByText('klopt niet').first()).toBeVisible();
  await expect(page.getByText('Twee activaposten: de ene neemt toe, de andere neemt af.')).toBeVisible();
  await controleer.click();
  await expect(page.getByRole('heading', { name: 'Dit is de uitwerking.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Volgende' })).toBeEnabled();
});

test('verder oefenen na herladen', async ({ page }) => {
  await begin(page);
  await tik(page, 'Bank', 1);
  await tik(page, 'Kas', 2);
  await page.getByRole('button', { name: 'Controleer' }).click();
  await page.getByRole('button', { name: 'Volgende' }).click();
  await tik(page, 'Crediteuren', 1);
  await tik(page, 'Bank', 2);
  await page.getByRole('button', { name: 'Controleer' }).click();
  await page.getByRole('button', { name: 'Volgende' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Verder met oefenen · opgave 3 van 7' }).click();
  await expect(page.getByText('Oefenen · opgave 3 van 7')).toBeVisible();
});

test('spatie en Enter wisselen de stand', async ({ page }) => {
  await begin(page);
  await post(page, 'Bank').focus();
  await page.keyboard.press('Space');
  await expect(post(page, 'Bank')).toHaveAccessibleName(/, debet$/);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Bank: credit');
});
