# Technical Design Document (TDD)

## FreshBites: Een Dag als Boekhouder

**Versie:** 1.1
**Datum:** 13 december 2026 (versie 1.0: 18 december 2024)
**Status:** Draft
**Auteur:** Technical Team

> **Nieuw in documentversie 1.1:** het technisch ontwerp voor de oefenfase en de dagafsluiting (PRD documentversie 1.1, §5.5–5.7), te bouwen als productrelease v1.2. Zie §1.1, §3.3–3.4, §4.5–4.7, §5.2, §6.3, §7.1, §8.4, §11.4, §15.2 en §16.

---

## 1. Executive Summary

Dit document beschrijft de technische architectuur en implementatie van FreshBites, een webgebaseerde leersimulatie voor boekhoudonderwijs. Het systeem genereert gerandomiseerde transacties, valideert journaalposten in real-time, en biedt adaptieve feedback binnen een chat-gebaseerde interface.

### 1.1 Technische Scope

**MVP (v1.0):**
- Client-side React applicatie met TypeScript
- Deterministische randomisatie met seeding
- Real-time validatie en timer systeem
- LocalStorage voor sessie persistentie
- Responsive design (desktop/tablet prioriteit)

**Out of Scope voor MVP:**
- Backend API / database
- Multi-user / docent dashboard
- LMS integratie
- Authenticatie

**v1.2 (oefenfase en dagafsluiting):**
- A balance-sheet model: nine balance posts, an opening balance, and the account `eigen_vermogen`
- `LedgerEngine`: pure functions that turn journal entries into post mutations, closing balances, an income statement and ledger cards
- A fixed practice set of seven items and a `PracticeEngine` that checks the student's marks
- Four new screens: practice intro, practice, practice done, day closing
- Still client-side only: no backend, nothing leaves the device

---

## 2. System Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser Client                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   React UI   │◄─┤  State Mgmt  │◄─┤  Game Engine │          │
│  │  Components  │  │   (Zustand)  │  │   (Core)     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│         │                 │                  │                  │
│         │                 │                  ▼                  │
│         │                 │         ┌──────────────┐            │
│         │                 │         │ Validation   │            │
│         │                 │         │   Engine     │            │
│         │                 │         └──────────────┘            │
│         │                 │                  │                  │
│         │                 ▼                  ▼                  │
│         │         ┌──────────────────────────────┐              │
│         │         │   LocalStorage Persistence   │              │
│         │         └──────────────────────────────┘              │
│         │                                                       │
│         ▼                                                       │
│  ┌──────────────────────────────────────────────────┐          │
│  │          Static Assets & Content                 │          │
│  │  (Transaction Templates, Attachments, Hints)     │          │
│  └──────────────────────────────────────────────────┘          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Technology Stack

| Layer | Technology | Version | Rationale |
|-------|-----------|---------|-----------|
| **Framework** | React | 18.x | Component-based, excellent ecosystem |
| **Language** | TypeScript | 5.x | Type safety, better DX, catches errors early |
| **Build Tool** | Vite | 5.x | Fast HMR, modern build tool |
| **Styling** | Tailwind CSS | 3.x | Rapid development, consistent design system |
| **State Management** | Zustand | 4.x | Lightweight, simple API, TypeScript support |
| **Routing** | React Router | 6.x | Standard routing solution |
| **Forms** | React Hook Form | 7.x | Performance, minimal re-renders |
| **Testing** | Vitest + RTL | Latest | Fast, Vite-native, React testing |
| **E2E Testing** | Playwright | Latest | Reliable, cross-browser |
| **Linting** | ESLint + Prettier | Latest | Code quality, consistent formatting |
| **Random Generation** | seedrandom | 3.x | Deterministic randomization |
| **Date/Time** | date-fns | 3.x | Lightweight, tree-shakeable |
| **Hosting** | Vercel | N/A | Zero-config, automatic deploys |

---

## 3. Data Models

### 3.1 Core Domain Models

```typescript
// ============================================================================
// STATIC CONFIGURATION (Content)
// ============================================================================

/**
 * A template for generating transaction instances
 */
interface TransactionTemplate {
  id: string;
  poolId: string; // Which time slot this belongs to
  sender: Character;
  messageTemplate: string; // e.g., "Gekocht voor €{amount}, betaald €{partial} contant"
  attachment?: Attachment;

  // Randomization config
  amountRange: AmountRange;
  partialPaymentRange?: AmountRange; // For split payments

  // Correct answer generation
  correctAnswerTemplate: JournalEntryTemplate[];

  // Feedback & hints
  hints: HintLevel[];
  feedbackCorrect: FeedbackTemplate;
  feedbackIncorrect: FeedbackTemplate;

  // Difficulty metadata
  complexity: 'basic' | 'medium' | 'advanced';
  requiresMultipleRows: boolean;
}

interface JournalEntryTemplate {
  account: Account;
  debitFormula: FormulaString | null;  // e.g., "amount", "partial", "amount - partial"
  creditFormula: FormulaString | null;
}

type FormulaString = string; // "amount" | "partial" | "amount - partial" | null

interface AmountRange {
  min: number;      // e.g., 250
  max: number;      // e.g., 600
  step: number;     // e.g., 50
}

interface TransactionPool {
  id: string;
  timeSlot: string;         // e.g., "08:30"
  label: string;            // e.g., "Ochtend inkoop"
  templates: TransactionTemplate[];
}

interface Character {
  id: string;
  name: string;             // e.g., "Chef Mo"
  role: string;             // e.g., "Kok"
  avatar: string;           // Emoji or URL
  communicationStyle: 'informal' | 'formal' | 'neutral';
}

interface Account {
  id: string;
  name: string;             // e.g., "Voorraad", "Kas"
  type: AccountType;
  category: 'debit' | 'credit'; // Normal balance
}

type AccountType = 'activa' | 'passiva' | 'kosten' | 'opbrengsten';

interface Attachment {
  type: 'pdf' | 'image';
  filename: string;
  url: string; // Can be data URL or path to static asset
}

interface HintLevel {
  level: 1 | 2 | 3;
  text: string;
}

interface FeedbackTemplate {
  message: string;
  characterQuote?: string;  // Optional quote from character
}

// ============================================================================
// RUNTIME / GENERATED DATA
// ============================================================================

/**
 * A transaction instance generated for a specific simulation run
 */
interface GeneratedTransaction {
  id: string;                          // Unique ID for this instance
  templateId: string;                  // Reference to source template
  transactionNumber: number;           // 1-6
  timeSlot: string;                    // e.g., "08:32"
  sender: Character;

  // Generated content
  message: string;                     // Template with values filled in
  attachment?: Attachment;

  // Generated amounts
  generatedAmounts: {
    amount: number;
    partial?: number;                  // For split payments
  };

  // Computed correct answer
  correctAnswer: JournalEntry[];

  // Feedback & hints (copied from template)
  hints: HintLevel[];
  feedbackCorrect: FeedbackTemplate;
  feedbackIncorrect: FeedbackTemplate;

  // Timer configuration
  timeLimit: number;                   // Seconds, 0 = no limit
}

interface JournalEntry {
  account: Account;
  debit: number | null;
  credit: number | null;
}

/**
 * Complete simulation instance for a user
 */
interface Simulation {
  id: string;
  seed: string;                        // For reproducibility
  userId: string;                      // Student identifier
  createdAt: Date;

  config: SimulationConfig;
  transactions: GeneratedTransaction[];
}

interface SimulationConfig {
  relaxedMode: boolean;                // Extended time limits
  relaxedMultiplier: number;           // Default: 1.75

  transactionTimeLimits: {
    [transactionNumber: number]: number; // Seconds
  };

  timerWarningThreshold: number;       // Default: 30 seconds
  timerCriticalThreshold: number;      // Default: 10 seconds
}

// ============================================================================
// USER PROGRESS / SESSION STATE
// ============================================================================

interface UserProgress {
  simulationId: string;
  userId: string;
  seed: string;

  // Progress tracking
  currentTransactionIndex: number;     // 0-5
  status: 'not_started' | 'in_progress' | 'completed';

  // Performance metrics
  stars: number;                       // 0-6
  totalScore: number;                  // Decimal for intermediate scoring

  // Per-transaction state
  transactionProgress: {
    [transactionId: string]: TransactionProgress;
  };

  // Timing
  startedAt?: Date;
  completedAt?: Date;
  totalTimeSpent: number;              // Seconds

  // Session management
  lastSavedAt: Date;
}

interface TransactionProgress {
  transactionId: string;
  status: 'locked' | 'active' | 'completed';

  attempts: number;                    // 0-3
  hintsUsed: number;                   // 0-3
  hintsViewed: number[];               // Which hint levels viewed [1,2]

  timeRemaining: number | null;        // Seconds, null if no limit
  timeExpired: boolean;

  currentEntry: JournalEntry[];        // User's current input
  isCorrect: boolean | null;           // null = not submitted yet

  starsEarned: number;                 // 0, 0.5, or 1
  completedAt?: Date;
}

// ============================================================================
// VALIDATION
// ============================================================================

interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];

  // Detailed feedback
  balanceCheck: {
    isBalanced: boolean;
    debitTotal: number;
    creditTotal: number;
  };

  entryMatches: EntryMatchResult[];
}

interface ValidationError {
  type: 'NOT_BALANCED' | 'INCORRECT_ENTRY' | 'MISSING_ENTRY' | 'EXTRA_ENTRIES' | 'EMPTY_ENTRY';
  message: string;
  affectedRowIndex?: number;
}

interface EntryMatchResult {
  userEntry: JournalEntry;
  expectedEntry?: JournalEntry;       // If this should match something
  isCorrect: boolean;
  issues: string[];                   // e.g., ["Wrong account", "Debit should be credit"]
}

// ============================================================================
// UI STATE
// ============================================================================

interface UIState {
  // Screen navigation
  currentScreen: 'welcome' | 'simulation' | 'end';

  // Modals
  activeModal: 'none' | 'feedback' | 'attachment' | 'hint';
  modalData: ModalData | null;

  // Journal table
  journalRows: JournalRowState[];

  // Interaction state
  isSubmitting: boolean;
  canSubmit: boolean;
  showValidationErrors: boolean;
}

interface JournalRowState {
  id: string;
  accountId: string | null;
  debitValue: string;                 // String for input control
  creditValue: string;

  // UI feedback
  hasError: boolean;
  errorMessage?: string;
}

interface ModalData {
  type: 'feedback' | 'attachment' | 'hint';
  content: FeedbackModalData | AttachmentModalData | HintModalData;
}

interface FeedbackModalData {
  isCorrect: boolean;
  message: string;
  characterQuote?: string;
  starsEarned: number;
  currentAttempt: number;
  maxAttempts: number;
  showSolution: boolean;
  solution?: JournalEntry[];
}

interface AttachmentModalData {
  filename: string;
  url: string;
  type: 'pdf' | 'image';
}

interface HintModalData {
  level: 1 | 2 | 3;
  text: string;
  starPenalty: number;
}

// ============================================================================
// TIMER
// ============================================================================

interface TimerState {
  transactionId: string;
  timeLimit: number;                   // Total seconds
  timeRemaining: number;               // Current seconds
  isRunning: boolean;
  isPaused: boolean;                   // Future: pause capability

  status: 'normal' | 'warning' | 'critical' | 'expired';

  startedAt?: Date;
  pausedAt?: Date;
}
```

### 3.2 Content Data Structure

**File: `/src/data/accounts.ts`**
```typescript
export const ACCOUNTS: Account[] = [
  { id: 'kas', name: 'Kas', type: 'activa', category: 'debit' },
  { id: 'bank', name: 'Bank', type: 'activa', category: 'debit' },
  { id: 'debiteuren', name: 'Debiteuren', type: 'activa', category: 'debit' },
  { id: 'voorraad', name: 'Voorraad', type: 'activa', category: 'debit' },
  { id: 'inventaris', name: 'Inventaris', type: 'activa', category: 'debit' },
  { id: 'crediteuren', name: 'Crediteuren', type: 'passiva', category: 'credit' },
  { id: 'omzet', name: 'Omzet', type: 'opbrengsten', category: 'credit' },
  { id: 'inkoopwaarde', name: 'Inkoopwaarde omzet', type: 'kosten', category: 'debit' },
  { id: 'huurkosten', name: 'Huurkosten', type: 'kosten', category: 'debit' },
  { id: 'loonkosten', name: 'Loonkosten', type: 'kosten', category: 'debit' },
  { id: 'overige_kosten', name: 'Overige kosten', type: 'kosten', category: 'debit' },
  { id: 'afschrijvingskosten', name: 'Afschrijvingskosten', type: 'kosten', category: 'debit' },
];
```

**File: `/src/data/characters.ts`**
```typescript
export const CHARACTERS: Record<string, Character> = {
  chef_mo: {
    id: 'chef_mo',
    name: 'Chef Mo',
    role: 'Kok',
    avatar: '👨‍🍳',
    communicationStyle: 'informal',
  },
  fatima: {
    id: 'fatima',
    name: 'Fatima',
    role: 'Eigenaar',
    avatar: '👩‍💼',
    communicationStyle: 'formal',
  },
  system: {
    id: 'system',
    name: 'Systeem',
    role: 'Notificatie',
    avatar: '🔔',
    communicationStyle: 'neutral',
  },
};
```

**File: `/src/data/transaction-pools.ts`**
```typescript
export const TRANSACTION_POOLS: TransactionPool[] = [
  {
    id: 'pool_a',
    timeSlot: '08:30',
    label: 'Ochtend inkoop',
    templates: [
      {
        id: 'a1_voorraad_contant',
        poolId: 'pool_a',
        sender: CHARACTERS.chef_mo,
        messageTemplate: 'Hey! Net €{amount} aan verse ingrediënten gekocht bij de groothandel. Heb contant betaald uit de kas. Kun je dit even boeken? 🥬🍅',
        attachment: {
          type: 'pdf',
          filename: 'Kassabon_groothandel.pdf',
          url: '/assets/attachments/receipt_wholesale.pdf',
        },
        amountRange: { min: 250, max: 600, step: 50 },
        correctAnswerTemplate: [
          { account: ACCOUNTS[3], debitFormula: 'amount', creditFormula: null },
          { account: ACCOUNTS[0], debitFormula: null, creditFormula: 'amount' },
        ],
        hints: [
          { level: 1, text: 'Je koopt iets (voorraad neemt toe) en betaalt contant (kas neemt af). Welke kant is debet, welke credit?' },
          { level: 2, text: 'Gebruik de rekeningen "Voorraad" en "Kas". Voorraad is een actief, dus toename = debet.' },
          { level: 3, text: 'Voorraad €{amount} debet, Kas €{amount} credit.' },
        ],
        feedbackCorrect: {
          message: 'Goed geboekt!',
          characterQuote: 'Top, dan weet ik dat de administratie klopt als ik boodschappen doe! 👍',
        },
        feedbackIncorrect: {
          message: 'Dat klopt nog niet helemaal.',
        },
        complexity: 'basic',
        requiresMultipleRows: false,
      },
      {
        id: 'a2_voorraad_rekening',
        poolId: 'pool_a',
        sender: CHARACTERS.chef_mo,
        messageTemplate: 'Morgen! Ingrediënten besteld voor €{amount}. Betalen we volgende week aan de leverancier.',
        amountRange: { min: 300, max: 700, step: 50 },
        correctAnswerTemplate: [
          { account: ACCOUNTS[3], debitFormula: 'amount', creditFormula: null },
          { account: ACCOUNTS[5], debitFormula: null, creditFormula: 'amount' },
        ],
        hints: [
          { level: 1, text: 'Je ontvangt voorraad (toename actief) maar betaalt nog niet. Wat voor schuld ontstaat er?' },
          { level: 2, text: 'Gebruik "Voorraad" (debet) en "Crediteuren" (credit).' },
          { level: 3, text: 'Voorraad €{amount} debet, Crediteuren €{amount} credit.' },
        ],
        feedbackCorrect: {
          message: 'Perfect!',
          characterQuote: 'Crediteuren, dat is de leverancier waar we nog aan moeten betalen toch? 📝',
        },
        feedbackIncorrect: {
          message: 'Niet helemaal correct.',
        },
        complexity: 'basic',
        requiresMultipleRows: false,
      },
    ],
  },
  // Additional pools defined similarly...
];
```

### 3.3 Balance Sheet & Practice Models (v1.2)

**Design rules**

- **The correct journal entry is the single source.** Expected marks, balance mutations, the income statement and ledger cards are all derived from `JournalEntry[]`. Nothing is written twice by hand, the same way the solution, hints and attachment share one `VatBreakdown`.
- **Whole cents.** All balance amounts are integers in cents, through `toCents` from `src/utils/vat.ts`.
- **Derived, not stored.** Balances and the day closing are computed from data the store already holds. Only practice progress is new persisted state.
- **"Resultaat vandaag" is a post, not an account.** Every revenue and cost account rolls up into it. `eigen_vermogen` is a real account, but it does not appear in the werkdag dropdown.

**File: `/src/types/index.ts` (additions)**

```typescript
// 'eigen_vermogen' is new. getAccountsByType() only returns the four existing groups,
// so the werkdag dropdown leaves Eigen vermogen out without a separate flag.
export type AccountType = 'activa' | 'passiva' | 'eigen_vermogen' | 'kosten' | 'opbrengsten';

export type BalanceSide = 'activa' | 'passiva';

export type BalancePostId =
  | 'inventaris' | 'voorraad' | 'debiteuren' | 'bank' | 'kas'
  | 'eigen_vermogen' | 'resultaat' | 'crediteuren' | 'te_verrekenen_btw';

export interface BalancePost {
  id: BalancePostId;
  name: string;        // e.g. 'Resultaat vandaag'
  side: BalanceSide;
  order: number;       // display order within its side
}

/** A post the student pointed at. A post that is absent from BalanceMarks stands on "niks". */
export type Mark = 'debet' | 'credit';
export type BalanceMarks = Partial<Record<BalancePostId, Mark>>;

/** Saldi in whole cents, each on its post's own side (activa: debit saldo, passiva: credit saldo). */
export type BalanceSaldi = Record<BalancePostId, number>;

export interface IncomeStatementLine {
  accountId: string;
  name: string;
  kind: 'opbrengst' | 'kosten';
  amountCents: number;  // positive; `kind` gives the sign
}

export interface IncomeStatement {
  lines: IncomeStatementLine[];  // revenue first, then costs, in ACCOUNTS order; zero lines dropped
  resultCents: number;           // Σ revenue − Σ costs; negative = verlies
}

export interface LedgerCardLine {
  label: string;        // '10:45 · Vaste lasten'; on 'resultaat' the account: '10:45 · Huurkosten'; practice: 'O3 · Huur standplaats'
  side: Mark;
  amountCents: number;
}

export interface LedgerCard {
  postId: BalancePostId;
  openingCents: number;
  lines: LedgerCardLine[];
  closingCents: number;
}

export type MutationType =
  | 'activaruil' | 'balansverlenging' | 'balansverkorting' | 'via_resultaat' | 'eigen_vermogen';

export type PracticeDocument = 'supplierInvoice' | 'cashSaleReceipt' | 'cateringInvoice';

/** Authoring shape in src/data/practice-set.ts. Fixed amounts: no ranges, no amount mismatch. */
export interface PracticeItemTemplate {
  id: string;                     // 'o3_huur'
  label: string;                  // 'Huur standplaats' (summary, ledger card)
  sender: Character;
  message: string;                // final text; every € amount in it appears on the attachment
  amount: number;
  vat?: { rate: VatRate; basis: VatBasis };
  attachment?: { document: PracticeDocument; filename: string };
  correctAnswerTemplate: JournalEntryTemplate[];  // same formula language as the werkdag
  mutationType: MutationType;     // shown to students or not: PRD open question 11
  keyPoint: string;               // "Kern": the one insight of this item, shown in the feedback (PRD §6.3)
  hints: [string, string];        // levels 1 and 2; level 3 is the solution
}

/** Resolved at runtime by resolvePracticeItem(). Never persisted. */
export interface PracticeItem extends PracticeItemTemplate {
  vatBreakdown?: VatBreakdown;
  journal: JournalEntry[];
  expectedMarks: BalanceMarks;
  attachmentHtml?: string;
}

export interface PracticeItemProgress {
  attempts: number;
  hintsShown: 0 | 1 | 2;
  status: 'open' | 'solved' | 'solution_shown';
}

export interface PracticeProgress {
  introSeen: boolean;
  currentIndex: number;           // 0 … PRACTICE_ITEMS.length; equal to length = done
  items: Record<string, PracticeItemProgress>;
  completedAt?: string;           // ISO timestamp
}

export interface DayClosing {
  opening: BalanceSaldi;
  closing: BalanceSaldi;
  mutatedPosts: BalancePostId[];  // touched today, even if the net change is zero
  incomeStatement: IncomeStatement;
}

export type ScreenType =
  | 'welcome'
  | 'practice_intro' | 'practice' | 'practice_done'   // v1.2
  | 'simulation'
  | 'closing'                                          // v1.2
  | 'end' | 'review';
```

### 3.4 Balance & Practice Content (v1.2)

**File: `/src/data/accounts.ts` (addition)**

```typescript
{ id: 'eigen_vermogen', name: 'Eigen vermogen', type: 'eigen_vermogen', category: 'credit' },
```

**File: `/src/data/balance-sheet.ts` (new)**

```typescript
export const BALANCE_POSTS: BalancePost[] = [
  { id: 'inventaris',        name: 'Inventaris',        side: 'activa',  order: 1 },
  { id: 'voorraad',          name: 'Voorraad',          side: 'activa',  order: 2 },
  { id: 'debiteuren',        name: 'Debiteuren',        side: 'activa',  order: 3 },
  { id: 'bank',              name: 'Bank',              side: 'activa',  order: 4 },
  { id: 'kas',               name: 'Kas',               side: 'activa',  order: 5 },
  { id: 'eigen_vermogen',    name: 'Eigen vermogen',    side: 'passiva', order: 1 },
  { id: 'resultaat',         name: 'Resultaat vandaag', side: 'passiva', order: 2 },
  { id: 'crediteuren',       name: 'Crediteuren',       side: 'passiva', order: 3 },
  { id: 'te_verrekenen_btw', name: 'Te verrekenen BTW', side: 'passiva', order: 4 },
];

/** Revenue and cost accounts land on 'resultaat'; every other account shares its id with its post. */
export function postForAccount(account: Account): BalancePostId {
  if (account.type === 'opbrengsten' || account.type === 'kosten') return 'resultaat';
  return account.id as BalancePostId; // a unit test asserts this cast holds for every account
}

/** PRD §5.7, in cents. Both sides total 2_500_000 (€ 25.000,00). */
export const OPENING_BALANCE: BalanceSaldi = {
  inventaris: 1_800_000, voorraad: 60_000, debiteuren: 80_000, bank: 410_000, kas: 150_000,
  eigen_vermogen: 2_320_000, resultaat: 0, crediteuren: 120_000, te_verrekenen_btw: 60_000,
};
```

**File: `/src/data/practice-set.ts` (new)**

`PRACTICE_ITEMS: PracticeItemTemplate[]` holds the seven items of PRD §6.3, in order. One item as an example:

```typescript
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
    { account: getAccount('voorraad'),          debitFormula: 'excl', creditFormula: null },
    { account: getAccount('te_verrekenen_btw'), debitFormula: 'btw',  creditFormula: null },
    { account: getAccount('crediteuren'),       debitFormula: null,   creditFormula: 'incl' },
  ],
  mutationType: 'balansverlenging',
  keyPoint: 'Op rekening kopen maakt je bezit én je schuld groter. De btw op inkoop mag je verrekenen met de btw die je afdraagt.',
  hints: [
    'FreshBites krijgt groenten en krijgt een schuld. Kijk ook naar de btw op de factuur.',
    'Drie posten: Voorraad, Te verrekenen BTW en Crediteuren.',
  ],
},
```

Items without VAT (O1, O2, O3, O7) use the formula `amount`. The amounts of O5 (€ 272,50 incl. 9%) and the others are chosen so that the existing document builders produce exact lines; for example, `buildCashSaleReceipt` needs a multiple of € 2,50.

---

## 4. Core Engine Logic

### 4.1 Simulation Generator

**File: `/src/engine/SimulationGenerator.ts`**

```typescript
import seedrandom from 'seedrandom';

export class SimulationGenerator {
  private rng: seedrandom.PRNG;

  constructor(private seed: string) {
    this.rng = seedrandom(seed);
  }

  /**
   * Generate a complete simulation with randomized transactions
   */
  public generateSimulation(
    userId: string,
    pools: TransactionPool[],
    config: SimulationConfig
  ): Simulation {
    const transactions: GeneratedTransaction[] = [];

    for (let i = 0; i < pools.length; i++) {
      const pool = pools[i];
      const template = this.selectTemplate(pool.templates);
      const transaction = this.generateTransaction(template, i + 1, config);
      transactions.push(transaction);
    }

    return {
      id: this.generateId(),
      seed: this.seed,
      userId,
      createdAt: new Date(),
      config,
      transactions,
    };
  }

  /**
   * Select a random template from pool
   */
  private selectTemplate(templates: TransactionTemplate[]): TransactionTemplate {
    const index = Math.floor(this.rng() * templates.length);
    return templates[index];
  }

  /**
   * Generate a transaction instance from template
   */
  private generateTransaction(
    template: TransactionTemplate,
    transactionNumber: number,
    config: SimulationConfig
  ): GeneratedTransaction {
    // Generate amounts
    const amount = this.generateAmount(template.amountRange);
    let partial: number | undefined;

    if (template.partialPaymentRange) {
      const percentage = this.generateAmount(template.partialPaymentRange) / 100;
      partial = this.roundToNearestTen(amount * percentage);
    }

    // Fill in message template
    const message = this.fillTemplate(template.messageTemplate, { amount, partial });

    // Generate correct answer
    const correctAnswer = this.generateCorrectAnswer(
      template.correctAnswerTemplate,
      { amount, partial }
    );

    // Determine time limit
    const baseLimit = config.transactionTimeLimits[transactionNumber] || 120;
    const timeLimit = config.relaxedMode
      ? Math.round(baseLimit * config.relaxedMultiplier)
      : baseLimit;

    return {
      id: this.generateId(),
      templateId: template.id,
      transactionNumber,
      timeSlot: template.poolId.replace('pool_', '').toUpperCase(), // Format time
      sender: template.sender,
      message,
      attachment: template.attachment,
      generatedAmounts: { amount, partial },
      correctAnswer,
      hints: this.fillHints(template.hints, { amount, partial }),
      feedbackCorrect: template.feedbackCorrect,
      feedbackIncorrect: template.feedbackIncorrect,
      timeLimit,
    };
  }

  /**
   * Generate random amount within range
   */
  private generateAmount(range: AmountRange): number {
    const steps = (range.max - range.min) / range.step;
    const randomStep = Math.floor(this.rng() * (steps + 1));
    return range.min + (randomStep * range.step);
  }

  /**
   * Round to nearest 10 for partial payments
   */
  private roundToNearestTen(value: number): number {
    return Math.round(value / 10) * 10;
  }

  /**
   * Fill template string with values
   */
  private fillTemplate(template: string, values: Record<string, any>): string {
    let result = template;
    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined) {
        result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value.toString());
      }
    }
    return result;
  }

  /**
   * Generate correct journal entries from template
   */
  private generateCorrectAnswer(
    templates: JournalEntryTemplate[],
    values: Record<string, any>
  ): JournalEntry[] {
    return templates.map(template => ({
      account: template.account,
      debit: template.debitFormula ? this.evaluateFormula(template.debitFormula, values) : null,
      credit: template.creditFormula ? this.evaluateFormula(template.creditFormula, values) : null,
    }));
  }

  /**
   * Evaluate formula string with values
   */
  private evaluateFormula(formula: string, values: Record<string, any>): number {
    // Simple formula evaluation: "amount", "partial", "amount - partial"
    let result = formula;
    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined) {
        result = result.replace(new RegExp(key, 'g'), value.toString());
      }
    }

    // Evaluate mathematical expression (safely)
    try {
      return eval(result); // In production, use a safe math evaluator library
    } catch (e) {
      console.error('Formula evaluation error:', formula, e);
      return 0;
    }
  }

  /**
   * Fill hint templates with values
   */
  private fillHints(hints: HintLevel[], values: Record<string, any>): HintLevel[] {
    return hints.map(hint => ({
      ...hint,
      text: this.fillTemplate(hint.text, values),
    }));
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

### 4.2 Validation Engine

**File: `/src/engine/ValidationEngine.ts`**

```typescript
export class ValidationEngine {
  /**
   * Validate user's journal entry against correct answer
   */
  public validate(
    userEntry: JournalEntry[],
    correctAnswer: JournalEntry[]
  ): ValidationResult {
    const errors: ValidationError[] = [];
    const entryMatches: EntryMatchResult[] = [];

    // Step 1: Check if entries are not empty
    if (userEntry.length === 0 || this.hasEmptyRows(userEntry)) {
      errors.push({
        type: 'EMPTY_ENTRY',
        message: 'Vul minimaal één regel in met rekening en bedrag.',
      });
    }

    // Step 2: Check balance
    const debitTotal = this.calculateTotal(userEntry, 'debit');
    const creditTotal = this.calculateTotal(userEntry, 'credit');
    const isBalanced = Math.abs(debitTotal - creditTotal) < 0.01; // Floating point tolerance

    const balanceCheck = {
      isBalanced,
      debitTotal,
      creditTotal,
    };

    if (!isBalanced) {
      errors.push({
        type: 'NOT_BALANCED',
        message: `Debet (€${debitTotal.toFixed(2)}) is niet gelijk aan credit (€${creditTotal.toFixed(2)}).`,
      });
    }

    // Step 3: Match entries
    const { matches, missingEntries, extraEntries } = this.matchEntries(userEntry, correctAnswer);

    entryMatches.push(...matches);

    if (missingEntries.length > 0) {
      errors.push({
        type: 'MISSING_ENTRY',
        message: `Je mist ${missingEntries.length} regel(s) in je journaalpost.`,
      });
    }

    if (extraEntries.length > 0) {
      errors.push({
        type: 'EXTRA_ENTRIES',
        message: `Je hebt ${extraEntries.length} regel(s) te veel.`,
      });
    }

    // Check individual incorrect entries
    const incorrectMatches = matches.filter(m => !m.isCorrect);
    if (incorrectMatches.length > 0) {
      errors.push({
        type: 'INCORRECT_ENTRY',
        message: `${incorrectMatches.length} regel(s) zijn niet correct.`,
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      balanceCheck,
      entryMatches,
    };
  }

  /**
   * Check if any rows are empty
   */
  private hasEmptyRows(entries: JournalEntry[]): boolean {
    return entries.some(e =>
      !e.account ||
      (e.debit === null && e.credit === null) ||
      (e.debit === 0 && e.credit === 0)
    );
  }

  /**
   * Calculate total for debit or credit side
   */
  private calculateTotal(entries: JournalEntry[], side: 'debit' | 'credit'): number {
    return entries.reduce((sum, entry) => {
      const value = side === 'debit' ? entry.debit : entry.credit;
      return sum + (value || 0);
    }, 0);
  }

  /**
   * Match user entries against correct answer
   */
  private matchEntries(
    userEntry: JournalEntry[],
    correctAnswer: JournalEntry[]
  ): {
    matches: EntryMatchResult[];
    missingEntries: JournalEntry[];
    extraEntries: JournalEntry[];
  } {
    const matches: EntryMatchResult[] = [];
    const unmatchedCorrect = [...correctAnswer];
    const unmatchedUser = [...userEntry];

    // Find exact matches
    for (let i = unmatchedUser.length - 1; i >= 0; i--) {
      const userRow = unmatchedUser[i];
      const matchIndex = unmatchedCorrect.findIndex(correct =>
        this.entriesMatch(userRow, correct)
      );

      if (matchIndex !== -1) {
        matches.push({
          userEntry: userRow,
          expectedEntry: unmatchedCorrect[matchIndex],
          isCorrect: true,
          issues: [],
        });
        unmatchedCorrect.splice(matchIndex, 1);
        unmatchedUser.splice(i, 1);
      }
    }

    // Analyze remaining unmatched entries
    for (const userRow of unmatchedUser) {
      const issues: string[] = [];
      let closestMatch: JournalEntry | undefined;

      // Try to find what's wrong
      const accountMatch = unmatchedCorrect.find(c => c.account.id === userRow.account.id);
      if (accountMatch) {
        closestMatch = accountMatch;
        if (userRow.debit !== accountMatch.debit) {
          issues.push('Verkeerd debetbedrag');
        }
        if (userRow.credit !== accountMatch.credit) {
          issues.push('Verkeerd creditbedrag');
        }
      } else {
        issues.push('Verkeerde rekening');
      }

      matches.push({
        userEntry: userRow,
        expectedEntry: closestMatch,
        isCorrect: false,
        issues,
      });
    }

    return {
      matches,
      missingEntries: unmatchedCorrect,
      extraEntries: unmatchedUser,
    };
  }

  /**
   * Check if two journal entries match exactly
   */
  private entriesMatch(a: JournalEntry, b: JournalEntry): boolean {
    return (
      a.account.id === b.account.id &&
      Math.abs((a.debit || 0) - (b.debit || 0)) < 0.01 &&
      Math.abs((a.credit || 0) - (b.credit || 0)) < 0.01
    );
  }
}
```

### 4.3 Scoring Engine

**File: `/src/engine/ScoringEngine.ts`**

```typescript
export class ScoringEngine {
  private static readonly MAX_ATTEMPTS = 3;
  private static readonly HINT_PENALTY = 0.25;

  /**
   * Calculate stars earned for a transaction
   */
  public calculateStars(
    attempts: number,
    hintsUsed: number,
    timeExpired: boolean,
    isCorrect: boolean
  ): number {
    if (!isCorrect) return 0;

    let stars = 0;

    // Base stars by attempt
    if (attempts === 1) {
      stars = 1.0;
    } else if (attempts === 2) {
      stars = 0.5;
    } else {
      stars = 0; // 3rd attempt = no stars
    }

    // Penalty for hints
    stars -= hintsUsed * ScoringEngine.HINT_PENALTY;

    // Ensure non-negative
    stars = Math.max(0, stars);

    return stars;
  }

  /**
   * Calculate total stars for entire simulation
   */
  public calculateTotalStars(transactionProgress: Record<string, TransactionProgress>): number {
    return Object.values(transactionProgress).reduce(
      (total, progress) => total + progress.starsEarned,
      0
    );
  }

  /**
   * Determine performance level
   */
  public getPerformanceLevel(totalStars: number): {
    level: 'excellent' | 'good' | 'pass' | 'needs_improvement';
    message: string;
  } {
    if (totalStars >= 5.5) {
      return {
        level: 'excellent',
        message: 'Uitstekend werk! Je beheerst journaliseren prima.',
      };
    } else if (totalStars >= 4) {
      return {
        level: 'good',
        message: 'Goed gedaan! Je bent goed op weg.',
      };
    } else if (totalStars >= 3) {
      return {
        level: 'pass',
        message: 'Je hebt de basis onder de knie, blijf oefenen!',
      };
    } else {
      return {
        level: 'needs_improvement',
        message: 'Blijf oefenen, je komt er wel!',
      };
    }
  }

  /**
   * Check if speed bonus should be awarded (display only, doesn't affect score)
   */
  public hasSpeedBonus(timeRemaining: number, timeLimit: number): boolean {
    if (timeLimit === 0) return false; // No time limit
    const timeUsed = timeLimit - timeRemaining;
    const percentageUsed = timeUsed / timeLimit;
    return percentageUsed < 0.5; // Used less than 50% of time
  }
}
```

### 4.4 Timer Manager

**File: `/src/engine/TimerManager.ts`**

```typescript
export class TimerManager {
  private timers: Map<string, TimerState> = new Map();
  private intervals: Map<string, NodeJS.Timeout> = new Map();

  /**
   * Start a timer for a transaction
   */
  public startTimer(
    transactionId: string,
    timeLimit: number,
    onTick: (state: TimerState) => void,
    onExpire: () => void
  ): void {
    const state: TimerState = {
      transactionId,
      timeLimit,
      timeRemaining: timeLimit,
      isRunning: true,
      isPaused: false,
      status: 'normal',
      startedAt: new Date(),
    };

    this.timers.set(transactionId, state);

    // Update every second
    const interval = setInterval(() => {
      const currentState = this.timers.get(transactionId);
      if (!currentState || !currentState.isRunning) {
        this.stopTimer(transactionId);
        return;
      }

      currentState.timeRemaining -= 1;

      // Update status based on remaining time
      if (currentState.timeRemaining <= 0) {
        currentState.status = 'expired';
        currentState.isRunning = false;
        this.stopTimer(transactionId);
        onExpire();
      } else if (currentState.timeRemaining <= 10) {
        currentState.status = 'critical';
      } else if (currentState.timeRemaining <= 30) {
        currentState.status = 'warning';
      }

      onTick(currentState);
    }, 1000);

    this.intervals.set(transactionId, interval);
    onTick(state);
  }

  /**
   * Stop a timer
   */
  public stopTimer(transactionId: string): void {
    const interval = this.intervals.get(transactionId);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(transactionId);
    }

    const state = this.timers.get(transactionId);
    if (state) {
      state.isRunning = false;
    }
  }

  /**
   * Get current timer state
   */
  public getTimerState(transactionId: string): TimerState | null {
    return this.timers.get(transactionId) || null;
  }

  /**
   * Pause timer (future feature)
   */
  public pauseTimer(transactionId: string): void {
    const state = this.timers.get(transactionId);
    if (state) {
      state.isPaused = true;
      state.pausedAt = new Date();
      this.stopTimer(transactionId);
    }
  }

  /**
   * Resume timer (future feature)
   */
  public resumeTimer(
    transactionId: string,
    onTick: (state: TimerState) => void,
    onExpire: () => void
  ): void {
    const state = this.timers.get(transactionId);
    if (state && state.isPaused) {
      state.isPaused = false;
      state.pausedAt = undefined;
      this.startTimer(transactionId, state.timeRemaining, onTick, onExpire);
    }
  }

  /**
   * Clean up all timers
   */
  public cleanup(): void {
    for (const transactionId of this.intervals.keys()) {
      this.stopTimer(transactionId);
    }
    this.timers.clear();
  }
}
```

### 4.5 Shared Journal Formulas & Documents (v1.2)

The practice set uses the same formula language and the same document builders as the werkdag. Two private pieces of `SimulationGenerator` move into pure modules so that both can use them. The behaviour stays exactly the same; the existing generator tests must pass unchanged.

| New module | Takes over | Used by |
|------------|------------|---------|
| `src/engine/journalFormulas.ts` | `evaluateFormula`, `generateCorrectAnswer` | `SimulationGenerator`, `resolvePracticeItem` |
| `src/utils/attachments.ts` | the switch that picks `generate…()` per template | `SimulationGenerator`, `resolvePracticeItem` |

```typescript
// src/engine/journalFormulas.ts
export interface FormulaValues {
  amount: number; partial?: number; excl?: number; btw?: number; incl?: number; rest?: number;
}
export function evaluateFormula(formula: FormulaString, values: FormulaValues): number;
export function resolveJournal(templates: JournalEntryTemplate[], values: FormulaValues): JournalEntry[];
```

Every `generate…()` in `receiptGenerator.ts` builds its receipt or invoice number with `Math.random()`, including the three the practice uses (`generateSupplierInvoice`, `renderReceipt` for the cash sale, `generateCateringInvoice`). That breaks the rule "never `Math.random()`" and makes a practice attachment differ on every render. While extracting, pass the number in, and derive it from the seed (werkdag) or the item id (practice).

### 4.6 Ledger Engine (v1.2)

**File: `/src/engine/LedgerEngine.ts`**

Pure functions, no React, amounts in whole cents. It serves both the practice (expected marks, the balance after each item) and the day closing.

```typescript
import { toCents } from '@/utils/vat';
import { BALANCE_POSTS, postForAccount } from '@/data/balance-sheet';

const sideOf = (id: BalancePostId): BalanceSide => BALANCE_POSTS.find((p) => p.id === id)!.side;

/** Signed net mutation per post: + = debet, − = credit. Posts that net to zero are left out. */
export function postMutations(entries: JournalEntry[]): Partial<Record<BalancePostId, number>> {
  const net: Partial<Record<BalancePostId, number>> = {};
  for (const e of entries) {
    const post = postForAccount(e.account);
    net[post] = (net[post] ?? 0) + toCents(e.debit ?? 0) - toCents(e.credit ?? 0);
  }
  for (const id of Object.keys(net) as BalancePostId[]) {
    if (net[id] === 0) delete net[id];
  }
  return net;
}

/** The marks a student must set: the side of each post's net mutation. */
export function expectedMarks(entries: JournalEntry[]): BalanceMarks {
  const marks: BalanceMarks = {};
  for (const [id, cents] of Object.entries(postMutations(entries)) as [BalancePostId, number][]) {
    marks[id] = cents > 0 ? 'debet' : 'credit';
  }
  return marks;
}

/** New saldi after one journal entry. Activa grow with debet, passiva with credit. */
export function applyEntries(saldi: BalanceSaldi, entries: JournalEntry[]): BalanceSaldi {
  const next = { ...saldi };
  for (const [id, cents] of Object.entries(postMutations(entries)) as [BalancePostId, number][]) {
    next[id] += sideOf(id) === 'activa' ? cents : -cents;
  }
  return next;
}

export function totals(saldi: BalanceSaldi): { activa: number; passiva: number };

/** Revenue = credit − debet, costs = debet − credit, per account, over all given entries. */
export function incomeStatement(transactions: JournalEntry[][]): IncomeStatement;

/**
 * Every journal line that lands on `postId`. Label = time slot (werkdag) or item number (practice),
 * then the pool label or item label; on 'resultaat' the account name instead (PRD §5.6.2).
 * The pool label comes from TRANSACTION_POOLS via templateId → poolId.
 */
export function ledgerCard(
  postId: BalancePostId,
  opening: BalanceSaldi,
  transactions: { label: string; entries: JournalEntry[] }[]
): LedgerCard;

/** Uses each transaction's correctAnswer, never the student's input (PRD §5.6.1). */
export function dayClosing(opening: BalanceSaldi, transactions: GeneratedTransaction[]): DayClosing;
```

**Invariants (each one has a unit test):**

1. For a balanced entry, `totals(applyEntries(s, e))` keeps `activa === passiva`.
2. After a day that starts with `resultaat = 0`, `closing.resultaat === incomeStatement.resultCents`.
3. Each expected mark set has at least one `debet` and one `credit`.
4. `applyEntries` never throws on a negative saldo. Keeping saldi positive is a data rule (§8.4), not a runtime check.

### 4.7 Practice Engine (v1.2)

**File: `/src/engine/PracticeEngine.ts`**

```typescript
/** niks → debet → credit → niks */
export function nextMark(current: Mark | undefined): Mark | undefined;

/** Returns a new object; never mutates `marks`. */
export function toggleMark(marks: BalanceMarks, id: BalancePostId): BalanceMarks;

/** At least one debet and one credit (PRD US-22). */
export function canCheck(marks: BalanceMarks): boolean;

/** The fixed sentence per post and mark from PRD §5.5.5, e.g. ('bank', 'credit') → 'Bezit neemt af.' */
export function explainMark(id: BalancePostId, mark: Mark): string;

export interface MarkCheck {
  isCorrect: boolean;
  wrong: BalancePostId[];   // marked with another side than expected, or marked where "niks" was expected
  missingCount: number;     // expected posts left on "niks"; ids stay hidden until the solution
}
export function checkMarks(student: BalanceMarks, expected: BalanceMarks): MarkCheck;

export type PracticeFeedbackStage = 'correct' | 'hint1' | 'per_post' | 'solution';
/** correct → 'correct'; otherwise attempt 1 → 'hint1', 2 → 'per_post', ≥ 3 → 'solution'. */
export function feedbackStage(check: MarkCheck, attempt: number): PracticeFeedbackStage;

/** VAT via calculateVat, journal via resolveJournal, marks via expectedMarks, HTML via attachments.ts. */
export function resolvePracticeItem(template: PracticeItemTemplate, date: Date): PracticeItem;

/** Opening balance plus the journal of every item that is solved or shows its solution, in set order. */
export function practiceBalance(items: PracticeItem[], progress: PracticeProgress): BalanceSaldi;
```

---

## 5. State Management

### 5.1 Zustand Store Structure

**File: `/src/store/useSimulationStore.ts`**

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SimulationStore {
  // Current simulation
  simulation: Simulation | null;
  userProgress: UserProgress | null;

  // UI state
  currentScreen: 'welcome' | 'simulation' | 'end';
  activeModal: ModalData | null;

  // Actions
  initializeSimulation: (userId: string, seed?: string, config?: Partial<SimulationConfig>) => void;
  loadSimulation: (simulation: Simulation, progress: UserProgress) => void;

  // Transaction actions
  startTransaction: (transactionId: string) => void;
  submitAnswer: (transactionId: string, entry: JournalEntry[]) => ValidationResult;
  useHint: (transactionId: string, level: number) => void;
  completeTransaction: (transactionId: string, isCorrect: boolean) => void;

  // Navigation
  goToScreen: (screen: 'welcome' | 'simulation' | 'end') => void;
  showModal: (modal: ModalData) => void;
  closeModal: () => void;

  // Persistence
  saveProgress: () => void;
  resetSimulation: () => void;
}

export const useSimulationStore = create<SimulationStore>()(
  persist(
    (set, get) => ({
      simulation: null,
      userProgress: null,
      currentScreen: 'welcome',
      activeModal: null,

      initializeSimulation: (userId, seed, config) => {
        const finalSeed = seed || `${userId}-${Date.now()}`;
        const defaultConfig: SimulationConfig = {
          relaxedMode: false,
          relaxedMultiplier: 1.75,
          transactionTimeLimits: {
            1: 180,
            2: 180,
            3: 120,
            4: 120,
            5: 60,
            6: 0,
          },
          timerWarningThreshold: 30,
          timerCriticalThreshold: 10,
          ...config,
        };

        const generator = new SimulationGenerator(finalSeed);
        const simulation = generator.generateSimulation(
          userId,
          TRANSACTION_POOLS,
          defaultConfig
        );

        const userProgress: UserProgress = {
          simulationId: simulation.id,
          userId,
          seed: finalSeed,
          currentTransactionIndex: 0,
          status: 'not_started',
          stars: 0,
          totalScore: 0,
          transactionProgress: {},
          totalTimeSpent: 0,
          lastSavedAt: new Date(),
        };

        // Initialize progress for each transaction
        simulation.transactions.forEach(t => {
          userProgress.transactionProgress[t.id] = {
            transactionId: t.id,
            status: t.transactionNumber === 1 ? 'active' : 'locked',
            attempts: 0,
            hintsUsed: 0,
            hintsViewed: [],
            timeRemaining: t.timeLimit,
            timeExpired: false,
            currentEntry: [],
            isCorrect: null,
            starsEarned: 0,
          };
        });

        set({ simulation, userProgress, currentScreen: 'welcome' });
      },

      loadSimulation: (simulation, progress) => {
        set({ simulation, userProgress: progress });
      },

      startTransaction: (transactionId) => {
        const { userProgress } = get();
        if (!userProgress) return;

        const progress = userProgress.transactionProgress[transactionId];
        if (progress) {
          progress.status = 'active';
          if (!userProgress.startedAt) {
            userProgress.startedAt = new Date();
          }
          userProgress.status = 'in_progress';
          set({ userProgress: { ...userProgress } });
        }
      },

      submitAnswer: (transactionId, entry) => {
        const { simulation, userProgress } = get();
        if (!simulation || !userProgress) {
          return { isValid: false, errors: [], balanceCheck: { isBalanced: false, debitTotal: 0, creditTotal: 0 }, entryMatches: [] };
        }

        const transaction = simulation.transactions.find(t => t.id === transactionId);
        const progress = userProgress.transactionProgress[transactionId];

        if (!transaction || !progress) {
          return { isValid: false, errors: [], balanceCheck: { isBalanced: false, debitTotal: 0, creditTotal: 0 }, entryMatches: [] };
        }

        // Validate
        const validator = new ValidationEngine();
        const result = validator.validate(entry, transaction.correctAnswer);

        // Update progress
        progress.attempts += 1;
        progress.currentEntry = entry;
        progress.isCorrect = result.isValid;

        if (result.isValid) {
          progress.status = 'completed';
          progress.completedAt = new Date();

          // Calculate stars
          const scorer = new ScoringEngine();
          progress.starsEarned = scorer.calculateStars(
            progress.attempts,
            progress.hintsUsed,
            progress.timeExpired,
            true
          );

          userProgress.totalScore += progress.starsEarned;
          userProgress.stars = Math.round(userProgress.totalScore * 2) / 2; // Round to nearest 0.5

          // Unlock next transaction
          const nextIndex = transaction.transactionNumber;
          if (nextIndex < simulation.transactions.length) {
            const nextTransaction = simulation.transactions[nextIndex];
            userProgress.transactionProgress[nextTransaction.id].status = 'active';
            userProgress.currentTransactionIndex = nextIndex;
          } else {
            // Simulation complete
            userProgress.status = 'completed';
            userProgress.completedAt = new Date();
          }
        }

        set({ userProgress: { ...userProgress } });
        get().saveProgress();

        return result;
      },

      useHint: (transactionId, level) => {
        const { userProgress } = get();
        if (!userProgress) return;

        const progress = userProgress.transactionProgress[transactionId];
        if (progress && !progress.hintsViewed.includes(level)) {
          progress.hintsViewed.push(level);
          progress.hintsUsed = progress.hintsViewed.length;
          set({ userProgress: { ...userProgress } });
          get().saveProgress();
        }
      },

      completeTransaction: (transactionId, isCorrect) => {
        const { userProgress } = get();
        if (!userProgress) return;

        const progress = userProgress.transactionProgress[transactionId];
        if (progress) {
          progress.status = 'completed';
          progress.isCorrect = isCorrect;
          progress.completedAt = new Date();
          set({ userProgress: { ...userProgress } });
          get().saveProgress();
        }
      },

      goToScreen: (screen) => {
        set({ currentScreen: screen });
      },

      showModal: (modal) => {
        set({ activeModal: modal });
      },

      closeModal: () => {
        set({ activeModal: null });
      },

      saveProgress: () => {
        const { userProgress } = get();
        if (userProgress) {
          userProgress.lastSavedAt = new Date();
          // Persist is handled by zustand middleware
        }
      },

      resetSimulation: () => {
        set({
          simulation: null,
          userProgress: null,
          currentScreen: 'welcome',
          activeModal: null,
        });
      },
    }),
    {
      name: 'freshbites-simulation',
      partialize: (state) => ({
        simulation: state.simulation,
        userProgress: state.userProgress,
      }),
    }
  )
);
```

### 5.2 Store Additions for Practice & Day Closing (v1.2)

```typescript
interface SimulationStore {
  // …existing state and actions…

  practiceProgress: PracticeProgress | null;  // persisted
  practiceMarks: BalanceMarks;                // ephemeral: marks on the current item
  practiceFeedback: { stage: PracticeFeedbackStage; check: MarkCheck } | null; // ephemeral

  startPractice: () => void;        // creates progress if null; goes to 'practice_intro' or 'practice'
  skipPracticeIntro: () => void;    // introSeen = true; goes to 'practice'
  togglePracticeMark: (id: BalancePostId) => void; // ignored once stage is 'correct' or 'solution'
  checkPracticeItem: () => void;    // attempts + 1; sets feedback; status 'solved' or 'solution_shown'
  showPracticeHint: () => void;     // hintsShown = min(2, hintsShown + 1)
  nextPracticeItem: () => void;     // clears marks and feedback; currentIndex + 1; after the last → 'practice_done'
  resetPractice: () => void;        // fresh progress; introSeen stays true
  finishWorkday: () => void;        // goes to 'closing'; replaces goToScreen('end') in FeedbackModal
}
```

- **Immutable updates**, as in §5.1 and CLAUDE.md: spread every level of `practiceProgress.items[id]`.
- **Resolved practice items are not stored.** A module-level memo `getPracticeItems()` resolves `PRACTICE_ITEMS` once per page load.
- **Derived data lives in hooks:** `usePracticeBalance()` (from `practiceBalance`) and `useDayClosing()` (from `dayClosing(OPENING_BALANCE, simulation.transactions)`), both with `useMemo`. The day closing adds no persisted state, so it cannot drift from the transactions.
- **Marks are not persisted.** After a reload, the student is back at the same item with empty marks; attempts and hints are kept.
- **Resuming goes through the welcome screen.** The current screen stays ephemeral (§7.1). The welcome screen derives what to offer from persisted data: "Verder met oefenen · opgave n van 7" when `practiceProgress` exists without `completedAt`; "Verder met je werkdag" when `userProgress.status` is `in_progress`; "Bekijk je dagafsluiting" when it is `completed` (PRD US-25, US-30).
- **Fix before the day closing (existing bug).** `submitAnswer` only completes a transaction when the answer is valid, and the UI never calls `completeTransaction`. After the third wrong attempt the student stays on the same transaction ("Poging 4 van 3"), and after the last one `userProgress.status` never becomes `completed`. Fix: on the third wrong attempt, complete the transaction with 0 stars, keep the solution visible in the feedback, and unlock the next transaction or end the day (PRD TC-03, TC-31). Make `submitAnswer` immutable while you are in it; it now mutates `progress` in place, against CLAUDE.md.
- **Start link (Could, PRD US-28).** On mount, `App.tsx` reads `?start=`. `oefenen` calls `startPractice()`; the practice needs no name. `werkdag` opens the welcome screen with the name field focused. Remove the parameter with `history.replaceState`, so a reload does not restart.

---

## 6. Component Implementation

### 6.1 Component Hierarchy

```
src/
├── components/
│   ├── screens/
│   │   ├── WelcomeScreen.tsx
│   │   ├── SimulationScreen.tsx
│   │   └── EndScreen.tsx
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── ProgressBar.tsx
│   │   └── StarRating.tsx
│   ├── messages/
│   │   ├── MessageList.tsx
│   │   ├── Message.tsx
│   │   ├── MessageBubble.tsx
│   │   └── Avatar.tsx
│   ├── journal/
│   │   ├── JournalTable.tsx
│   │   ├── JournalRow.tsx
│   │   ├── AccountDropdown.tsx
│   │   ├── AmountInput.tsx
│   │   ├── BalanceIndicator.tsx
│   │   └── ActionBar.tsx
│   ├── modals/
│   │   ├── FeedbackModal.tsx
│   │   ├── AttachmentModal.tsx
│   │   └── HintModal.tsx
│   ├── timer/
│   │   └── Timer.tsx
│   └── common/
│       ├── Button.tsx
│       ├── Modal.tsx
│       └── Icon.tsx
```

### 6.2 Key Component Examples

**File: `/src/components/journal/JournalTable.tsx`**

```typescript
import React, { useState, useEffect } from 'react';
import { JournalRow } from './JournalRow';
import { BalanceIndicator } from './BalanceIndicator';
import { ActionBar } from './ActionBar';
import { useSimulationStore } from '@/store/useSimulationStore';

export const JournalTable: React.FC<{ transactionId: string }> = ({ transactionId }) => {
  const { simulation, userProgress, submitAnswer, showModal } = useSimulationStore();
  const [rows, setRows] = useState<JournalRowState[]>([
    { id: '1', accountId: null, debitValue: '', creditValue: '', hasError: false },
    { id: '2', accountId: null, debitValue: '', creditValue: '', hasError: false },
  ]);

  const transaction = simulation?.transactions.find(t => t.id === transactionId);
  const progress = userProgress?.transactionProgress[transactionId];

  // Calculate balance
  const debitTotal = rows.reduce((sum, r) => sum + (parseFloat(r.debitValue) || 0), 0);
  const creditTotal = rows.reduce((sum, r) => sum + (parseFloat(r.creditValue) || 0), 0);
  const isBalanced = Math.abs(debitTotal - creditTotal) < 0.01 && debitTotal > 0;

  const canSubmit = isBalanced && rows.some(r => r.accountId !== null);

  const handleAddRow = () => {
    if (rows.length < 4) {
      setRows([...rows, {
        id: Date.now().toString(),
        accountId: null,
        debitValue: '',
        creditValue: '',
        hasError: false,
      }]);
    }
  };

  const handleRemoveRow = (id: string) => {
    if (rows.length > 2) {
      setRows(rows.filter(r => r.id !== id));
    }
  };

  const handleRowChange = (id: string, field: keyof JournalRowState, value: any) => {
    setRows(rows.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleSubmit = () => {
    if (!canSubmit || !transaction) return;

    // Convert rows to JournalEntry format
    const entries: JournalEntry[] = rows
      .filter(r => r.accountId)
      .map(r => ({
        account: ACCOUNTS.find(a => a.id === r.accountId)!,
        debit: parseFloat(r.debitValue) || null,
        credit: parseFloat(r.creditValue) || null,
      }));

    const result = submitAnswer(transactionId, entries);

    // Show feedback modal
    showModal({
      type: 'feedback',
      content: {
        isCorrect: result.isValid,
        message: result.isValid
          ? transaction.feedbackCorrect.message
          : transaction.feedbackIncorrect.message,
        characterQuote: result.isValid
          ? transaction.feedbackCorrect.characterQuote
          : undefined,
        starsEarned: progress?.starsEarned || 0,
        currentAttempt: (progress?.attempts || 0) + 1,
        maxAttempts: 3,
        showSolution: !result.isValid && (progress?.attempts || 0) >= 2,
        solution: !result.isValid && (progress?.attempts || 0) >= 2
          ? transaction.correctAnswer
          : undefined,
      },
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold mb-4">Jouw Journaalpost</h3>

      <div className="space-y-2">
        <div className="grid grid-cols-12 gap-2 text-sm font-medium text-gray-600 px-2">
          <div className="col-span-6">Rekening</div>
          <div className="col-span-3 text-right">Debet</div>
          <div className="col-span-3 text-right">Credit</div>
        </div>

        {rows.map(row => (
          <JournalRow
            key={row.id}
            row={row}
            onChange={(field, value) => handleRowChange(row.id, field, value)}
            onRemove={() => handleRemoveRow(row.id)}
            canRemove={rows.length > 2}
          />
        ))}
      </div>

      {rows.length < 4 && (
        <button
          onClick={handleAddRow}
          className="mt-3 text-sm text-primary hover:text-primary-dark font-medium"
        >
          + Regel toevoegen
        </button>
      )}

      <div className="mt-4 pt-4 border-t">
        <BalanceIndicator
          debitTotal={debitTotal}
          creditTotal={creditTotal}
          isBalanced={isBalanced}
        />
      </div>

      <ActionBar
        transactionId={transactionId}
        canSubmit={canSubmit}
        onSubmit={handleSubmit}
        attempts={progress?.attempts || 0}
      />
    </div>
  );
};
```

**File: `/src/components/timer/Timer.tsx`**

```typescript
import React, { useEffect, useState } from 'react';
import { TimerManager } from '@/engine/TimerManager';
import { useSimulationStore } from '@/store/useSimulationStore';

const timerManager = new TimerManager();

export const Timer: React.FC<{ transactionId: string; timeLimit: number }> = ({
  transactionId,
  timeLimit,
}) => {
  const [timerState, setTimerState] = useState<TimerState | null>(null);
  const { submitAnswer, userProgress } = useSimulationStore();

  useEffect(() => {
    if (timeLimit === 0) return; // No timer

    const progress = userProgress?.transactionProgress[transactionId];
    if (!progress || progress.status !== 'active') return;

    timerManager.startTimer(
      transactionId,
      progress.timeRemaining || timeLimit,
      (state) => setTimerState(state),
      () => {
        // Time expired - auto submit current entry
        if (progress.currentEntry.length > 0) {
          submitAnswer(transactionId, progress.currentEntry);
        }
        progress.timeExpired = true;
      }
    );

    return () => {
      timerManager.stopTimer(transactionId);
    };
  }, [transactionId, timeLimit]);

  if (!timerState || timeLimit === 0) return null;

  const minutes = Math.floor(timerState.timeRemaining / 60);
  const seconds = timerState.timeRemaining % 60;
  const display = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  const statusColors = {
    normal: 'text-gray-600',
    warning: 'text-orange-500 animate-pulse',
    critical: 'text-red-600 animate-pulse-fast',
    expired: 'text-red-600',
  };

  return (
    <div className={`flex items-center gap-2 ${statusColors[timerState.status]}`}>
      <span className="text-xl">⏱️</span>
      <span className="font-mono font-semibold text-lg">{display}</span>
    </div>
  );
};
```

### 6.3 Components for Practice & Day Closing (v1.2)

```
src/components/
├── screens/
│   ├── PracticeIntroScreen.tsx   # three cards (PRD §5.5.2), "Overslaan"
│   ├── PracticeScreen.tsx        # message + BalanceBoard + PracticeActionBar + PracticeFeedback
│   ├── PracticeDoneScreen.tsx    # summary, balance begin/end, "Start werkdag", "Opnieuw oefenen"
│   └── DayClosingScreen.tsx      # IncomeStatementTable + BalanceBoard (begin/end) + link line + footnote
├── balance/
│   ├── BalanceBoard.tsx          # props: saldi, previous?, marks?, onToggle?, check?, mutated?, onOpenPost?
│   ├── BalancePostRow.tsx        # practice: tri-state button; closing: static row or button that opens the ledger card
│   ├── BalanceTotals.tsx         # totals + "Activa = passiva ✓"
│   ├── IncomeStatementTable.tsx
│   ├── LedgerCardModal.tsx       # Should (PRD US-27)
│   └── RulesCard.tsx             # the rules table; intro card 3 and the "Regels" modal
├── practice/
│   ├── PracticeActionBar.tsx     # counter "1 debet · 1 credit", Hint, Controleer (disabled until canCheck)
│   └── PracticeFeedback.tsx      # per-post sentence (explainMark), keyPoint, old → new, read-only journal entry, "Volgende"
└── messages/
    └── MessageBubble.tsx         # new: presentational bubble (sender, text, attachment button)
```

**Notes for the builder**

- **`Message` is typed on `GeneratedTransaction`.** Extract a presentational `MessageBubble`, and let `Message` and `PracticeScreen` both use it. Reuse `AttachmentModal` and `Modal` as they are.
- **Layout.** `BalanceBoard` sits on `.bamboo-frame-thin`, like the journal. Activa and passiva are stacked below 640 px and side by side from `sm:` (`sm:grid-cols-2`). Money uses `tabular-nums` and `formatCurrency`. On 360 and 390 px nothing scrolls sideways, including begin and end columns in the day closing.
- **Marks.** A row shows its mark as a word ("DEBET", "CREDIT") plus a palette colour; colour is never the only signal. Tap targets are at least 44 px high.
- **After a correct check** (or the solution), `BalanceBoard` gets `previous` and shows old → new with the difference per changed post. A short highlight animation is fine; respect `prefers-reduced-motion`.
- **Welcome screen.** The name form keeps "Start werkdag" as its submit. "Oefenen" is a separate button outside the form, because the practice needs no name. While `practiceProgress?.completedAt` is empty, "Oefenen" is the primary button. Resume buttons (§5.2) come above both. Starting a new werkdag with a saved one present replaces it; no browser `confirm()`.
- **FeedbackModal** calls `finishWorkday()` instead of `goToScreen('end')`. `DayClosingScreen` ends with "Naar je resultaten" → `'end'`.
- **Day closing in blocks.** Build `DayClosingScreen` from separate blocks (income statement, balance, link line, footnote, ledger cards), each rendering from `DayClosing` alone. v1.2 has no prediction step; a later one can go in front of the blocks without changing them (PRD §14, Q10).
- **The design language stays** as described in CLAUDE.md: palette, Rubik for figures, Leckerli One only for big titles.

---

## 7. Persistence Strategy

### 7.1 LocalStorage Schema

```typescript
// Key: 'freshbites-simulation'
interface PersistedState {
  state: {
    simulation: Simulation | null;
    userProgress: UserProgress | null;
    practiceProgress: PracticeProgress | null; // v1.2
  };
  version: number; // 1 since v1.2 (before: the zustand default, 0)
}
```

From v1.2 the persist config gets `version: 1` and a `migrate` that adds `practiceProgress: null` to state from version 0. A saved werkdag survives the update and can be resumed from the welcome screen (§5.2).

### 7.2 Auto-save Strategy

- Save on every significant action:
  - Answer submission
  - Hint usage
  - Transaction completion
- Debounce saves for rapid actions (e.g., typing)
- Include timestamp for last save

### 7.3 Recovery & Validation

```typescript
// On app load
function validateAndRecoverState(persisted: PersistedState): boolean {
  try {
    // Check version compatibility
    if (persisted.version !== CURRENT_VERSION) {
      return migrateState(persisted);
    }

    // Validate structure
    if (!persisted.state.simulation || !persisted.state.userProgress) {
      return false;
    }

    // Validate seed matches
    if (persisted.state.simulation.seed !== persisted.state.userProgress.seed) {
      console.error('Seed mismatch in persisted state');
      return false;
    }

    return true;
  } catch (error) {
    console.error('State validation failed:', error);
    return false;
  }
}
```

---

## 8. Testing Strategy

### 8.1 Unit Tests

**Critical Units to Test:**

1. **SimulationGenerator**
   - ✓ Generates consistent transactions with same seed
   - ✓ Respects amount ranges (min/max/step)
   - ✓ Calculates partial payments correctly
   - ✓ Fills templates correctly

2. **ValidationEngine**
   - ✓ Detects imbalanced entries
   - ✓ Matches correct entries
   - ✓ Identifies missing/extra entries
   - ✓ Handles floating point precision

3. **ScoringEngine**
   - ✓ Calculates stars correctly for each attempt
   - ✓ Applies hint penalties
   - ✓ Returns correct performance levels

**Example Test:**

```typescript
import { describe, it, expect } from 'vitest';
import { SimulationGenerator } from '@/engine/SimulationGenerator';

describe('SimulationGenerator', () => {
  it('should generate identical simulations with same seed', () => {
    const seed = 'test-seed-123';
    const gen1 = new SimulationGenerator(seed);
    const gen2 = new SimulationGenerator(seed);

    const sim1 = gen1.generateSimulation('user1', TRANSACTION_POOLS, DEFAULT_CONFIG);
    const sim2 = gen2.generateSimulation('user1', TRANSACTION_POOLS, DEFAULT_CONFIG);

    expect(sim1.transactions[0].generatedAmounts).toEqual(sim2.transactions[0].generatedAmounts);
    expect(sim1.transactions[0].message).toEqual(sim2.transactions[0].message);
  });

  it('should respect amount ranges', () => {
    const gen = new SimulationGenerator('test');
    const range = { min: 100, max: 500, step: 50 };

    // Generate 100 amounts
    for (let i = 0; i < 100; i++) {
      const amount = gen['generateAmount'](range);
      expect(amount).toBeGreaterThanOrEqual(range.min);
      expect(amount).toBeLessThanOrEqual(range.max);
      expect(amount % range.step).toBe(0);
    }
  });
});
```

### 8.2 Integration Tests

**Component Integration:**

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { JournalTable } from '@/components/journal/JournalTable';

describe('JournalTable', () => {
  it('should allow user to add and fill journal entries', () => {
    render(<JournalTable transactionId="test-1" />);

    // Select account
    const accountDropdown = screen.getAllByRole('combobox')[0];
    fireEvent.change(accountDropdown, { target: { value: 'voorraad' } });

    // Enter debit amount
    const debitInput = screen.getAllByLabelText('Debet')[0];
    fireEvent.change(debitInput, { target: { value: '400' } });

    // Enter credit amount in second row
    const creditInput = screen.getAllByLabelText('Credit')[1];
    fireEvent.change(creditInput, { target: { value: '400' } });

    // Check balance indicator
    expect(screen.getByText(/In balans/i)).toBeInTheDocument();

    // Submit button should be enabled
    const submitButton = screen.getByRole('button', { name: /Boeken/i });
    expect(submitButton).not.toBeDisabled();
  });
});
```

### 8.3 E2E Tests

**Critical User Flows:**

```typescript
import { test, expect } from '@playwright/test';

test('complete simulation flow', async ({ page }) => {
  await page.goto('/');

  // Welcome screen
  await expect(page.locator('h1')).toContainText('FreshBites');
  await page.click('button:has-text("Start dag")');

  // First transaction
  await expect(page.locator('[data-testid="message"]')).toContainText('Chef Mo');

  // Fill journal entry
  await page.selectOption('[data-testid="account-0"]', 'voorraad');
  await page.fill('[data-testid="debit-0"]', '400');
  await page.selectOption('[data-testid="account-1"]', 'kas');
  await page.fill('[data-testid="credit-1"]', '400');

  // Submit
  await page.click('button:has-text("Boeken")');

  // Check feedback
  await expect(page.locator('[data-testid="feedback-modal"]')).toContainText('Goed geboekt!');
  await page.click('button:has-text("Volgende")');

  // Continue through remaining transactions...
  // (Repeat for each transaction)

  // End screen
  await expect(page.locator('h1')).toContainText('Dag voltooid');
  await expect(page.locator('[data-testid="star-rating"]')).toBeVisible();
});

test('timer expiration auto-submits', async ({ page }) => {
  await page.goto('/');
  await page.click('button:has-text("Start dag")');

  // Wait for timer to expire (use short time limit in test config)
  await page.waitForSelector('[data-testid="feedback-modal"]', { timeout: 10000 });

  // Should show feedback even without manual submission
  await expect(page.locator('[data-testid="feedback-modal"]')).toBeVisible();
});
```

### 8.4 Tests for Practice & Day Closing (v1.2)

**Unit (Vitest)**

| File | What it proves |
|------|----------------|
| `src/engine/__tests__/LedgerEngine.test.ts` | Revenue and cost accounts land on `resultaat`; net-zero posts are left out; `applyEntries` keeps activa = passiva for the correct answer of every werkdag template; `closing.resultaat` equals `incomeStatement.resultCents`; a loss gives a negative result |
| `src/engine/__tests__/PracticeEngine.test.ts` | The `nextMark` cycle; `canCheck`; `checkMarks` for a correct answer, a wrong side, an extra post and a missing post; `feedbackStage` per attempt |
| `src/data/__tests__/balance-sheet.test.ts` | Every account maps to an existing post; the opening balance totals € 25.000,00 on both sides; **no post except `resultaat` drops below zero on any day** (see below) |
| `src/data/__tests__/practice-set.test.ts` | Per item: the journal is balanced; every € amount in the message equals `amount`, `excl`, `btw` or `incl` of the attachment; the expected marks match the table in PRD §6.3; two hints and a key point; the document builder does not throw. Over the whole set: the balance after O7 matches PRD §6.3 (€ 27.587,50 on both sides) |
| `src/engine/__tests__/SimulationGenerator.test.ts` | Unchanged and still green after the extraction of §4.5 |
| `src/components/journal/__tests__/AccountDropdown.test.tsx` | Eigen vermogen is not in the list |

**"No negative saldo" without hard-coded numbers.** Derive the worst case per post from `TRANSACTION_POOLS`: per pool, take the largest outflow any template can cause on that post (using `amountRange.max`, `partialPaymentRange` at its extremes and the VAT rules), and add up the pools. Assert that the opening saldo covers it. If someone widens a range later, this test fails before a student sees a negative Kas.

**E2E (Playwright)**

Branch from `origin/main`: the `mobiel` project for 360 and 390 px (PR #4) is there, not on `fix/tijdslot-en-label`.

- **Practice, happy path:** Oefenen → skip the intro → O1: tap Bank once (debet) and Kas twice (credit) → Controleer → feedback shows Bank 4.100,00 → 4.600,00 → Volgende.
- **Practice, three wrong attempts:** the solution appears, and "Volgende" works.
- **Resume practice:** reload in the middle of item 3 → the welcome screen shows "Verder met oefenen · opgave 3 van 7" → that button opens item 3.
- **Resume werkdag:** reload during transaction 3 → "Verder met je werkdag" → transaction 3, same seed and amounts.
- **Werkdag, third wrong attempt on the last transaction:** the solution appears, 0 stars, then the day closing (PRD TC-31).
- **Day closing:** finish a werkdag with a fixed seed → the day closing shows the result in both places, and activa = passiva → "Naar je resultaten" opens the end screen.
- **Mobile project** (360 and 390 px, see the plan of 11 December 2026): `BalanceBoard` and the day closing have no horizontal scroll; rows are at least 44 px high.
- **Keyboard:** Tab reaches every post; Enter and Space cycle the mark; the live region announces the new mark.

---

## 9. Performance Optimization

### 9.1 Bundle Size Optimization

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom'],
          'state': ['zustand'],
          'utils': ['date-fns', 'seedrandom'],
        },
      },
    },
  },
});
```

### 9.2 Code Splitting

```typescript
// Lazy load screens
const WelcomeScreen = lazy(() => import('@/components/screens/WelcomeScreen'));
const SimulationScreen = lazy(() => import('@/components/screens/SimulationScreen'));
const EndScreen = lazy(() => import('@/components/screens/EndScreen'));
```

### 9.3 Rendering Optimization

- Use `React.memo` for expensive components (e.g., MessageList)
- Implement virtual scrolling if message list grows (future)
- Debounce input changes to reduce re-renders
- Use `useMemo` for expensive calculations (balance totals)

---

## 10. Deployment

### 10.1 Build Process

```bash
# Install dependencies
npm install

# Run tests
npm run test

# Type check
npm run type-check

# Build for production
npm run build

# Preview build locally
npm run preview
```

### 10.2 Environment Configuration

```typescript
// .env.production
VITE_APP_TITLE=FreshBites
VITE_APP_VERSION=1.0.0
VITE_ENABLE_ANALYTICS=false  # v2.0 feature
VITE_API_URL=                # v2.0 feature
```

### 10.3 Vercel Deployment

```json
// vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

### 10.4 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm run test

      - name: Type check
        run: npm run type-check

      - name: Build
        run: npm run build

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## 11. Accessibility Implementation

### 11.1 Keyboard Navigation

```typescript
// Journal table keyboard navigation
const JournalRow: React.FC = () => {
  const handleKeyDown = (e: React.KeyboardEvent, rowIndex: number, field: 'account' | 'debit' | 'credit') => {
    switch (e.key) {
      case 'Tab':
        // Default tab behavior
        break;
      case 'Enter':
        if (field === 'credit' && rowIndex === rows.length - 1) {
          // Submit on Enter in last credit field
          handleSubmit();
        }
        break;
      case 'ArrowDown':
        // Move to same field in next row
        e.preventDefault();
        focusField(rowIndex + 1, field);
        break;
      case 'ArrowUp':
        // Move to same field in previous row
        e.preventDefault();
        focusField(rowIndex - 1, field);
        break;
    }
  };

  return (
    <input
      onKeyDown={(e) => handleKeyDown(e, rowIndex, 'debit')}
      aria-label={`Debetbedrag regel ${rowIndex + 1}`}
      // ...
    />
  );
};
```

### 11.2 ARIA Labels

```typescript
// Screen reader friendly components
<button
  aria-label="Toon hint voor deze transactie"
  aria-describedby="hint-description"
  onClick={handleHintClick}
>
  💡 Hint
</button>

<div role="alert" aria-live="polite">
  {validationError && <p>{validationError}</p>}
</div>

<div
  role="timer"
  aria-label="Resterende tijd"
  aria-live="off" // Don't announce every second
>
  {timeRemaining}
</div>
```

### 11.3 Focus Management

```typescript
// Manage focus when modals open/close
const FeedbackModal: React.FC = ({ onClose }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Focus close button when modal opens
    closeButtonRef.current?.focus();

    // Trap focus within modal
    const trapFocus = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        // Implement focus trap
      }
    };

    document.addEventListener('keydown', trapFocus);
    return () => document.removeEventListener('keydown', trapFocus);
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <h2 id="modal-title">Feedback</h2>
      {/* ... */}
      <button ref={closeButtonRef} onClick={onClose}>
        Sluiten
      </button>
    </div>
  );
};
```

### 11.4 Tri-state Balance Posts (v1.2)

A post with three states (niks, debet, credit) is not a checkbox or a switch. `aria-pressed="mixed"` means "partly on" and would mislead a screen reader. So:

- **Each post is a `<button type="button">`.** Its accessible name holds the name, the amount and the mark: "Bank, € 4.120,00, credit". Enter and Space work natively.
- **One `aria-live="polite"` region** per board announces each change: "Bank: credit".
- **Tab order:** activa top to bottom, then passiva, then Hint and Controleer.
- **"Controleer" while disabled** gets `aria-describedby` pointing at the line "Elke transactie heeft een debet- én een creditkant."
- **After a check**, focus moves to the feedback heading. Posts marked wrong get "klopt niet" in their accessible name, not only a red border.
- **In the day closing**, a post that opens a ledger card is a button ("Bank, begin € 4.100,00, eind € 4.331,50, bekijk mutaties"). Otherwise the rows are plain table rows (`<table>` with `<th scope="row">`).

---

## 12. Error Handling & Logging

### 12.1 Error Boundaries

```typescript
// src/components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component<Props, State> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application error:', error, errorInfo);

    // Future: Send to error tracking service
    // trackError(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-screen">
          <h1>Er is iets misgegaan</h1>
          <p>Probeer de pagina te vernieuwen.</p>
          <button onClick={() => window.location.reload()}>
            Vernieuwen
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### 12.2 Validation Error Messages

```typescript
// User-friendly Dutch error messages
const ERROR_MESSAGES: Record<ValidationError['type'], string> = {
  NOT_BALANCED: 'Je journaalpost is niet in balans. Debet en credit moeten gelijk zijn.',
  INCORRECT_ENTRY: 'Een of meerdere regels zijn niet correct. Controleer de rekeningen en bedragen.',
  MISSING_ENTRY: 'Je mist een of meerdere regels in je journaalpost.',
  EXTRA_ENTRIES: 'Je hebt te veel regels. Verwijder de onnodige regels.',
  EMPTY_ENTRY: 'Vul minimaal één regel in met een rekening en bedrag.',
};
```

---

## 13. Future Enhancements (v2.0)

### 13.1 Backend Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Firebase   │────▶│   Firestore  │
│   (React)    │     │  Auth/Cloud  │     │   Database   │
└──────────────┘     │  Functions   │     └──────────────┘
                     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐
                     │  LTI Gateway │
                     │  (Canvas/BS) │
                     └──────────────┘
```

### 13.2 Database Schema (Firestore)

```typescript
// Collections
collections/
├── users/
│   └── {userId}/
│       ├── profile: { name, email, institution }
│       └── simulations/
│           └── {simulationId}/
│               ├── progress: UserProgress
│               └── attempts/
│                   └── {attemptId}: TransactionAttempt
├── institutions/
│   └── {institutionId}/
│       ├── settings: InstitutionSettings
│       └── classes/
│           └── {classId}/
│               ├── students: string[]
│               └── assignments/
│                   └── {assignmentId}: Assignment
└── analytics/
    └── {date}/
        └── metrics: AggregatedMetrics
```

### 13.3 LTI Integration

```typescript
// LTI 1.3 Deep Linking
interface LTILaunchRequest {
  iss: string;                    // Platform issuer
  aud: string;                    // Client ID
  sub: string;                    // User ID
  'https://purl.imsglobal.org/spec/lti/claim/context': {
    id: string;
    label: string;
    title: string;
  };
  'https://purl.imsglobal.org/spec/lti/claim/custom': {
    institution_id: string;
    class_id: string;
  };
}

// Grade passback
async function sendGradeToLMS(
  userId: string,
  simulationId: string,
  score: number
): Promise<void> {
  // Implementation depends on LMS
}
```

---

## 14. Development Workflow

### 14.1 Project Setup

```bash
# Clone repository
git clone https://github.com/your-org/freshbites.git
cd freshbites

# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:5173
```

### 14.2 Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run test             # Run unit tests
npm run test:watch       # Run tests in watch mode
npm run test:e2e         # Run E2E tests
npm run lint             # Lint code
npm run format           # Format code with Prettier
npm run type-check       # TypeScript type checking

# Build
npm run build            # Production build
npm run preview          # Preview production build

# Utilities
npm run generate:seed    # Generate new random seed
npm run validate:content # Validate transaction templates
```

### 14.3 Git Workflow

```bash
# Feature branch
git checkout -b feature/transaction-pool-c

# Commit with conventional commits
git commit -m "feat(transactions): add pool C variants"
git commit -m "fix(validation): handle floating point precision"
git commit -m "docs(tdd): update validation engine section"

# Push and create PR
git push origin feature/transaction-pool-c
```

---

## 15. Appendix

### 15.1 Default Configuration

```typescript
export const DEFAULT_CONFIG: SimulationConfig = {
  relaxedMode: false,
  relaxedMultiplier: 1.75,
  transactionTimeLimits: {
    1: 180,  // 3:00
    2: 180,  // 3:00
    3: 120,  // 2:00
    4: 120,  // 2:00
    5: 60,   // 1:00
    6: 0,    // No limit
  },
  timerWarningThreshold: 30,
  timerCriticalThreshold: 10,
};
```

### 15.2 Content Validation Rules

```typescript
// Validate transaction templates before deployment
function validateTransactionTemplate(template: TransactionTemplate): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // Check message template has placeholders
  if (template.messageTemplate.includes('{amount}')) {
    if (!template.amountRange) {
      issues.push({ severity: 'error', message: 'Missing amountRange for {amount} placeholder' });
    }
  }

  // Check correct answer template
  const hasDebit = template.correctAnswerTemplate.some(e => e.debitFormula);
  const hasCredit = template.correctAnswerTemplate.some(e => e.creditFormula);

  if (!hasDebit || !hasCredit) {
    issues.push({ severity: 'error', message: 'Correct answer must have both debit and credit entries' });
  }

  // Check hints
  if (template.hints.length !== 3) {
    issues.push({ severity: 'warning', message: 'Should have exactly 3 hint levels' });
  }

  return issues;
}
```

**Practice set and opening balance (v1.2).** Enforced by the tests of §8.4, not at runtime:

| Rule | Why |
|------|-----|
| Every € amount in a practice message appears on its attachment | PRD §5.5.1: text and attachment always agree in the practice |
| No `allowAmountMismatch` in the practice set | Same reason; the type does not even have the field |
| Expected marks contain at least one `debet` and one `credit` | Otherwise "Controleer" could never be enabled |
| Each item has exactly two hints and a non-empty key point | Level 3 is the solution itself |
| The opening balance covers the worst case of every post | PRD §5.7: no negative saldo except Resultaat vandaag |
| The balance after the whole practice set matches PRD §6.3 | The PRD table stays true when someone edits an item |

### 15.3 Browser Compatibility

| Browser | Minimum Version | Notes |
|---------|----------------|-------|
| Chrome | 90+ | Recommended |
| Firefox | 88+ | Full support |
| Safari | 14+ | Full support |
| Edge | 90+ | Full support |
| Mobile Safari | 14+ | Responsive design |
| Chrome Android | 90+ | Responsive design |

### 15.4 Performance Targets

| Metric | Target | Tool |
|--------|--------|------|
| First Contentful Paint | < 1.5s | Lighthouse |
| Time to Interactive | < 3s | Lighthouse |
| Largest Contentful Paint | < 2.5s | Lighthouse |
| Cumulative Layout Shift | < 0.1 | Lighthouse |
| Bundle Size (gzipped) | < 200KB | webpack-bundle-analyzer |

---

## 16. Glossary

| Term | Definition |
|------|------------|
| **Journaalpost** | A journal entry recording a financial transaction |
| **Debet** | Debit side of journal entry |
| **Credit** | Credit side of journal entry |
| **Rekening** | Account (e.g., Cash, Bank, Revenue) |
| **Voorraad** | Inventory |
| **Crediteuren** | Accounts payable (creditors) |
| **Debiteuren** | Accounts receivable (debtors) |
| **Activa** | Assets |
| **Passiva** | Liabilities |
| **Seed** | Deterministic random seed for reproducibility |
| **Pool** | Set of transaction templates for a time slot |
| **Template** | Reusable transaction pattern with placeholders |
| **Balanspost** | A line on FreshBites' balance sheet; one or more accounts land on it |
| **Beginbalans** | Opening balance: the saldi at the start of the practice and of the werkdag |
| **Eigen vermogen** | Owner's equity; a balance account, not in the werkdag dropdown |
| **Resultaat vandaag** | The balance post where all revenue and cost accounts land; not an account itself |
| **Hulprekening eigen vermogen** | A revenue or cost account: it changes equity through the result |
| **Resultatenrekening** | Income statement: revenue minus costs over a period |
| **Stand** | The mark on a balance post in the practice: niks, debet or credit |
| **Oefenfase** | Practice phase before the werkdag: point at the balance posts that change |
| **Dagafsluiting** | Day closing after the werkdag: income statement and closing balance |
| **Grootboekkaart** | Ledger card: opening saldo, today's mutations and closing saldo of one post |

---

**Document Version:** 1.1
**Last Updated:** 13 december 2026
**Next Review:** After MVP pilot feedback
