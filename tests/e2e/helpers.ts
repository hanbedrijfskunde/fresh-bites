import { expect, type Page } from '@playwright/test';

export async function startDag(page: Page): Promise<void> {
  await page.goto('/fresh-bites/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByLabel('Voornaam').fill('Test');
  await page.getByRole('button', { name: 'Start werkdag' }).click();
}

/** Boekt Kas debet 1 / Bank credit 1: nooit goed, wel in balans. */
export async function boekFout(page: Page): Promise<void> {
  const rekeningen = page.getByLabel('Selecteer rekening');
  await rekeningen.nth(0).selectOption('kas');
  await page.getByLabel('Debet').nth(0).fill('1');
  await rekeningen.nth(1).selectOption('bank');
  await page.getByLabel('Credit').nth(1).fill('1');
  await page.getByRole('button', { name: /Boeken/ }).click();
}

/**
 * Elke transactie drie keer fout. Met `laatsteDialoogOpen` blijft het laatste
 * dialoog (derde fout op transactie 5) open, zodat de test zelf kan sluiten.
 */
export async function werkdagFoutAfmaken(page: Page, laatsteDialoogOpen = false): Promise<void> {
  for (let transactie = 0; transactie < 5; transactie++) {
    for (let poging = 1; poging <= 3; poging++) {
      await boekFout(page);
      const knop = page.getByRole('button', { name: poging < 3 ? 'Opnieuw proberen' : /Volgende/ });
      await expect(knop).toBeVisible();
      if (laatsteDialoogOpen && transactie === 4 && poging === 3) return;
      await knop.click();
      if (poging === 3 && transactie < 4) {
        // Elke transactie begint met een leeg journaal
        await expect(page.getByLabel('Debet').first()).toHaveValue('');
        await expect(page.getByLabel('Selecteer rekening').first()).toHaveValue('');
      }
    }
  }
}
