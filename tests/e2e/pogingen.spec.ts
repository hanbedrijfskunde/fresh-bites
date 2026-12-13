import { test, expect } from '@playwright/test';
import { startDag, boekFout, werkdagFoutAfmaken } from './helpers';

test('na de eerste fout staat er poging 1 van 3', async ({ page }) => {
  await startDag(page);
  await boekFout(page);
  await expect(page.getByRole('dialog').getByText('Poging 1 van 3')).toBeVisible();
});

test('drie keer fout bij elke transactie leidt naar de dagafsluiting', async ({ page }) => {
  await startDag(page);
  await werkdagFoutAfmaken(page);
  await expect(page.getByRole('heading', { name: 'Dagafsluiting' })).toBeVisible();
});

test('Escape na de derde fout op de laatste transactie leidt naar de dagafsluiting', async ({ page }) => {
  await startDag(page);
  await werkdagFoutAfmaken(page, true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Dagafsluiting' })).toBeVisible();
});
