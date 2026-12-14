import { test, expect } from '@playwright/test';
import { startDag, boekFout, werkdagFoutAfmaken } from './helpers';

test('verder met je werkdag na herladen', async ({ page }) => {
  test.slow();
  await startDag(page);
  for (let t = 0; t < 2; t++)
    for (let n = 1; n <= 3; n++) {
      await boekFout(page);
      await page.getByRole('button', { name: n < 3 ? 'Opnieuw proberen' : 'Volgende →' }).click();
    }
  const bericht = await page.locator('.message-bubble').last().textContent();
  await page.reload();
  await page.getByRole('button', { name: 'Verder met je werkdag' }).click();
  await expect(page.locator('.message-bubble').last()).toHaveText(bericht!);
});

test('bekijk je dagafsluiting na herladen', async ({ page }) => {
  test.slow();
  await startDag(page);
  await werkdagFoutAfmaken(page);
  await page.reload();
  await page.getByRole('button', { name: 'Bekijk je dagafsluiting' }).click();
  await expect(page.getByRole('heading', { name: 'Dagafsluiting' })).toBeVisible();
});
