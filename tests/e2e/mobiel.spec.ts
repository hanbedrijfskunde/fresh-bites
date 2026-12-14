import { test, expect, type Locator, type Page } from '@playwright/test';
import { calculateVat } from '../../src/utils/vat';
import {
  generateWholesaleReceipt,
  generateSupplierInvoice,
  generateCateringInvoice,
  generateCashSaleReceipt,
  generateSoftwareInvoice,
  generateEquipmentInvoice,
  generateRepairInvoice,
} from '../../src/utils/receiptGenerator';
import { startDag, werkdagFoutAfmaken } from './helpers';

/*
 * Studenten spelen FreshBites in het hoorcollege op hun eigen telefoon. Deze tests
 * leggen vast dat elke bijlage daar te lezen is zonder zijwaarts te schuiven, en dat
 * een iPhone niet inzoomt bij het invullen van de journaalpost. Op een desktop
 * verandert er niets.
 *
 * Per document het grootste bedrag uit de Vitest-cases: de breedste getallen.
 */
const DATE = new Date('2026-12-11T10:30:00');
const DOCS: [string, string][] = [
  ['kassabon groothandel', generateWholesaleReceipt(calculateVat(650, 9, 'incl'), DATE, 1234)],
  ['factuur leverancier', generateSupplierInvoice(calculateVat(750, 9, 'excl'), DATE, 1234)],
  ['verkoopfactuur catering', generateCateringInvoice(calculateVat(550, 9, 'excl'), DATE, 1234)],
  ['kassabon verkoop', generateCashSaleReceipt(calculateVat(400, 9, 'incl'), DATE, 1234)],
  ['factuur software', generateSoftwareInvoice(calculateVat(150, 21, 'incl'), DATE, 1234)],
  ['factuur friteuse', generateEquipmentInvoice(calculateVat(900, 21, 'incl'), 150, DATE, 1234)],
  ['factuur reparatie', generateRepairInvoice(calculateVat(500, 21, 'incl'), 100, DATE, 1234)],
];

async function openBijlage(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: /\.html/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog.locator('.overflow-auto');
}

/** Zet een document in de scrollcontainer van de bijlage en meet het. */
async function meet(container: Locator, html: string) {
  return container.evaluate((el, inhoud) => {
    el.innerHTML = inhoud;
    let kleinste = Infinity;
    for (const kind of el.querySelectorAll('*')) {
      const eigenTekst = [...kind.childNodes].some(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== ''
      );
      if (eigenTekst) kleinste = Math.min(kleinste, parseFloat(getComputedStyle(kind).fontSize));
    }
    // Elke rij van een regeltabel eindigt aan de rechterrand, en de bedragen staan
    // onder elkaar: de laatste zichtbare cel van elke rij begint op dezelfde plek.
    let scheef = 0;
    for (const tabel of el.querySelectorAll('table.fb-regels')) {
      const rechts = tabel.getBoundingClientRect().right;
      const begin: number[] = [];
      for (const rij of tabel.querySelectorAll('tr')) {
        const zichtbaar = [...rij.children].filter((c) => c.getClientRects().length > 0);
        const laatste = zichtbaar[zichtbaar.length - 1].getBoundingClientRect();
        scheef = Math.max(scheef, Math.abs(rechts - laatste.right));
        begin.push(laatste.left);
      }
      scheef = Math.max(scheef, Math.max(...begin) - Math.min(...begin));
    }
    const wortel = el.firstElementChild as HTMLElement;
    const stijl = getComputedStyle(wortel);
    // Een verkleind document zou door de breedte- en lettercontrole glippen: computed
    // font-size en scrollWidth negeren transform en zoom. Meet daarom de getekende schaal.
    let schaal = wortel.getBoundingClientRect().width / wortel.offsetWidth;
    for (let n: HTMLElement | null = wortel; n; n = n.parentElement) {
      const zoom = parseFloat(getComputedStyle(n).getPropertyValue('zoom') || '1');
      if (zoom !== 1) schaal = Math.min(schaal, zoom);
    }
    const metRuimte = (sel: string) =>
      [...el.querySelectorAll(sel)].filter((x) => x.getClientRects().length > 0).length;
    return {
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      kleinsteLetter: kleinste,
      scheef,
      paddingLeft: stijl.paddingLeft,
      maxWidth: stijl.maxWidth,
      schaal,
      smalZichtbaar: metRuimte('.fb-smal, .fb-kort'),
      breedVerborgen:
        el.querySelectorAll('.fb-aantal, .fb-prijs, .fb-breed').length -
        metRuimte('.fb-aantal, .fb-prijs, .fb-breed'),
    };
  }, html);
}

for (const breedte of [320, 360, 390]) {
  test(`elke bijlage past zonder zijwaarts schuiven op ${breedte} px`, async ({ page }) => {
    await page.setViewportSize({ width: breedte, height: 844 });
    await startDag(page);
    const container = await openBijlage(page);

    for (const [naam, html] of DOCS) {
      const m = await meet(container, html);
      expect(m.scrollWidth, `${naam}: breedte van de inhoud`).toBeLessThanOrEqual(
        m.clientWidth + 1
      );
      expect(m.kleinsteLetter, `${naam}: kleinste letter`).toBeGreaterThanOrEqual(11);
      expect(m.schaal, `${naam}: niet verkleind`).toBeGreaterThan(0.99);
      expect(m.scheef, `${naam}: bedragen onder elkaar, tabel tot de rand`).toBeLessThanOrEqual(2);
    }

    // De langste bestandsnaam in de game. "Advocatenkantoor.html" heeft geen afbreekpunt.
    const kop = page.getByRole('dialog').locator('h2').first(); // de kop staat vóór het document
    await kop.locator('span').last().evaluate((el) => {
      el.textContent = 'Factuur Advocatenkantoor.html';
    });
    const kopTeBreed = await kop.evaluate(
      (el) => el.parentElement!.scrollWidth - el.parentElement!.clientWidth
    );
    expect(kopTeBreed, 'kop van de bijlage past').toBeLessThanOrEqual(1);

    const sluiten = page.getByRole('dialog').getByRole('button', { name: 'Sluiten' });
    await expect(sluiten).toHaveCount(2);
    for (const knop of await sluiten.all()) {
      const box = (await knop.boundingBox())!;
      expect(box.x, 'linkerrand van een sluitknop').toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, 'rechterrand van een sluitknop').toBeLessThanOrEqual(breedte);
    }
  });
}

// Vanaf 640 px (Tailwinds sm) verandert er niets aan de documenten: een iPad staand, een
// half laptopscherm en een gewoon scherm.
for (const breedte of [768, 1280]) {
  test(`op ${breedte} px blijven de documenten gelijk`, async ({ page }) => {
    await page.setViewportSize({ width: breedte, height: 800 });
    await startDag(page);
    const container = await openBijlage(page);

    for (const [naam, html] of DOCS) {
      const m = await meet(container, html);
      const kassabon = naam.startsWith('kassabon');
      expect(m.paddingLeft, `${naam}: padding`).toBe(kassabon ? '30px' : '40px');
      expect(m.maxWidth, `${naam}: max-width`).toBe(kassabon ? '450px' : '600px');
      expect(m.smalZichtbaar, `${naam}: smalle varianten verborgen`).toBe(0);
      expect(m.breedVerborgen, `${naam}: brede kolommen zichtbaar`).toBe(0);
    }
  });
}

/** De berekende lettergrootte van elk invoerveld en elke keuzelijst in de journaalpost. */
async function veldletters(page: Page): Promise<string[]> {
  const velden = page.locator('main input, main select');
  await expect(velden.first()).toBeVisible();
  return velden.evaluateAll((els) => els.map((el) => getComputedStyle(el).fontSize));
}

test('invoervelden zoomen niet in op een telefoon', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await startDag(page);

  // iOS Safari zoomt in op elk veld met een letter kleiner dan 16 px.
  for (const grootte of await veldletters(page)) {
    expect(parseFloat(grootte), 'lettergrootte van een invoerveld').toBeGreaterThanOrEqual(16);
  }

  // Het €-teken mag niet over een lang bedrag heen vallen.
  const veld = page.locator('main input[inputmode="decimal"]').first();
  await veld.fill('436,70');
  const { euroRechts, tekstBegin } = await veld.evaluate((el) => {
    const euro = el.previousElementSibling!.getBoundingClientRect();
    const rand = el.getBoundingClientRect();
    return {
      euroRechts: euro.right,
      tekstBegin: rand.left + parseFloat(getComputedStyle(el).paddingLeft),
    };
  });
  expect(euroRechts, '€-teken eindigt vóór de tekst').toBeLessThanOrEqual(tekstBegin);
});

test('op een desktop houden invoervelden 14 px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await startDag(page);
  for (const grootte of await veldletters(page)) {
    expect(grootte, 'lettergrootte van een invoerveld').toBe('14px');
  }
});

for (const breedte of [360, 390]) {
  test(`dagafsluiting past op ${breedte} px`, async ({ page }) => {
    await page.setViewportSize({ width: breedte, height: 844 });
    await startDag(page);
    await werkdagFoutAfmaken(page);
    await expect(page.getByRole('heading', { name: 'Dagafsluiting' })).toBeVisible();
    const teBreed = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(teBreed, 'zijwaarts schuiven').toBeLessThanOrEqual(0);

    // Begin en eind staan per post onder hun kolomkop, in de echte browser.
    for (const tabel of ['Activa', 'Passiva']) {
      const t = page.getByRole('table', { name: tabel });
      const kop = async (naam: string) => (await t.getByRole('columnheader', { name: naam }).boundingBox())!;
      const rij = t.getByRole('row').filter({ has: page.getByRole('cell') }).first();
      const cel = async (i: number) => (await rij.getByRole('cell').nth(i).boundingBox())!;
      for (const [naam, i] of [['begin', 0], ['eind', 1]] as const) {
        const k = await kop(naam);
        const c = await cel(i);
        const overlap = Math.min(k.x + k.width, c.x + c.width) - Math.max(k.x, c.x);
        expect(overlap, `${tabel}: ${naam} onder zijn kop`).toBeGreaterThan(0);
      }
    }
  });
}

async function zijwaartsSchuiven(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

async function beginOefenen(page: Page, introKaarten: 'overslaan' | 'kaart3') {
  await page.goto('/fresh-bites/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Oefenen' }).click();
  if (introKaarten === 'overslaan') {
    await page.getByRole('button', { name: 'Overslaan' }).click();
  } else {
    await page.getByRole('button', { name: 'Volgende' }).click();
    await page.getByRole('button', { name: 'Volgende' }).click();
  }
}

for (const breedte of [360, 390]) {
  test.describe(`oefenen op ${breedte} px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: breedte, height: 844 });
    });

    test('opgave 1: geen zijwaarts schuiven, posten minstens 44 px hoog', async ({ page }) => {
      await beginOefenen(page, 'overslaan');
      await expect(page.getByText('Oefenen · opgave 1 van 7')).toBeVisible();
      expect(await zijwaartsSchuiven(page), 'zijwaarts schuiven').toBeLessThanOrEqual(0);
      const posten = page.getByRole('button', { name: /^[^,]+, € .*, (niks|debet|credit)$/ });
      expect(await posten.count()).toBeGreaterThan(0);
      for (const post of await posten.all()) {
        expect((await post.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    });

    test('na Volgende staat de nieuwe opgave in beeld en heeft de kop focus', async ({ page }) => {
      await beginOefenen(page, 'overslaan');
      const post = (naam: string) => page.getByRole('button', { name: new RegExp(`^${naam},`) });
      await post('Bank').click();
      await post('Kas').click();
      await post('Kas').click();
      await page.getByRole('button', { name: 'Controleer' }).click();
      await page.getByRole('button', { name: 'Volgende' }).click();
      const kop = page.getByRole('heading', { name: 'Oefenen · opgave 2 van 7' });
      await expect(kop).toBeFocused();
      expect((await kop.boundingBox())!.y).toBeGreaterThanOrEqual(0);
    });

    test('introkaart 3 past', async ({ page }) => {
      await beginOefenen(page, 'kaart3');
      await expect(page.getByRole('heading', { name: 'Debet en credit.' })).toBeVisible();
      expect(await zijwaartsSchuiven(page), 'zijwaarts schuiven').toBeLessThanOrEqual(0);
    });

    test('Regels past', async ({ page }) => {
      await beginOefenen(page, 'overslaan');
      await page.getByRole('button', { name: 'Regels' }).click();
      await expect(page.getByRole('heading', { name: 'Debet en credit.' })).toBeVisible();
      expect(await zijwaartsSchuiven(page), 'zijwaarts schuiven').toBeLessThanOrEqual(0);
      await page.getByRole('button', { name: 'Sluiten' }).click();
      await expect(page.getByRole('heading', { name: 'Debet en credit.' })).toBeHidden();
    });

    test('oud en nieuw saldo na een goed antwoord past', async ({ page }) => {
      await beginOefenen(page, 'overslaan');
      const post = (naam: string) => page.getByRole('button', { name: new RegExp(`^${naam},`) });
      await post('Bank').click();
      await post('Kas').click();
      await post('Kas').click();
      await page.getByRole('button', { name: 'Controleer' }).click();
      await expect(page.getByText('4.100,00 → 4.600,00')).toBeVisible();
      expect(await zijwaartsSchuiven(page), 'zijwaarts schuiven').toBeLessThanOrEqual(0);
    });
  });
}

for (const breedte of [360, 390]) {
  test.describe(`startlink op ${breedte} px`, () => {
    test.use({ viewport: { width: breedte, height: 844 } });

    test('?start=werkdag zet Voornaam in beeld met focus', async ({ page }) => {
      await page.goto('/fresh-bites/?start=werkdag');
      const veld = page.getByLabel('Voornaam');
      await expect(veld).toBeFocused();
      await expect(page).not.toHaveURL(/start=/);
      const box = await veld.boundingBox();
      expect(box, 'veld heeft een positie').not.toBeNull();
      expect(box!.y + box!.height, 'onderkant van het veld in beeld').toBeLessThanOrEqual(844);
    });

    test('zonder startlink heeft Voornaam geen focus', async ({ page }) => {
      await page.goto('/fresh-bites/');
      await expect(page.getByLabel('Voornaam')).toBeVisible();
      await expect(page.getByLabel('Voornaam')).not.toBeFocused();
    });
  });
}
