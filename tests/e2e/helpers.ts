import { expect, type Page } from '@playwright/test';

export async function startDag(page: Page): Promise<void> {
  await page.goto('/fresh-bites/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByLabel('Voornaam').fill('Test');
  await page.getByRole('button', { name: 'Start dag' }).click();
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

/** Vijf transacties, elk drie keer fout: de dag loopt zonder punten af. */
export async function werkdagFoutAfmaken(page: Page): Promise<void> {
  for (let transactie = 0; transactie < 5; transactie++) {
    for (let poging = 1; poging <= 3; poging++) {
      await boekFout(page);
      const knop = page.getByRole('button', { name: poging < 3 ? 'Opnieuw proberen' : /Volgende/ });
      await expect(knop).toBeVisible();
      await knop.click();
    }
  }
}
