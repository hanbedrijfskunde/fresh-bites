import { CHARACTERS } from '@/data/characters';
import { getAccountById } from '@/data/accounts';
import type { PracticeItemTemplate } from '@/types';

/** The seven fixed practice items of PRD §6.3, from simple to harder. */
export const PRACTICE_ITEMS: PracticeItemTemplate[] = [
  {
    id: 'o1_kas_naar_bank',
    label: 'Kas naar bank',
    sender: CHARACTERS.fatima,
    message:
      'Goedemorgen! Ik heb net € 500 uit de kas naar de bank gebracht. Zoveel contant geld in de truck vind ik niet prettig.',
    amount: 500,
    correctAnswerTemplate: [
      { account: getAccountById('bank')!, debitFormula: 'amount', creditFormula: null },
      { account: getAccountById('kas')!, debitFormula: null, creditFormula: 'amount' },
    ],
    mutationType: 'activaruil',
    keyPoint: 'Geld verhuist van de kas naar de bank. Het balanstotaal blijft gelijk.',
    hints: [
      'Waar gaat het geld vandaan en waar komt het terecht? Allebei zijn het bezittingen.',
      'Twee activaposten: de ene neemt toe, de andere neemt af.',
    ],
  },
  {
    id: 'o2_betaling_leverancier',
    label: 'Betaling leverancier',
    sender: CHARACTERS.system,
    message:
      'Betaling uitgevoerd: € 480,00 naar Groothandel Verbeek, factuur van vorige week. Afgeschreven van de zakelijke rekening.',
    amount: 480,
    correctAnswerTemplate: [
      { account: getAccountById('crediteuren')!, debitFormula: 'amount', creditFormula: null },
      { account: getAccountById('bank')!, debitFormula: null, creditFormula: 'amount' },
    ],
    mutationType: 'balansverkorting',
    keyPoint: 'Betalen maakt je bezit én je schuld kleiner. Het balanstotaal daalt.',
    hints: [
      'FreshBites had een schuld aan de groothandel. Wat gebeurt er met die schuld, en waarmee is betaald?',
      'Crediteuren en Bank veranderen allebei. Welke kant hoort bij afname?',
    ],
  },
  {
    id: 'o3_huur',
    label: 'Huur standplaats',
    sender: CHARACTERS.system,
    message:
      'Automatische incasso uitgevoerd: huur standplaats Marktplein, € 150,00. Afgeschreven van de zakelijke rekening.',
    amount: 150,
    correctAnswerTemplate: [
      { account: getAccountById('huurkosten')!, debitFormula: 'amount', creditFormula: null },
      { account: getAccountById('bank')!, debitFormula: null, creditFormula: 'amount' },
    ],
    mutationType: 'via_resultaat',
    keyPoint:
      'Huur is een kostenpost. Kosten lopen via het resultaat, niet rechtstreeks via het eigen vermogen.',
    hints: [
      'Huur is een kostenpost. Waar komen kosten op de balans terecht?',
      'Kosten maken Resultaat vandaag lager. Het geld gaat van de bank af.',
    ],
  },
  {
    id: 'o4_inkoop_op_rekening',
    label: 'Inkoop groenten op rekening',
    sender: CHARACTERS.chef_mo,
    message:
      'De groothandel heeft de groenten gebracht! 🥬 Op de factuur staat € 400 plus € 36 btw, samen € 436. We betalen over 30 dagen.',
    amount: 400,
    vat: { rate: 9, basis: 'excl' },
    attachment: { document: 'supplierInvoice', filename: 'Factuur Groothandel.html' },
    correctAnswerTemplate: [
      { account: getAccountById('voorraad')!, debitFormula: 'excl', creditFormula: null },
      { account: getAccountById('te_verrekenen_btw')!, debitFormula: 'btw', creditFormula: null },
      { account: getAccountById('crediteuren')!, debitFormula: null, creditFormula: 'incl' },
    ],
    mutationType: 'balansverlenging',
    keyPoint:
      'Op rekening kopen maakt je bezit én je schuld groter. De btw op inkoop mag je verrekenen met de btw die je afdraagt.',
    hints: [
      'FreshBites krijgt groenten en krijgt een schuld. Kijk ook naar de btw op de factuur.',
      'Drie posten: Voorraad, Te verrekenen BTW en Crediteuren.',
    ],
  },
  {
    id: 'o5_verkoop_contant',
    label: 'Lunchverkoop contant',
    sender: CHARACTERS.chef_mo,
    message:
      'Een groep van kantoor haalde net lunch voor € 272,50, contant betaald 🥪 Daarvan is € 22,50 btw.',
    amount: 272.5,
    vat: { rate: 9, basis: 'incl' },
    attachment: { document: 'cashSaleReceipt', filename: 'Kassabon FreshBites.html' },
    correctAnswerTemplate: [
      { account: getAccountById('kas')!, debitFormula: 'incl', creditFormula: null },
      { account: getAccountById('omzet')!, debitFormula: null, creditFormula: 'excl' },
      { account: getAccountById('te_verrekenen_btw')!, debitFormula: null, creditFormula: 'btw' },
    ],
    mutationType: 'via_resultaat',
    keyPoint:
      'Verkopen levert omzet op. De btw die de klant betaalt, is niet van FreshBites: die draag je af.',
    hints: [
      'Er komt geld binnen, FreshBites verdient iets, en int btw voor de Belastingdienst.',
      'Drie posten: Kas, Resultaat vandaag en Te verrekenen BTW.',
    ],
  },
  {
    id: 'o6_verkoop_op_rekening',
    label: 'Cateringfactuur',
    sender: CHARACTERS.fatima,
    message:
      'Ik heb de factuur voor de catering bij het advocatenkantoor verstuurd: € 500 plus € 45 btw, samen € 545. Ze betalen binnen 14 dagen.',
    amount: 500,
    vat: { rate: 9, basis: 'excl' },
    attachment: { document: 'cateringInvoice', filename: 'Factuur Advocatenkantoor.html' },
    correctAnswerTemplate: [
      { account: getAccountById('debiteuren')!, debitFormula: 'incl', creditFormula: null },
      { account: getAccountById('omzet')!, debitFormula: null, creditFormula: 'excl' },
      { account: getAccountById('te_verrekenen_btw')!, debitFormula: null, creditFormula: 'btw' },
    ],
    mutationType: 'via_resultaat',
    keyPoint:
      'Omzet is er zodra je levert, ook als het geld nog niet binnen is. In plaats van geld heeft FreshBites een vordering op de klant.',
    hints: [
      'Dit lijkt op de vorige opgave, maar het geld is er nog niet. Wat heeft FreshBites in plaats van geld?',
      'Drie posten: Debiteuren, Resultaat vandaag en Te verrekenen BTW.',
    ],
  },
  {
    id: 'o7_storting_eigen_vermogen',
    label: 'Storting Fatima',
    sender: CHARACTERS.fatima,
    message:
      'Ik heb € 2.000 van mijn eigen spaargeld op de zakelijke rekening gezet, als buffer voor de winter.',
    amount: 2000,
    correctAnswerTemplate: [
      { account: getAccountById('bank')!, debitFormula: 'amount', creditFormula: null },
      { account: getAccountById('eigen_vermogen')!, debitFormula: null, creditFormula: 'amount' },
    ],
    mutationType: 'eigen_vermogen',
    keyPoint: 'Fatima legt eigen geld in. Dat is geen omzet: FreshBites verdient er niets aan.',
    hints: [
      'Verdient FreshBites hier iets aan? Zo niet, dan is het geen resultaat.',
      'Twee posten: Bank en Eigen vermogen.',
    ],
  },
];
