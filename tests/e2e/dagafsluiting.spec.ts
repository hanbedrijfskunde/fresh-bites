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
  await page.getByRole('button', { name: 'Bekijk je dagafsluiting' }).click();
  await expect(page.getByRole('heading', { name: 'Dagafsluiting' })).toBeVisible();
});

test('op 1280 px breken de postnamen op de dagafsluiting op hooguit twee regels', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await startDag(page);
  await werkdagFoutAfmaken(page);
  const naam = page.getByRole('rowheader', { name: /Te verrekenen BTW/ });
  await expect(naam).toBeVisible();
  const regels = await naam.evaluate((el) => {
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
    const hoogte = el.getBoundingClientRect().height - 16; // py-2
    return Math.round(hoogte / lineHeight);
  });
  console.log(`Te verrekenen BTW op 1280 px: ${regels} regel(s)`);
  expect(regels).toBeLessThanOrEqual(2);
});
