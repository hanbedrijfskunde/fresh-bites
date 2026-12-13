import { test, expect } from '@playwright/test';
import { startDag, werkdagFoutAfmaken } from './helpers';

test('na de werkdag volgt de dagafsluiting, daarna het eindscherm', async ({ page }) => {
  await startDag(page);
  await werkdagFoutAfmaken(page);
  const resultaat = await page
    .getByRole('table', { name: 'Resultatenrekening vandaag' })
    .getByRole('row')
    .last()
    .locator('td')
    .last()
    .textContent();
  await expect(
    page.getByRole('table', { name: 'Passiva' }).getByRole('row', { name: /Resultaat vandaag/ }).locator('td').last()
  ).toHaveText(resultaat!);
  await expect(page.getByText('Activa = passiva ✓')).toBeVisible();
  await page.getByRole('button', { name: 'Naar je resultaten' }).click();
  await expect(page.getByRole('heading', { name: 'Dag voltooid!' })).toBeVisible();
});
