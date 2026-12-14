# Product Requirements Document (PRD)

## FreshBites: Een Dag als Boekhouder

**Versie:** 1.1  
**Datum:** 13 december 2026 (versie 1.0: 18 december 2024)  
**Status:** Draft  
**Auteur:** [In te vullen]

> **Nieuw in documentversie 1.1:** een oefenfase vóór de werkdag en een dagafsluiting erna, te bouwen als productrelease v1.2 (§12.4). Daarmee koppelt de student journaalposten aan de balans en de resultatenrekening. Zie §1.3, §2.1, §4.4, §5.5 tot en met §5.7, §6.3 en §15.1. Waar in die secties „voorstel” staat, heeft de docent het nog niet zelf besloten.

---

## 1. Executive Summary

### 1.1 Productvisie
Een narratieve leersimulatie waarin studenten bedrijfskunde de rol van boekhouder aannemen bij foodtruck "FreshBites". Via een vertrouwde chat-interface ontvangen zij berichten van collega's met financiële transacties die zij correct moeten journaliseren. Het verhaal ontvouwt zich gedurende één virtuele werkdag.

### 1.2 Kernprobleem
Studenten ervaren journaliseren als abstract en los van de praktijk. De huidige oefenvormen (invultabellen, losse opgaven) missen context en emotionele betrokkenheid, waardoor kennis niet beklijft.

### 1.3 Oplossing
Door transacties te verpakken in een doorlopend verhaal met herkenbare karakters en een WhatsApp-achtige interface, wordt journaliseren betekenisvol en memorabel. Studenten zien direct het effect van hun boekingen op het bedrijf.

Twee onderdelen maken dat effect zichtbaar. In de **oefenfase** wijst de student bij elke transactie aan welke posten op de balans veranderen, en aan welke kant. Pas daarna boekt de student in de werkdag zelf journaalposten. In de **dagafsluiting** ziet de student waar de boekingen van de dag terechtkomen: in de resultatenrekening en op de eindbalans.

### 1.4 Doelgroep
- Primair: HBO Bedrijfskunde studenten, jaar 1-2
- Secundair: MBO Financiële Administratie studenten

---

## 2. Doelstellingen & Success Metrics

### 2.1 Leeruitkomsten (alignment met curriculum)

De oefeningen leiden tot twee leeruitkomsten:

- **LU1.** De student begrijpt de relatie tussen journaalposten en de financiële overzichten.
- **LU2.** De student kan voor individuele transacties de bijbehorende journaalposten correct formuleren.

| Leeruitkomst | Deelvaardigheid | Bloom niveau | Waar geoefend | Hoe zichtbaar in de app |
|--------------|-----------------|--------------|---------------|--------------------------|
| LU1 | Aanwijzen welke balansposten een transactie verandert | Begrijpen | Oefenfase | De juiste posten aangewezen |
| LU1 | Per post de kant bepalen: debet of credit | Toepassen | Oefenfase | De juiste kant per post |
| LU1 | Uitleggen dat opbrengsten en kosten via het resultaat bij het eigen vermogen landen | Begrijpen | Oefenfase, dagafsluiting | „Resultaat vandaag” aangewezen; het resultaat van de dag teruggevonden op de balans |
| LU1 | De samenhang tussen de transacties van een dag zien | Analyseren | Dagafsluiting | Eindbalans in evenwicht, mutaties per post na te lopen |
| LU2 | Rekeningen identificeren bij een transactie | Begrijpen | Werkdag | Correcte rekeningselectie |
| LU2 | Debet/credit toewijzen | Toepassen | Werkdag | Correcte plaatsing bedragen |
| LU2 | Een complete journaalpost opstellen, ook met btw | Toepassen | Werkdag | Volledige correcte boeking |

De volgorde is bewust: eerst de balans („wat verandert er?”), dan de journaalpost („hoe schrijf je het op?”). Het kader is dubbel boekhouden. Je boekt elke transactie aan de debetkant én aan de creditkant, met gelijke bedragen. Opbrengsten en kosten zijn hulprekeningen van het eigen vermogen; bij de afsluiting van de periode gaat hun saldo naar het eigen vermogen (zie §15.2).

### 2.2 Product Success Metrics

| Metric | Target | Meetmethode |
|--------|--------|-------------|
| Completion rate | ≥ 85% | % gebruikers dat alle 5 transacties van de werkdag voltooit |
| First-try accuracy | ≥ 60% | % correct bij eerste poging |
| Gemiddelde sessieduur | 12-18 min | Tijdmeting start tot eind |
| Tijd-op rate | ≤ 15% | % transacties waar timer afloopt |
| Student satisfaction (NPS) | ≥ 40 | Post-simulatie enquête |
| Leerwinst | +20% | Pre/post kennistoets vergelijking |

### 2.3 Business Objectives

| Objective | Target |
|-----------|--------|
| Adoptie door docenten | 5 instellingen in jaar 1 |
| Integratie in bestaande LMS | Edstack, Canvas, Brightspace |
| Herbruikbaarheid | Template voor andere casussen |
| Anti-fraude | Elke student unieke opgaven (48+ combinaties × variabele bedragen) |

---

## 3. User Personas

### 3.1 Primaire Persona: Sophie (Student)

| Aspect | Beschrijving |
|--------|--------------|
| **Leeftijd** | 19 jaar |
| **Opleiding** | HBO Bedrijfskunde, jaar 1 |
| **Technisch** | Digital native, smartphone altijd bij de hand |
| **Leerstijl** | Leert het beste door doen, niet door lezen |
| **Frustratie** | "Ik snap de regels wel, maar zodra ik een casus zie weet ik niet waar ik moet beginnen" |
| **Motivatie** | Wil slagen voor het tentamen, ziet boekhouden als noodzakelijk kwaad |
| **Quote** | "Als het voelt als een spelletje, vergeet ik dat ik aan het studeren ben" |

### 3.2 Secundaire Persona: Mark (Docent)

| Aspect | Beschrijving |
|--------|--------------|
| **Leeftijd** | 42 jaar |
| **Rol** | Docent Financieel Management |
| **Technisch** | Gebruikt standaard tools, geen early adopter |
| **Frustratie** | "Studenten maken de oefeningen, maar in de toets maken ze dezelfde fouten" |
| **Behoefte** | Inzicht in waar studenten vastlopen |
| **Quote** | "Ik wil iets dat werkt zonder dat ik er uren aan kwijt ben" |

---

## 4. User Stories & Requirements

### 4.1 Epic 1: Simulatie doorlopen

| ID | User Story | Prioriteit | Acceptatiecriteria |
|----|------------|------------|---------------------|
| US-01 | Als student wil ik een welkomstscherm zien zodat ik weet wat me te wachten staat | Must | Introductietekst, startknop, geschatte duur getoond |
| US-02 | Als student wil ik berichten ontvangen van collega's zodat ik weet welke transactie ik moet boeken | Must | Bericht bevat: afzender, tijdstip, transactiebeschrijving |
| US-03 | Als student wil ik bijlagen kunnen openen zodat ik details kan bekijken | Should | Klikbare PDF/afbeelding, opent in modal |
| US-04 | Als student wil ik rekeningen selecteren uit een dropdown zodat ik niet hoef te typen | Must | Dropdown met 10-12 relevante rekeningen |
| US-05 | Als student wil ik bedragen invoeren zodat ik de journaalpost compleet maak | Must | Numeriek invoerveld, € symbool automatisch |
| US-06 | Als student wil ik een rij kunnen toevoegen zodat ik transacties met 3+ regels kan boeken | Must | "+ Regel toevoegen" knop, max 4 regels |
| US-07 | Als student wil ik zien of debet = credit zodat ik weet of mijn boeking in balans is | Must | Live indicator: "In balans ✓" of "Niet in balans ✗" |
| US-08 | Als student wil ik mijn antwoord kunnen indienen zodat ik feedback krijg | Must | "Boeken" knop, disabled als niet in balans |

### 4.2 Epic 2: Feedback & Progressie

| ID | User Story | Prioriteit | Acceptatiecriteria |
|----|------------|------------|---------------------|
| US-09 | Als student wil ik direct feedback na indienen zodat ik weet of het goed was | Must | Groen (correct) of rood (fout) + uitleg |
| US-10 | Als student wil ik een hint kunnen vragen zodat ik verder kom als ik vastzit | Should | "Hint" knop, geeft gedeeltelijke uitleg |
| US-11 | Als student wil ik opnieuw kunnen proberen zodat ik van fouten leer | Must | Max 3 pogingen per transactie |
| US-12 | Als student wil ik mijn reputatie zien zodat ik weet hoe goed ik het doe | Should | 5-sterren systeem, zichtbaar in header |
| US-13 | Als student wil ik het volgende bericht ontgrendelen na succes zodat het verhaal doorgaat | Must | Nieuw bericht verschijnt met animatie |
| US-14 | Als student wil ik een eindoverzicht zien zodat ik weet hoe ik heb gepresteerd | Must | Samenvatting: correct/totaal, tijd, sterren |

### 4.3 Epic 3: Docent Dashboard (v2.0)

| ID | User Story | Prioriteit | Acceptatiecriteria |
|----|------------|------------|---------------------|
| US-15 | Als docent wil ik zien hoeveel studenten de simulatie hebben voltooid | Could | Percentage completion per klas |
| US-16 | Als docent wil ik zien bij welke transacties studenten de meeste fouten maken | Could | Foutenanalyse per transactie |
| US-17 | Als docent wil ik de simulatie kunnen toewijzen aan een klas | Could | Koppeling met LMS |

### 4.4 Epic 4: Oefenfase & Dagafsluiting (v1.2)

| ID | User Story | Prioriteit | Acceptatiecriteria |
|----|------------|------------|---------------------|
| US-18 | Als student wil ik kiezen tussen oefenen en de werkdag zodat ik zelf bepaal waar ik begin | Must | Het welkomstscherm heeft twee knoppen: „Oefenen” en „Start werkdag”. Zolang de oefenfase niet af is, staat „Oefenen” voorop met „Nieuw hier? Begin met oefenen.” |
| US-19 | Als student wil ik vóór het oefenen kort zien hoe de balans werkt zodat ik weet wat debet en credit betekenen | Must | Drie korte kaarten (§5.5.2), over te slaan. Kaart 3 is later terug te halen met de knop „Regels”. |
| US-20 | Als student wil ik bij een bericht de balans van FreshBites zien zodat ik kan aanwijzen wat er verandert | Must | Bericht (met bijlage waar die er is) boven of naast de balans, met bedragen en totalen |
| US-21 | Als student wil ik een balanspost aantikken om hem op debet, credit of niks te zetten zodat ik zonder typen aangeef wat er verandert | Must | Elke tik of klik wisselt de stand: niks → debet → credit → niks. De stand staat er in tekst bij, niet alleen in kleur. |
| US-22 | Als student wil ik pas kunnen controleren als ik minstens één post op debet en één op credit heb gezet zodat ik merk dat elke transactie twee kanten heeft | Must | „Controleer” is uitgeschakeld tot er minstens één debet en één credit staat. Een regel eronder zegt waarom. |
| US-23 | Als student wil ik na een fout eerst een hint en daarna aanwijzingen per post zodat ik de fout zelf vind | Must | Poging 1 fout: hint 1. Poging 2 fout: foute posten gemarkeerd, „Er mist nog een post” als dat zo is, en hint 2. Poging 3 fout: de uitwerking. |
| US-24 | Als student wil ik na een goed antwoord zien hoe de balans verandert en hoe je de transactie als journaalpost schrijft zodat ik de stap naar de werkdag kan maken | Must | Per veranderde post het oude en het nieuwe bedrag; de totalen blijven gelijk; de journaalpost staat erbij (alleen lezen), met de regel uit de theorie |
| US-25 | Als student wil ik verder kunnen waar ik gebleven was zodat ik thuis in stukjes kan oefenen | Should | De voortgang van de oefenfase blijft bewaard op het apparaat. Na herladen toont het welkomstscherm „Verder met oefenen · opgave 3 van 7”. „Opnieuw oefenen” begint bij opgave 1. |
| US-26 | Als student wil ik na de werkdag de resultatenrekening en de eindbalans zien zodat ik zie waar mijn boekingen terechtkomen | Must | De dagafsluiting (§5.6) komt na de laatste transactie, vóór het eindscherm |
| US-27 | Als student wil ik op de eindbalans een post kunnen openen zodat ik zie welke boekingen van vandaag erin zitten | Should | Een grootboekkaart met beginsaldo, de mutaties van die post per transactie, en eindsaldo |
| US-28 | Als docent wil ik studenten met een link direct naar de oefenfase of de werkdag sturen zodat het college geen tijd verliest | Could | `?start=oefenen` en `?start=werkdag` openen het juiste scherm; de QR-code op de dia gebruikt die link |
| US-29 | Als student wil ik na een goede boeking in de werkdag zien welke balansposten veranderden zodat de koppeling uit de oefenfase blijft hangen | Could | Eén regel in de feedback, bijvoorbeeld „Op de balans: Voorraad debet, Te verrekenen BTW debet, Kas credit” |
| US-30 | Als student wil ik een onderbroken werkdag hervatten zodat ik niet opnieuw hoef te beginnen als ik de pagina sluit (voorstel) | Should | Staat er een werkdag op het apparaat, dan toont het welkomstscherm „Verder met je werkdag”, of „Bekijk je dagafsluiting” als de dag af is. Een nieuwe naam invullen start een nieuwe dag. Nu gaat een halve dag stilzwijgend verloren. |

---

## 5. Functionele Specificaties

### 5.1 Transactie Flow

**Verloop van een sessie (vanaf v1.2):**

```
┌──────────┐    ┌──────────────┐    ┌──────────────┐    ┌───────────────┐    ┌────────────┐
│  WELKOM  │───▶│  OEFENFASE   │───▶│   WERKDAG    │───▶│ DAGAFSLUITING │───▶│ EINDSCHERM │
└──────────┘    │ 7 opgaven,   │    │ 5 transacties│    │ resultaten-   │    │ sterren,   │
     │          │ balans       │    │ journaal     │    │ rekening en   │    │ statistiek │
     │          │ aanwijzen    │    │ invullen     │    │ eindbalans    │    └────────────┘
     │          └──────────────┘    └──────────────┘    └───────────────┘
     │                                     ▲
     └─────────────────────────────────────┘
                (oefenfase overslaan)
```

De oefenfase is niet verplicht. Een student die hem overslaat, begint direct aan de werkdag. De werkdag begint altijd bij de beginbalans van §5.7, ook als de student net heeft geoefend.

**Per transactie in de werkdag:**

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   BERICHT   │────▶│  JOURNAAL   │────▶│  VALIDATIE  │────▶│  FEEDBACK   │
│  ontvangen  │     │   invullen  │     │   checken   │     │   tonen     │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
                                               │                   │
                                               │ Fout              │ Correct
                                               ▼                   ▼
                                        ┌─────────────┐     ┌─────────────┐
                                        │    HINT     │     │  VOLGENDE   │
                                        │   tonen     │     │   bericht   │
                                        └─────────────┘     └─────────────┘
```

### 5.2 Schermoverzicht

| Scherm | Beschrijving | Componenten |
|--------|--------------|-------------|
| Welkom | Introductie simulatie | Logo, titel, uitleg, knoppen „Oefenen” en „Start werkdag” |
| Oefenintro | Zo werkt de balans (§5.5.2) | Drie kaarten, „Overslaan”, „Begin met oefenen” |
| Oefenscherm | Bericht + balans (§5.5.3) | Bericht met bijlage, balans met aantikbare posten, teller, „Hint”, „Controleer”, „Regels” |
| Einde oefenfase | Samenvatting (§5.5.6) | Aantal in één keer goed, balans begin en eind, „Start werkdag”, „Opnieuw oefenen” |
| Hoofdscherm | Chat + journaal | Berichtenlijst, journaaltabel, statusbalk |
| Bijlage modal | Document viewer | Afbeelding/PDF, sluitknop |
| Feedback modal | Resultaat tonen | Correct/fout indicator, uitleg, volgende knop |
| Dagafsluiting | Resultatenrekening + eindbalans (§5.6) | Resultatenrekening, balans begin en eind, grootboekkaart per post, „Naar je resultaten” |
| Eindscherm | Dag samenvatting | Score, tijd, sterren, "Opnieuw" knop |

### 5.3 Journaaltabel Specificaties

| Veld | Type | Validatie |
|------|------|-----------|
| Rekening | Dropdown | Verplicht, uit voorgedefinieerde lijst |
| Debet | Numeriek | ≥ 0, max 2 decimalen |
| Credit | Numeriek | ≥ 0, max 2 decimalen |

**Rekeningenlijst:**
- Kas
- Bank
- Debiteuren
- Crediteuren
- Te verrekenen BTW
- Voorraad
- Inventaris
- Omzet
- Inkoopwaarde omzet
- Huurkosten
- Loonkosten
- Overige kosten
- Afschrijvingskosten

### 5.4 Puntensysteem

| Actie | Sterren impact |
|-------|----------------|
| Correct bij eerste poging | +1 ⭐ |
| Correct bij tweede poging | +0.5 ⭐ |
| Correct bij derde poging | +0 ⭐ |
| Hint gebruikt | -0.25 ⭐ |
| Maximaal per transactie | 1 ⭐ |
| **Totaal mogelijk** | **5 ⭐** (5 transacties; de dagafsluiting levert geen sterren op) |

De oefenfase en de dagafsluiting tellen niet mee voor de sterren.

### 5.5 Oefenfase

#### 5.5.1 Doel en uitgangspunten

De oefenfase dient LU1. De student wijst bij een transactie aan welke balansposten veranderen, en aan welke kant. De student tikt geen rekeningen of bedragen in; dat komt in de werkdag (LU2).

- **Simpel.** Het bericht en de bijlage noemen altijd hetzelfde bedrag. Het bewuste verschil uit de werkdag (`allowAmountMismatch`) komt in de oefenfase niet voor.
- **Geen klok, geen sterren.**
- **Vaste opgaven en vaste bedragen** (voorstel). In het college werkt iedereen aan dezelfde opgaven, en de docent kan er een op de beamer bespreken. Variatie zit in de werkdag. De opgaven staan in §6.3.
- **Opbouw.** De eerste drie opgaven hebben geen btw. De btw komt pas als de student de balans kent (voorstel).
- **Thuis en in het college.** Geschatte duur: 7 opgaven in ongeveer 8 minuten. In de pilot meten we de echte duur.
- **Eigen balans.** De oefenfase rekent vanaf de beginbalans van §5.7 en laat de werkdag ongemoeid (voorstel).

#### 5.5.2 Introductie: zo werkt de balans

Vóór opgave 1 komen drie korte kaarten. De student kan ze overslaan. De teksten zijn een voorstel:

1. **De balans is een foto.** Links staat wat FreshBites bezit: de activa. Rechts staat hoe dat betaald is: met het eigen vermogen van Fatima en met schulden. Links en rechts zijn altijd even groot.
2. **Elke transactie heeft twee kanten.** Bij dubbel boekhouden boek je elke transactie aan de debetkant én aan de creditkant, met gelijke bedragen. Daarom verandert een transactie altijd minstens twee posten, en blijft de balans in evenwicht.
3. **Debet en credit.** Deze kaart is ook de spiekbrief achter de knop „Regels”:

   | | Neemt toe | Neemt af |
   |---|---|---|
   | Bezit (activa) | debet | credit |
   | Schulden | credit | debet |
   | Eigen vermogen | credit | debet |

   Opbrengsten en kosten zijn hulprekeningen van het eigen vermogen. Op de balans komen ze samen in **Resultaat vandaag**. Een opbrengst maakt het resultaat hoger (credit), een kostenpost maakt het lager (debet).

De zes regels in de tabel zijn de boekhoudregels uit het Wikipedia-artikel *Dubbel boekhouden* (§15.2).

#### 5.5.3 Scherm

Op een telefoon (390 px) staan het bericht en de balans onder elkaar, met activa boven passiva. Vanaf 640 px staat het bericht links en de balans rechts, met activa en passiva naast elkaar, zoals een T-rekening. De balans staat op een bamboe-menubord, zoals de journaaltabel.

Voorbeeld: opgave 3, na opgave 1 en 2, met twee posten aangetikt:

```
┌──────────────────────────────────────┐
│ Oefenen · opgave 3 van 7    [Regels] │
├──────────────────────────────────────┤
│ 🔔 Systeem                           │
│ Automatische incasso uitgevoerd:     │
│ huur standplaats Marktplein,         │
│ € 150,00. Afgeschreven van de        │
│ zakelijke rekening.                  │
├──────────────────────────────────────┤
│ BALANS FRESHBITES                    │
│ Activa                               │
│  Inventaris        18.000,00         │
│  Voorraad             600,00         │
│  Debiteuren           800,00         │
│  Bank               4.120,00  CREDIT │
│  Kas                1.000,00         │
│  Totaal            24.520,00         │
│ Passiva                              │
│  Eigen vermogen    23.200,00         │
│  Resultaat vandaag      0,00   DEBET │
│  Crediteuren          720,00         │
│  Te verrekenen BTW    600,00         │
│  Totaal            24.520,00         │
├──────────────────────────────────────┤
│ 1 debet · 1 credit                   │
│ [💡 Hint]               [Controleer] │
└──────────────────────────────────────┘
```

Bij een opgave met bijlage staat onder het bericht een knop „Bekijk factuur” of „Bekijk kassabon”. Die opent de bestaande bijlage-modal.

#### 5.5.4 Interactie

- **Aantikken.** Een tik, klik, Enter of spatie op een post wisselt de stand: niks → debet → credit → niks. De hele regel is de knop. De stand staat als woord in de regel („DEBET”, „CREDIT”); kleur is extra.
- **Teller.** Onder de balans staat hoeveel posten op debet en op credit staan.
- **Controleer.** De knop is uitgeschakeld tot er minstens één debet en één credit staat. Daaronder staat dan: „Elke transactie heeft een debet- én een creditkant.”
- **Hint.** De knop toont de volgende hint van de opgave (twee niveaus). Een hint kost niets.
- **Regels.** De knop opent kaart 3 van de introductie.

#### 5.5.5 Controle en feedback

Een antwoord is goed als elke post die verandert de juiste stand heeft, en alle andere posten op niks staan. De verwachte standen komen uit de correcte journaalpost van de opgave. Omzet en kostenrekeningen tellen daarbij als „Resultaat vandaag”. Een post die per saldo niet verandert, staat op niks.

| Poging | Bij een fout antwoord |
|--------|-----------------------|
| 1 | „Nog niet goed.” met hint 1 |
| 2 | Foute posten krijgen „klopt niet”. Staat een post die verandert nog op niks, dan volgt „Er mist nog een post” (of „Er missen nog 2 posten”), zonder te zeggen welke. Daarna hint 2. |
| 3 | De uitwerking: de juiste standen worden gezet, met uitleg. Daarna „Volgende”. |

Na een goed antwoord, of na de uitwerking:

1. **De balans verandert.** Per veranderde post het oude en het nieuwe bedrag, met het verschil („− € 150,00”). Onder de totalen: „Activa = passiva ✓”.
2. **Uitleg per post.** Eén vaste zin per post en stand, afgeleid uit kaart 3 (tabel hieronder). De app kiest de zin zelf; per opgave hoeft niemand hem te schrijven.
3. **De kern.** Eén of twee zinnen die alleen bij deze opgave horen: wat de student hier moet zien (§6.3, kolom „Kern”).
4. **Zo schrijf je dit op.** De journaalpost, alleen lezen. Staat er een omzet- of kostenrekening in, dan volgt één zin, bijvoorbeeld: „Huurkosten telt op de balans mee in Resultaat vandaag.”
5. **Knop „Volgende”.**

| Post | Debet | Credit |
|------|-------|--------|
| Inventaris, Voorraad, Debiteuren, Bank, Kas | Bezit neemt toe. | Bezit neemt af. |
| Crediteuren | Schuld neemt af. | Schuld neemt toe. |
| Te verrekenen BTW | De btw-schuld wordt kleiner (btw op inkoop). | De btw-schuld wordt groter (btw op verkoop). |
| Eigen vermogen | Eigen vermogen neemt af. | Eigen vermogen neemt toe. |
| Resultaat vandaag | Kosten maken het resultaat lager. | Een opbrengst maakt het resultaat hoger. |

```
✅ Goed!
Bank: credit. Bezit neemt af.
Resultaat vandaag: debet. Kosten maken het resultaat lager.
Huur is een kostenpost. Kosten lopen via het resultaat,
niet rechtstreeks via het eigen vermogen.

Op de balans
  Bank               4.120,00 → 3.970,00   − 150,00
  Resultaat vandaag      0,00 →  −150,00   − 150,00
  Activa 24.370,00 = passiva 24.370,00 ✓

Zo schrijf je dit op
  Huurkosten        150,00
  Bank                         150,00
  Huurkosten telt op de balans mee in Resultaat vandaag.
                                         [Volgende]
```

#### 5.5.6 Einde van de oefenfase

Na opgave 7 volgt een korte samenvatting. Die toont hoeveel opgaven in één keer goed waren, en de balans aan het begin en het eind van de oefenfase. Daaronder staat de brug naar de werkdag: „In de werkdag schrijf je zelf de journaalpost. De posten die je net aanwees, zijn de rekeningen die je nodig hebt.” Er zijn twee knoppen: „Start werkdag” en „Opnieuw oefenen”.

### 5.6 Dagafsluiting

#### 5.6.1 Doel en plaats

De dagafsluiting dient LU1. Ze komt na de laatste transactie van de werkdag en vóór het eindscherm, en vervangt de „Eindcontrole” van §6.2. Er is geen journaalpost en geen klok.

De dagafsluiting rekent met de **correcte journaalposten** van de dag, ook bij transacties die de student pas na de uitwerking afrondde. Zo klopt de eindbalans altijd, en is hij gelijk voor iedereen met dezelfde seed. Fouten tellen mee in de sterren, niet in de balans.

In v1.2 vraagt de dagafsluiting geen voorspelling vooraf. De onderdelen van §5.6.2 zijn losse blokken, zodat zo'n stap er later vóór kan komen.

#### 5.6.2 Inhoud

1. **Resultatenrekening vandaag.** De opbrengsten (Omzet), de kosten per rekening, en het resultaat. Bij een verlies staat er „Verlies vandaag” met een minteken.
2. **Balans einde dag.** Per post het begin- en het eindbedrag, met de totalen. Posten met een mutatie vandaag zijn gemarkeerd, ook als ze per saldo gelijk bleven (zoals Debiteuren bij een factuur die dezelfde dag betaald is).
3. **De koppeling.** Een pijl of zin verbindt het resultaat van de resultatenrekening met de regel „Resultaat vandaag” op de balans. Daaronder: „Bij de afsluiting van de periode gaat het resultaat naar het eigen vermogen.”
4. **Voetnoot over de voorraad.** „Wat FreshBites vandaag verkocht, kwam uit de voorraad. Dat verbruik (Inkoopwaarde omzet) boeken we aan het eind van de maand. Daarom staat het hier nog niet tussen de kosten.”
5. **Grootboekkaart (Should, US-27).** Een tik op een post toont het beginsaldo, de mutaties van vandaag en het eindsaldo. Elke mutatie toont tijd, omschrijving, debet of credit, en bedrag. De omschrijving is het label van de pool („10:45 · Vaste lasten”); bij Resultaat vandaag is het de rekening („10:45 · Huurkosten”).
6. **Knop „Naar je resultaten”.** Die opent het eindscherm.

Voorbeeld met een werkdag van A1 (€ 400 incl. 9%), B1 (€ 350 excl. 9%), C1 (€ 150), D1 (€ 600 incl. 21%, € 180 contant) en E1 (€ 381,50):

```
┌──────────────────────────────────────────┐
│ 👩‍💼 Fatima                                │
│ Einde van de dag! Zo zijn onze boeken    │
│ vandaag veranderd.                       │
├──────────────────────────────────────────┤
│ RESULTATENREKENING VANDAAG               │
│  Omzet                        350,00     │
│  Huurkosten                  −150,00     │
│  Resultaat vandaag            200,00 ──┐ │
├────────────────────────────────────────┼─┤
│ BALANS EINDE DAG        begin      eind│ │
│ Activa                                 │ │
│  Inventaris         18.000,00 18.495,87│ │
│  Voorraad              600,00    966,97│ │
│  Debiteuren            800,00    800,00│ │
│  Bank                4.100,00  4.331,50│ │
│  Kas                 1.500,00    920,00│ │
│  Totaal             25.000,00 25.514,34│ │
│ Passiva                                │ │
│  Eigen vermogen     23.200,00 23.200,00│ │
│  Resultaat vandaag       0,00    200,00◀┘ │
│  Crediteuren         1.200,00  1.620,00  │
│  Te verrekenen BTW     600,00    494,34  │
│  Totaal             25.000,00 25.514,34  │
├──────────────────────────────────────────┤
│ Bij de afsluiting van de periode gaat    │
│ het resultaat naar het eigen vermogen.   │
│                    [Naar je resultaten]  │
└──────────────────────────────────────────┘
```

Op een telefoon mag de balans onder de resultatenrekening staan. Begin- en eindbedrag blijven per post naast elkaar zichtbaar, zonder zijwaarts te schuiven.

### 5.7 Beginbalans en balansposten

FreshBites krijgt een beginbalans. De oefenfase en de werkdag beginnen er allebei bij. De bedragen zijn een voorstel.

| Kant | Balanspost | Beginsaldo | Rekeningen die erin landen | Waarom dit bedrag |
|------|------------|-----------:|----------------------------|-------------------|
| Activa | Inventaris | € 18.000,00 | Inventaris | Truck en keuken |
| Activa | Voorraad | € 600,00 | Voorraad | Wat er vanochtend op de plank ligt |
| Activa | Debiteuren | € 800,00 | Debiteuren | Dekt de grootste klantbetaling van de werkdag (€ 545) |
| Activa | Bank | € 4.100,00 | Bank | Dekt de grootste uitgaven van de werkdag samen (€ 750) |
| Activa | Kas | € 1.500,00 | Kas | Dekt de grootste contante uitgaven samen (€ 600 + € 450) |
| | **Totaal activa** | **€ 25.000,00** | | |
| Passiva | Eigen vermogen | € 23.200,00 | Eigen vermogen | Sluitpost |
| Passiva | Resultaat vandaag | € 0,00 | Omzet, Inkoopwaarde omzet, Huurkosten, Loonkosten, Overige kosten, Afschrijvingskosten | Begint elke dag op nul |
| Passiva | Crediteuren | € 1.200,00 | Crediteuren | Dekt de grootste betaling aan een leverancier (€ 500) |
| Passiva | Te verrekenen BTW | € 600,00 | Te verrekenen BTW | Blijft positief bij de meeste btw op inkoop van één dag (± € 245) |
| | **Totaal passiva** | **€ 25.000,00** | | |

**Regels:**

- **Resultaat vandaag is geen rekening**, maar de som van alle opbrengst- en kostenrekeningen. Het is de enige post die negatief mag worden (bij verlies).
- **Geen andere post wordt negatief**, bij welke combinatie van transacties of welke bedragen in de werkdag ook. Een test controleert dat (§11, TC-28). Gaat een bedragbereik in §7.8 later omhoog, dan faalt die test, en moet de beginbalans mee omhoog.
- **Eigen vermogen is wel een rekening**, maar staat niet in de keuzelijst van de werkdag (voorstel). Geen enkele transactie van de werkdag raakt het eigen vermogen. In de oefenfase komt het voor in opgave 7, en daar tikt de student niets in.
- **Te verrekenen BTW staat aan de passivakant**, als één rekening (zoals in de werkdag). Btw op inkoop verlaagt het saldo, btw op verkoop verhoogt het.

---

## 6. Content: Transacties & Verhaal

### 6.1 Karakters

| Karakter | Rol | Communicatiestijl | Avatar |
|----------|-----|-------------------|--------|
| Chef Mo | Kok | Informeel, enthousiast, gebruikt emoji's | 👨‍🍳 |
| Fatima | Eigenaar | Zakelijk maar vriendelijk | 👩‍💼 |
| Systeem | Automatische meldingen | Neutraal, kort | 🔔 |
| Jan de Vries | Klant | Formeel | 👤 |

### 6.2 Transacties (Verhaallijn)

#### Transactie 1: Ingrediënten inkoop (08:32)

**Afzender:** Chef Mo 👨‍🍳

**Bericht:**
> Hey! Net €400 aan verse ingrediënten gekocht bij de groothandel. Heb contant betaald uit de kas. Kun je dit even boeken? 🥬🍅
>
> 📎 Kassabon_groothandel.pdf

**Bijlage:** Kassabon met items (groenten, vlees, brood)

**Correcte journaalpost:**

| Rekening | Debet | Credit |
|----------|-------|--------|
| Voorraad | €400 | |
| Kas | | €400 |

**Feedback correct:**
> ✅ Goed geboekt!
>
> Chef Mo: "Top, dan weet ik dat de administratie klopt als ik boodschappen doe!" 👍

**Feedback fout + hint:**
> ❌ Dat klopt nog niet helemaal.
>
> 💡 Hint: Je koopt iets (voorraad neemt toe) en betaalt contant (kas neemt af). Welke kant is debet, welke credit?

---

#### Transactie 2: Verkoop op factuur (09:15)

**Afzender:** Fatima 👩‍💼

**Bericht:**
> Goed nieuws! We hebben net een cateringopdracht verkocht aan een advocatenkantoor. 50 broodjes voor €350. Ze betalen over 14 dagen, ik heb een factuur gestuurd.
>
> 📎 Factuur_advocatenkantoor.pdf

**Correcte journaalpost:**

| Rekening | Debet | Credit |
|----------|-------|--------|
| Debiteuren | €350 | |
| Omzet | | €350 |

**Feedback correct:**
> ✅ Goed geboekt!
>
> Fatima: "Precies, we hebben de omzet, maar het geld nog niet. Daarom debiteuren!" 📊

---

#### Transactie 3: Betaling huur (10:45)

**Afzender:** Systeem 🔔

**Bericht:**
> Automatische incasso uitgevoerd: Huur standplaats Marktplein - €150. Afgeschreven van zakelijke bankrekening.

**Correcte journaalpost:**

| Rekening | Debet | Credit |
|----------|-------|--------|
| Huurkosten | €150 | |
| Bank | | €150 |

**Feedback correct:**
> ✅ Goed geboekt!
>
> Kosten staan altijd debet. Je bankrekening (actief) neemt af, dus credit.

---

#### Transactie 4: Aankoop inventaris (12:30)

**Afzender:** Chef Mo 👨‍🍳

**Bericht:**
> De frituurpan is kapot 😱 Heb meteen een nieuwe gekocht voor €600. Ik heb €200 contant betaald, de rest betalen we volgende maand aan de leverancier.
>
> 📎 Factuur_keukengigant.pdf

**Correcte journaalpost:**

| Rekening | Debet | Credit |
|----------|-------|--------|
| Inventaris | €600 | |
| Kas | | €200 |
| Crediteuren | | €400 |

**Feedback correct:**
> ✅ Goed geboekt!
>
> Chef Mo: "Mooi! Drie regels, maar het klopt. Nu kan ik weer frituren! 🍟"

**Feedback fout + hint:**
> ❌ Let op: deze transactie heeft drie regels nodig.
>
> 💡 Hint: Je krijgt inventaris (€600), betaalt deels contant (€200) en hebt nog een schuld (€400).

---

#### Transactie 5: Ontvangst betaling (14:00)

**Afzender:** Fatima 👩‍💼

**Bericht:**
> Het advocatenkantoor heeft de factuur al betaald! €350 staat op de bank. Snelle betalers, die houden we erbij 😊

**Correcte journaalpost:**

| Rekening | Debet | Credit |
|----------|-------|--------|
| Bank | €350 | |
| Debiteuren | | €350 |

**Feedback correct:**
> ✅ Goed geboekt!
>
> Fatima: "De debiteuren dalen, want ze zijn geen klant-met-schuld meer!"

---

#### Transactie 6: Eindcontrole (16:00)

**Afzender:** Fatima 👩‍💼

**Bericht:**
> Einde van de dag! Kun je even controleren of alles klopt? Ik wil zeker weten dat de administratie in orde is voordat we afsluiten.
>
> Klik op "Controleer balans" om de dag af te ronden.

**Actie:** Geen journaalpost, maar een samenvattingsscherm met alle boekingen van de dag. Vanaf v1.2 is dit de dagafsluiting (§5.6): de resultatenrekening en de eindbalans van de dag.

### 6.3 Oefenset (oefenfase)

Zeven vaste opgaven, van eenvoudig naar moeilijker. Elk soort balansmutatie komt minstens één keer voor. Bericht en bijlage noemen altijd hetzelfde bedrag. De teksten zijn een voorstel. De bijlagen komen uit dezelfde generator als in de werkdag, met dezelfde btw-berekening.

| # | Afzender | Soort mutatie | Bijlage | Standen op de balans | Journaalpost |
|---|----------|---------------|---------|----------------------|--------------|
| O1 | Fatima | Activaruil | – | Bank debet, Kas credit | Bank 500,00 / Kas 500,00 |
| O2 | Systeem | Balansverkorting | – | Crediteuren debet, Bank credit | Crediteuren 480,00 / Bank 480,00 |
| O3 | Systeem | Via resultaat: kosten | – | Resultaat vandaag debet, Bank credit | Huurkosten 150,00 / Bank 150,00 |
| O4 | Chef Mo | Balansverlenging, met btw | Inkoopfactuur (A2, 9%, € 400 excl.) | Voorraad debet, Te verrekenen BTW debet, Crediteuren credit | Voorraad 400,00 + Te verrekenen BTW 36,00 / Crediteuren 436,00 |
| O5 | Chef Mo | Via resultaat: opbrengst, met btw | Kassabon (B2, 9%, € 272,50 incl.) | Kas debet, Resultaat vandaag credit, Te verrekenen BTW credit | Kas 272,50 / Omzet 250,00 + Te verrekenen BTW 22,50 |
| O6 | Fatima | Via resultaat: omzet zonder geld | Verkoopfactuur (B1, 9%, € 500 excl.) | Debiteuren debet, Resultaat vandaag credit, Te verrekenen BTW credit | Debiteuren 545,00 / Omzet 500,00 + Te verrekenen BTW 45,00 |
| O7 | Fatima | Eigen vermogen, niet via resultaat | – | Bank debet, Eigen vermogen credit | Bank 2.000,00 / Eigen vermogen 2.000,00 |

O7 komt bewust als laatste. Net als bij omzet neemt het eigen vermogen toe, maar FreshBites verdient er niets aan. Daarom landt de storting op Eigen vermogen en niet op Resultaat vandaag.

**Berichten, kern en hints:**

| # | Bericht | Kern in de feedback | Hint 1 | Hint 2 |
|---|---------|----------------------|--------|--------|
| O1 | „Goedemorgen! Ik heb net € 500 uit de kas naar de bank gebracht. Zoveel contant geld in de truck vind ik niet prettig.” | Geld verhuist van de kas naar de bank. Het balanstotaal blijft gelijk. | Waar gaat het geld vandaan en waar komt het terecht? Allebei zijn het bezittingen. | Twee activaposten: de ene neemt toe, de andere neemt af. |
| O2 | „Betaling uitgevoerd: € 480,00 naar Groothandel Verbeek, factuur van vorige week. Afgeschreven van de zakelijke rekening.” | Betalen maakt je bezit én je schuld kleiner. Het balanstotaal daalt. | FreshBites had een schuld aan de groothandel. Wat gebeurt er met die schuld, en waarmee is betaald? | Crediteuren en Bank veranderen allebei. Welke kant hoort bij afname? |
| O3 | „Automatische incasso uitgevoerd: huur standplaats Marktplein, € 150,00. Afgeschreven van de zakelijke rekening.” | Huur is een kostenpost. Kosten lopen via het resultaat, niet rechtstreeks via het eigen vermogen. | Huur is een kostenpost. Waar komen kosten op de balans terecht? | Kosten maken Resultaat vandaag lager. Het geld gaat van de bank af. |
| O4 | „De groothandel heeft de groenten gebracht! 🥬 Op de factuur staat € 400 plus € 36 btw, samen € 436. We betalen over 30 dagen.” | Op rekening kopen maakt je bezit én je schuld groter. De btw op inkoop mag je verrekenen met de btw die je afdraagt. | FreshBites krijgt groenten en krijgt een schuld. Kijk ook naar de btw op de factuur. | Drie posten: Voorraad, Te verrekenen BTW en Crediteuren. |
| O5 | „Een groep van kantoor haalde net lunch voor € 272,50, contant betaald 🥪 Daarvan is € 22,50 btw.” | Verkopen levert omzet op. De btw die de klant betaalt, is niet van FreshBites: die draag je af. | Er komt geld binnen, FreshBites verdient iets, en int btw voor de Belastingdienst. | Drie posten: Kas, Resultaat vandaag en Te verrekenen BTW. |
| O6 | „Ik heb de factuur voor de catering bij het advocatenkantoor verstuurd: € 500 plus € 45 btw, samen € 545. Ze betalen binnen 14 dagen.” | Omzet is er zodra je levert, ook als het geld nog niet binnen is. In plaats van geld heeft FreshBites een vordering op de klant. | Dit lijkt op de vorige opgave, maar het geld is er nog niet. Wat heeft FreshBites in plaats van geld? | Drie posten: Debiteuren, Resultaat vandaag en Te verrekenen BTW. |
| O7 | „Ik heb € 2.000 van mijn eigen spaargeld op de zakelijke rekening gezet, als buffer voor de winter.” | Fatima legt eigen geld in. Dat is geen omzet: FreshBites verdient er niets aan. | Verdient FreshBites hier iets aan? Zo niet, dan is het geen resultaat. | Twee posten: Bank en Eigen vermogen. |

**Balans na de oefenset** (vanaf de beginbalans van §5.7; een test controleert deze bedragen):

| Activa | | Passiva | |
|---|---:|---|---:|
| Inventaris | 18.000,00 | Eigen vermogen | 25.200,00 |
| Voorraad | 1.000,00 | Resultaat vandaag | 600,00 |
| Debiteuren | 1.345,00 | Crediteuren | 1.156,00 |
| Bank | 5.970,00 | Te verrekenen BTW | 631,50 |
| Kas | 1.272,50 | | |
| **Totaal** | **27.587,50** | **Totaal** | **27.587,50** |

---

## 7. Randomisatie & Variatie

### 7.1 Ontwerpdoel

Om samenwerking tijdens toetsmomenten te voorkomen en herhaalde oefening waardevol te maken, krijgt elke student een unieke combinatie van transacties met gerandomiseerde bedragen. Dit verhoogt ook de authenticiteitsbeleving ("elk bedrijf is anders").

### 7.2 Transactie Pools

In plaats van 6 vaste transacties, bevat de simulatie **transactiepools** per tijdslot. Het systeem selecteert willekeurig één transactie per pool.

| Tijdslot | Pool | Transactieopties | Moeilijkheid |
|----------|------|------------------|--------------|
| 08:30 | A | Inkoop voorraad contant / Inkoop voorraad op rekening | Basis |
| 09:15 | B | Verkoop op factuur / Contante verkoop | Basis |
| 10:45 | C | Betaling huur / Betaling verzekering / Betaling abonnement | Basis |
| 12:30 | D | Aankoop inventaris (deels contant) / Reparatie inventaris | Gemiddeld |
| 14:00 | E | Ontvangst betaling klant / Betaling aan leverancier | Basis |
| 16:00 | F | Eindcontrole (vast); vanaf v1.2 de dagafsluiting (§5.6) | n.v.t. |

**Resultaat:** 2 × 2 × 3 × 2 × 2 = **48 unieke combinaties**

### 7.3 Bedrag Randomisatie

Elk bedrag wordt gegenereerd binnen een voorgedefinieerde bandbreedte met "mooie" afrondingen.

| Transactietype | Minimum | Maximum | Stappen | Voorbeelden |
|----------------|---------|---------|---------|-------------|
| Voorraad inkoop | €250 | €600 | €50 | €250, €300, €350... €600 |
| Verkoop catering | €200 | €500 | €50 | €200, €250, €300... €500 |
| Huur/vaste lasten | €100 | €250 | €25 | €100, €125, €150... €250 |
| Inventaris aankoop | €400 | €900 | €100 | €400, €500, €600... €900 |
| Deelbetaling (%) | 25% | 50% | 5% | 25%, 30%, 35%... 50% |

### 7.4 Randomisatie Regels

```typescript
interface RandomizationConfig {
  transactionPool: TransactionTemplate[];
  amountRange: {
    min: number;
    max: number;
    step: number;
  };
  partialPaymentRange?: {
    minPercent: number;
    maxPercent: number;
    stepPercent: number;
  };
}

function generateRandomAmount(config: AmountRange): number {
  const steps = (config.max - config.min) / config.step;
  const randomStep = Math.floor(Math.random() * (steps + 1));
  return config.min + (randomStep * config.step);
}

function generateTransaction(pool: TransactionTemplate[]): Transaction {
  // 1. Selecteer willekeurige transactie uit pool
  const template = pool[Math.floor(Math.random() * pool.length)];
  
  // 2. Genereer bedragen binnen bandbreedte
  const mainAmount = generateRandomAmount(template.amountRange);
  
  // 3. Bij deelbetalingen: bereken percentages
  let partialAmount = null;
  if (template.partialPaymentRange) {
    const percent = generateRandomAmount(template.partialPaymentRange) / 100;
    partialAmount = Math.round(mainAmount * percent / 10) * 10; // Afgerond op €10
  }
  
  // 4. Genereer bericht met ingevulde bedragen
  return {
    ...template,
    message: template.messageTemplate
      .replace('{amount}', mainAmount.toString())
      .replace('{partial}', partialAmount?.toString() || ''),
    correctAnswer: calculateCorrectAnswer(template, mainAmount, partialAmount)
  };
}
```

### 7.5 Voorbeeld: Gerandomiseerde Transactie 4

**Template:**
> Chef Mo: "De frituurpan is kapot 😱 Heb meteen een nieuwe gekocht voor €{amount}. Ik heb €{partial} contant betaald, de rest betalen we volgende maand."

**Mogelijke instanties:**

| Student A | Student B | Student C |
|-----------|-----------|-----------|
| €500 totaal | €700 totaal | €600 totaal |
| €150 contant (30%) | €350 contant (50%) | €180 contant (30%) |
| €350 op rekening | €350 op rekening | €420 op rekening |

### 7.6 Seed & Reproduceerbaarheid

Voor toetssituaties kan een **seed** worden meegegeven zodat:
- Dezelfde student bij herhaling dezelfde transacties ziet
- Docenten specifieke combinaties kunnen reproduceren voor bespreking
- Resultaten verifieerbaar zijn

```typescript
function initializeSimulation(userId: string, seed?: string): Simulation {
  const effectiveSeed = seed || `${userId}-${Date.now()}`;
  const rng = seedrandom(effectiveSeed); // Deterministische random generator
  
  return {
    seed: effectiveSeed,
    transactions: transactionPools.map(pool => 
      generateTransaction(pool, rng)
    )
  };
}
```

### 7.7 Validatie met Dynamische Bedragen

De validatielogica werkt met het **gegenereerde** correcte antwoord, niet met hardcoded bedragen:

```typescript
function validateAnswer(
  userEntry: JournalEntry[],
  transaction: Transaction // Bevat al de gegenereerde correctAnswer
): ValidationResult {
  return compareEntries(userEntry, transaction.correctAnswer);
}
```

### 7.8 Bandbreedte per Transactiepool (Volledig)

#### Pool A: Ochtend inkoop

| Variant | Bedrag range | Betaalwijze |
|---------|--------------|-------------|
| A1: Voorraad contant | €250 - €600 | 100% kas |
| A2: Voorraad op rekening | €300 - €700 | 100% crediteuren |

#### Pool B: Verkoop

| Variant | Bedrag range | Betaalwijze |
|---------|--------------|-------------|
| B1: Verkoop op factuur | €200 - €500 | 100% debiteuren |
| B2: Contante verkoop | €150 - €400 | 100% kas |

#### Pool C: Vaste lasten

| Variant | Bedrag range | Betaalwijze |
|---------|--------------|-------------|
| C1: Huur | €100 - €250 | 100% bank |
| C2: Verzekering | €75 - €200 | 100% bank |
| C3: Software abonnement | €50 - €150 | 100% bank |

#### Pool D: Inventaris

| Variant | Bedrag range | Contant deel |
|---------|--------------|--------------|
| D1: Nieuwe inventaris | €400 - €900 | 25% - 50% |
| D2: Reparatie inventaris | €200 - €500 | 30% - 60% |

#### Pool E: Betalingsverkeer

| Variant | Bedrag range | Koppeling |
|---------|--------------|-----------|
| E1: Klant betaalt | = Pool B bedrag | Sluit aan bij eerdere verkoop |
| E2: Betaling leverancier | €200 - €500 | Losse betaling |

---

## 8. Tijdsdruk & Pacing

### 8.1 Ontwerpdoel

Door afnemende tijdslimieten per transactie wordt de druk geleidelijk opgevoerd. Dit simuleert de realiteit van een boekhouder (routine wordt sneller) en houdt de spanning in de simulatie. Het sluit aan bij het **Mastery-principe**: naarmate studenten beter worden, wordt de uitdaging groter.

### 8.2 Tijdslimieten per Transactie

| Transactie | Tijdslimiet | Reden |
|------------|-------------|-------|
| 1 | 3:00 min | Opwarmen, wennen aan interface |
| 2 | 3:00 min | Nog steeds leren, basis transactie |
| 3 | 2:00 min | Routine opbouwen |
| 4 | 2:00 min | Complexere transactie (3 regels), maar minder tijd |
| 5 | 1:00 min | Snelle afsluiter, bekende patronen |
| 6 | Geen limiet | Eindcontrole, reflectie |

**Totale speeltijd:** 11 minuten (excl. feedback en eindscherm)

### 8.3 Timer Gedrag

| Situatie | Gedrag |
|----------|--------|
| Timer loopt | Countdown zichtbaar in header, kleur verandert bij <30 sec (oranje) en <10 sec (rood) |
| Tijd op | Automatisch indienen van huidige invoer |
| Leeg formulier bij tijd op | Telt als fout antwoord, hint wordt getoond |
| Pauze | Geen pauzeknop - timer loopt door (simuleert werkdruk) |
| Hint vragen | Timer loopt door tijdens hint lezen |

### 8.4 Timer UI Specificatie

```
┌─────────────────────────────────────────────────────────────────────┐
│  🚚 FreshBites                    ⏱️ 2:45    ⭐⭐⭐☆☆        09:15  │
└─────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
                               Normaal: wit/grijs
                               < 30 sec: oranje + pulse animatie
                               < 10 sec: rood + snellere pulse
```

### 8.5 Puntenaanpassing met Tijd

De tijdsbonus motiveert snelheid zonder correctheid te ondermijnen:

| Resultaat | Sterren |
|-----------|---------|
| Correct + meer dan 50% tijd over | +1.0 ⭐ + 🏃 snelheidsbonus |
| Correct binnen tijd | +1.0 ⭐ |
| Correct bij 2e poging | +0.5 ⭐ |
| Correct bij 3e poging | +0.0 ⭐ |
| Tijd verstreken (auto-submit) | Telt als poging, geen sterren voor die poging |

**Snelheidsbonus:** Wordt getoond in feedback ("Razendsnelle boeking! 🏃") maar telt niet mee voor eindsterren. Dit houdt de focus op correctheid.

### 8.6 Toegankelijkheidsoptie

Voor studenten met extra tijdsbehoefte (bijv. dyslexie) kan een **ontspannen modus** worden geactiveerd:

| Instelling | Standaard | Ontspannen modus |
|------------|-----------|------------------|
| Transactie 1-2 | 3:00 min | 5:00 min |
| Transactie 3-4 | 2:00 min | 4:00 min |
| Transactie 5 | 1:00 min | 2:00 min |
| Factor | 1x | ~1.75x |

Activering via:
- Instelling in gebruikersprofiel (LMS-gekoppeld)
- Docent kan per student inschakelen
- Optioneel: zelf te activeren met melding "Dit wordt geregistreerd"

### 8.7 Implementatie Timer

```typescript
interface TimerConfig {
  transactionTimeLimits: Record<number, number>; // transactie nr -> seconden
  warningThreshold: number; // seconden, standaard 30
  criticalThreshold: number; // seconden, standaard 10
  relaxedMode: boolean;
  relaxedMultiplier: number; // standaard 1.75
}

const defaultTimerConfig: TimerConfig = {
  transactionTimeLimits: {
    1: 180, // 3:00
    2: 180, // 3:00
    3: 120, // 2:00
    4: 120, // 2:00
    5: 60,  // 1:00
    6: 0,   // Geen limiet (eindcontrole)
  },
  warningThreshold: 30,
  criticalThreshold: 10,
  relaxedMode: false,
  relaxedMultiplier: 1.75,
};

function getTimeLimit(transactionNumber: number, config: TimerConfig): number {
  const baseTime = config.transactionTimeLimits[transactionNumber] || 120;
  return config.relaxedMode 
    ? Math.round(baseTime * config.relaxedMultiplier) 
    : baseTime;
}

function handleTimeExpired(currentEntry: JournalEntry[]): void {
  // Auto-submit wat de student heeft ingevuld
  if (hasAnyInput(currentEntry)) {
    submitAnswer(currentEntry); // Wordt gevalideerd als normaal antwoord
  } else {
    // Leeg formulier = automatisch fout
    showFeedback({
      correct: false,
      message: "De tijd is om! Laten we kijken wat het antwoord was.",
      showHint: true,
    });
    incrementAttempts();
  }
}
```

---

## 9. User Interface Design

### 7.1 Design Principles

| Principe | Toepassing |
|----------|------------|
| **Familiar** | Chat-interface zoals WhatsApp/iMessage |
| **Focused** | Één transactie tegelijk, geen afleiding |
| **Friendly** | Warme kleuren, emoji's, informele toon |
| **Forgiving** | Fouten zijn leermomenten, geen straffen |

### 7.2 Kleurenpalet

| Element | Kleur | Hex |
|---------|-------|-----|
| Primary (FreshBites brand) | Oranje | #FF6B35 |
| Secondary | Donkergroen | #2D5A3D |
| Background chat | Lichtgrijs | #F5F5F5 |
| Bericht ontvangen | Wit | #FFFFFF |
| Correct feedback | Groen | #4CAF50 |
| Fout feedback | Rood | #F44336 |
| Hint | Blauw | #2196F3 |

### 7.3 Wireframes

#### Hoofdscherm

```
┌──────────────────────────────────────────────────────────────────────────┐
│  🚚 FreshBites Boekhouding                              ⭐⭐⭐☆☆  16:00  │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │  BERICHTEN                                                      ▼  │  │
│  ├────────────────────────────────────────────────────────────────────┤  │
│  │                                                                    │  │
│  │  👨‍🍳 Chef Mo                                              08:32   │  │
│  │  ┌──────────────────────────────────────────────────────────────┐  │  │
│  │  │ Hey! Net €400 aan verse ingrediënten gekocht bij de          │  │  │
│  │  │ groothandel. Heb contant betaald. Kun je dit boeken? 🥬🍅    │  │  │
│  │  │                                                              │  │  │
│  │  │ 📎 Kassabon_groothandel.pdf                                  │  │  │
│  │  └──────────────────────────────────────────────────────────────┘  │  │
│  │                                                                    │  │
│  │  ✓ Geboekt                                                        │  │
│  │                                                                    │  │
│  │  👩‍💼 Fatima                                                09:15   │  │
│  │  ┌──────────────────────────────────────────────────────────────┐  │  │
│  │  │ Goed nieuws! We hebben net een cateringopdracht verkocht...  │  │  │
│  │  └──────────────────────────────────────────────────────────────┘  │  │
│  │                                                                    │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │  JOUW JOURNAALPOST                                                 │  │
│  ├────────────────────────────────────────────────────────────────────┤  │
│  │                                                                    │  │
│  │   Rekening                      Debet           Credit             │  │
│  │   ┌────────────────────────┐   ┌──────────┐   ┌──────────┐         │  │
│  │   │ ▼ Selecteer rekening   │   │ €        │   │ €        │         │  │
│  │   └────────────────────────┘   └──────────┘   └──────────┘         │  │
│  │   ┌────────────────────────┐   ┌──────────┐   ┌──────────┐         │  │
│  │   │ ▼ Selecteer rekening   │   │ €        │   │ €        │         │  │
│  │   └────────────────────────┘   └──────────┘   └──────────┘         │  │
│  │                                                                    │  │
│  │   [+ Regel toevoegen]                                              │  │
│  │                                                                    │  │
│  │   ─────────────────────────────────────────────────────────────    │  │
│  │   Totaal                        € 0,00         € 0,00              │  │
│  │                                 ⚖️ Niet in balans                  │  │
│  │                                                                    │  │
│  │   ┌─────────────┐   ┌─────────────────────────────────────────┐    │  │
│  │   │  💡 HINT    │   │           ✓ BOEKEN                      │    │  │
│  │   └─────────────┘   └─────────────────────────────────────────┘    │  │
│  │                                                                    │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  Transactie 2 van 6                                    [━━━━░░░░░░] 33%  │
└──────────────────────────────────────────────────────────────────────────┘
```

#### Feedback Modal (Correct)

```
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│                         ✅                                     │
│                                                                │
│                  Goed geboekt!                                 │
│                                                                │
│   ┌──────────────────────────────────────────────────────┐     │
│   │  👨‍🍳 Chef Mo:                                         │     │
│   │  "Top, dan weet ik dat de administratie klopt         │     │
│   │   als ik boodschappen doe!" 👍                        │     │
│   └──────────────────────────────────────────────────────┘     │
│                                                                │
│                      +1 ⭐ verdiend!                           │
│                                                                │
│            ┌─────────────────────────────┐                     │
│            │    VOLGENDE BERICHT →       │                     │
│            └─────────────────────────────┘                     │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

#### Feedback Modal (Fout)

```
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│                         ❌                                     │
│                                                                │
│              Dat klopt nog niet helemaal                       │
│                                                                │
│   ┌──────────────────────────────────────────────────────┐     │
│   │  💡 Hint:                                             │     │
│   │  Je koopt iets (voorraad neemt toe) en betaalt        │     │
│   │  contant (kas neemt af). Welke kant is debet,         │     │
│   │  welke credit?                                        │     │
│   └──────────────────────────────────────────────────────┘     │
│                                                                │
│                 Poging 1 van 3                                 │
│                                                                │
│   ┌─────────────────────┐   ┌─────────────────────┐            │
│   │   TOON UITWERKING   │   │   OPNIEUW PROBEREN  │            │
│   └─────────────────────┘   └─────────────────────┘            │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

#### Eindscherm

```
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│                    🚚 FreshBites                               │
│                                                                │
│                  Dag voltooid! 🎉                              │
│                                                                │
│   ┌──────────────────────────────────────────────────────┐     │
│   │                                                      │     │
│   │              ⭐⭐⭐⭐☆                                │     │
│   │                                                      │     │
│   │        Je hebt 4 van de 5 sterren behaald!          │     │
│   │                                                      │     │
│   └──────────────────────────────────────────────────────┘     │
│                                                                │
│   ┌──────────────────────────────────────────────────────┐     │
│   │  📊 Jouw resultaten                                  │     │
│   │  ─────────────────────────────────────────────────   │     │
│   │  Transacties correct:     5 / 6                      │     │
│   │  Eerste poging correct:   4 / 6                      │     │
│   │  Hints gebruikt:          1                          │     │
│   │  Totale tijd:             14:32                      │     │
│   └──────────────────────────────────────────────────────┘     │
│                                                                │
│   ┌──────────────────────────────────────────────────────┐     │
│   │  💬 Fatima:                                          │     │
│   │  "Goed gedaan! Dankzij jou is de administratie       │     │
│   │   van FreshBites weer helemaal op orde."             │     │
│   └──────────────────────────────────────────────────────┘     │
│                                                                │
│   ┌─────────────────┐   ┌─────────────────────────────┐        │
│   │  OPNIEUW SPELEN │   │  BEKIJK ALLE JOURNAALPOSTEN │        │
│   └─────────────────┘   └─────────────────────────────┘        │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## 8. Technische Architectuur

### 8.1 Tech Stack (aanbevolen)

| Laag | Technologie | Reden |
|------|-------------|-------|
| Frontend | React + TypeScript | Component-based, type safety |
| Styling | Tailwind CSS | Snelle development, responsive |
| State | Zustand of Context API | Lightweight voor deze scope |
| Backend | Geen (v1.0) / Firebase (v2.0) | Serverless, snelle setup |
| Hosting | Vercel of Netlify | Gratis tier, eenvoudige deploys |
| LMS integratie | LTI 1.3 (v2.0) | Standaard voor Canvas/Brightspace |

### 8.2 Data Model

```typescript
// Kernentiteiten

interface Simulation {
  id: string;
  title: string;
  description: string;
  seed: string; // Voor reproduceerbaarheid
  transactionPools: TransactionPool[];
  characters: Character[];
}

interface TransactionPool {
  id: string;
  timeSlot: string; // "08:30", "09:15", etc.
  templates: TransactionTemplate[];
}

interface TransactionTemplate {
  id: string;
  sender: Character;
  messageTemplate: string; // "Inkoop voor €{amount}, betaald €{partial} contant"
  attachment?: Attachment;
  amountRange: AmountRange;
  partialPaymentRange?: AmountRange; // Voor deelbetalingen
  correctAnswerTemplate: JournalEntryTemplate[];
  hints: string[];
  feedbackCorrect: Feedback;
  feedbackIncorrect: Feedback;
}

interface AmountRange {
  min: number;
  max: number;
  step: number;
}

interface JournalEntryTemplate {
  account: Account;
  debitFormula: string | null;  // "amount", "partial", "amount - partial", null
  creditFormula: string | null;
}

// Gegenereerde instantie voor een specifieke student
interface GeneratedTransaction {
  id: string;
  templateId: string;
  time: string;
  sender: Character;
  message: string; // Template met ingevulde bedragen
  attachment?: Attachment;
  generatedAmounts: {
    amount: number;
    partial?: number;
  };
  correctAnswer: JournalEntry[]; // Berekend uit template + bedragen
  hints: string[];
  feedbackCorrect: Feedback;
  feedbackIncorrect: Feedback;
}

interface JournalEntry {
  account: Account;
  debit: number | null;
  credit: number | null;
}

interface Account {
  id: string;
  name: string; // "Voorraad", "Kas", etc.
  type: 'activa' | 'passiva' | 'kosten' | 'opbrengsten';
}

interface Character {
  id: string;
  name: string;
  role: string;
  avatar: string; // emoji of image URL
  style: 'informal' | 'formal' | 'neutral';
}

interface Attachment {
  type: 'pdf' | 'image';
  urlTemplate: string; // Kan dynamisch gegenereerd worden
  name: string;
}

interface Feedback {
  message: string;
  characterQuote?: string;
}

// Gebruikersvoortgang

interface UserProgress {
  odataId: string;
  seed: string; // Opslaan voor reproduceerbaarheid
  generatedTransactions: GeneratedTransaction[]; // De specifieke set voor deze student
  currentTransaction: number;
  stars: number;
  attempts: Record<string, number>; // transactionId -> attempts
  hintsUsed: Record<string, boolean>;
  timeExpired: Record<string, boolean>; // transactionId -> true als tijd verstreek
  timeRemaining: Record<string, number>; // transactionId -> seconden over bij submit
  relaxedMode: boolean; // Toegankelijkheidsoptie
  startTime: Date;
  completedAt?: Date;
}
```

### 8.3 Component Architectuur

```
App
├── WelcomeScreen
├── SimulationScreen
│   ├── Header
│   │   ├── Logo
│   │   ├── StarRating
│   │   └── Clock
│   ├── MessageList
│   │   ├── Message
│   │   │   ├── Avatar
│   │   │   ├── MessageBubble
│   │   │   └── Attachment
│   │   └── CompletedBadge
│   ├── JournalTable
│   │   ├── JournalRow
│   │   │   ├── AccountDropdown
│   │   │   ├── DebitInput
│   │   │   └── CreditInput
│   │   ├── AddRowButton
│   │   └── BalanceIndicator
│   ├── ActionBar
│   │   ├── HintButton
│   │   └── SubmitButton
│   └── ProgressBar
├── FeedbackModal
│   ├── CorrectFeedback
│   └── IncorrectFeedback
├── AttachmentModal
└── EndScreen
    ├── StarSummary
    ├── Statistics
    └── ActionButtons
```

---

## 9. Validatielogica

### 9.1 Journaalpost Validatie

```typescript
function validateJournalEntry(
  userEntry: JournalEntry[],
  correctEntry: JournalEntry[]
): ValidationResult {
  
  // Stap 1: Check balans
  const totalDebit = sum(userEntry.map(e => e.debit || 0));
  const totalCredit = sum(userEntry.map(e => e.credit || 0));
  
  if (totalDebit !== totalCredit) {
    return { valid: false, error: 'NOT_BALANCED' };
  }
  
  // Stap 2: Check of alle correcte regels aanwezig zijn
  for (const correct of correctEntry) {
    const match = userEntry.find(u => 
      u.account.id === correct.account.id &&
      u.debit === correct.debit &&
      u.credit === correct.credit
    );
    
    if (!match) {
      return { valid: false, error: 'INCORRECT_ENTRY' };
    }
  }
  
  // Stap 3: Check of er geen extra regels zijn
  if (userEntry.length !== correctEntry.length) {
    return { valid: false, error: 'EXTRA_ENTRIES' };
  }
  
  return { valid: true };
}
```

### 9.2 Hint Systeem

| Niveau | Trigger | Inhoud |
|--------|---------|--------|
| 1 | Na 1e fout | Algemene hint over transactietype |
| 2 | Na 2e fout | Specifieke rekeningen genoemd |
| 3 | Na 3e fout | Volledige uitwerking getoond |

---

## 10. Toegankelijkheid (a11y)

| Requirement | Implementatie |
|-------------|---------------|
| Keyboard navigatie | Tab door alle interactieve elementen |
| Screen reader | ARIA labels op alle componenten |
| Kleurcontrast | WCAG AA minimaal (4.5:1) |
| Focus indicators | Zichtbare focus ring |
| Foutmeldingen | Gekoppeld aan invoervelden via aria-describedby |

---

## 11. Testing Strategie

| Type | Scope | Tools |
|------|-------|-------|
| Unit tests | Validatielogica, puntentelling | Jest |
| Component tests | UI componenten | React Testing Library |
| E2E tests | Volledige user flows | Playwright |
| Usability tests | 5 studenten, think-aloud | Handmatig |

### 12.1 Kritieke Test Cases

| ID | Scenario | Verwacht resultaat |
|----|----------|-------------------|
| TC-01 | Correcte journaalpost eerste poging | +1 ster, volgende bericht |
| TC-02 | Fout antwoord, dan correct | +0.5 ster, volgende bericht |
| TC-03 | 3x fout | Uitwerking getoond, 0 sterren, volgende bericht |
| TC-04 | Debet ≠ Credit bij indienen | Submit knop disabled |
| TC-05 | Hint gebruikt | -0.25 ster potentieel |
| TC-06 | Alle 5 transacties correct eerste poging | 5 sterren, speciale boodschap |
| TC-07 | Twee studenten starten simulatie | Verschillende transacties en/of bedragen |
| TC-08 | Zelfde student herstart met zelfde seed | Identieke transacties en bedragen |
| TC-09 | Bedrag randomisatie binnen grenzen | Alle bedragen vallen binnen gedefinieerde min/max |
| TC-10 | Deelbetaling berekening | Contant bedrag is correct percentage van totaal |
| TC-11 | Timer bereikt 30 seconden | Timer kleurt oranje, pulse animatie start |
| TC-12 | Timer bereikt 10 seconden | Timer kleurt rood, snellere pulse |
| TC-13 | Tijd verstreken met ingevuld formulier | Auto-submit, antwoord wordt gevalideerd |
| TC-14 | Tijd verstreken met leeg formulier | Foutmelding, hint getoond, +1 poging |
| TC-15 | Transactie 1 timer | Start op 3:00 |
| TC-16 | Transactie 5 timer | Start op 1:00 |
| TC-17 | Ontspannen modus actief | Tijden zijn ~1.75x langer |
| TC-18 | Transactie 6 (eindcontrole) | Geen timer zichtbaar |
| TC-19 | Oefenfase: een post drie keer aantikken | Stand wisselt niks → debet → credit → niks |
| TC-20 | Oefenfase: alleen posten op debet gezet | „Controleer” uitgeschakeld, uitleg zichtbaar |
| TC-21 | Oefenopgave in één keer goed | Balans toont oud → nieuw, totalen gelijk, journaalpost getoond |
| TC-22 | Oefenopgave twee keer fout | Foute posten gemarkeerd; „Er mist nog een post” als dat zo is; hint 2 |
| TC-23 | Oefenopgave drie keer fout | Uitwerking getoond, „Volgende” beschikbaar |
| TC-24 | Opgave O7 met Resultaat vandaag in plaats van Eigen vermogen | Fout; hint 1 gaat over „geen resultaat” |
| TC-25 | Oefenfase halverwege gesloten en weer geopend | Welkomstscherm toont „Verder met oefenen”; die knop gaat naar dezelfde opgave |
| TC-26 | Laatste transactie van de werkdag afgerond | Dagafsluiting vóór het eindscherm |
| TC-27 | Dagafsluiting | Resultaat in de resultatenrekening = Resultaat vandaag op de balans; activa = passiva |
| TC-28 | Elke combinatie van transacties en bedragen in de werkdag | Geen balanspost negatief, behalve Resultaat vandaag |
| TC-29 | Oefenset: bericht en bijlage | Bericht noemt dezelfde bedragen als de bijlage |
| TC-30 | Oefenset doorlopen vanaf de beginbalans | Balans na O7 gelijk aan de tabel in §6.3 |
| TC-31 | Laatste transactie van de werkdag drie keer fout | Uitwerking getoond, 0 sterren, daarna de dagafsluiting |
| TC-32 | Werkdag halverwege gesloten en weer geopend | Welkomstscherm toont „Verder met je werkdag”; die knop gaat naar dezelfde transactie (US-30) |

---

## 12. Roadmap & Fasering

### 12.1 MVP (v1.0) - 6 weken

| Week | Deliverable |
|------|-------------|
| 1-2 | UI componenten, design system |
| 3-4 | Core gameplay loop, validatielogica |
| 5 | Content integratie (6 transacties) |
| 6 | Testing, bugfixes, pilot met 1 klas |

### 12.2 v1.1 - 2 weken na MVP

- Responsive design (tablet/mobile)
- Verbeterde animaties
- Extra hints op basis van pilot feedback

### 12.3 v2.0 - Q2 2025

- Docent dashboard
- LMS integratie (LTI)
- Meerdere casussen (template systeem)
- Resultaten opslaan (Firebase)

### 12.4 v1.2: Oefenfase en dagafsluiting

Voorgestelde volgorde. Elke stap is los te testen en kan live voordat de volgende begint.

1. **Beginbalans en balansmodel** (§5.7): balansposten, de rekening Eigen vermogen, en de test dat geen post negatief wordt (TC-28). Voor de student verandert er nog niets.
2. **Dagafsluiting** (§5.6, US-26): resultatenrekening en eindbalans vóór het eindscherm. Dit is het kleinste stuk dat LU1 zichtbaar maakt. **Eerst een bestaande fout herstellen:** na drie foute pogingen rondt de werkdag de transactie nu niet af (TC-03 faalt). De student blijft op dezelfde transactie staan, en na de laatste transactie komt de dag nooit bij het eindscherm. Zonder die reparatie is de dagafsluiting onbereikbaar (TC-31).
3. **Oefenfase** (§5.5, US-18 en US-20 tot en met US-25): de oefenset, het oefenscherm, controle en feedback, voortgang.
4. **Introductie en spiekbrief** (§5.5.2, US-19).
5. **Should en Could:** werkdag hervatten (US-30), grootboekkaart (US-27), startlink voor het college (US-28), balansregel in de feedback van de werkdag (US-29).

Begin vanaf `origin/main`: het Playwright-project voor 360 en 390 px (PR #4) staat daar.

---

## 13. Risico's & Mitigaties

| Risico | Impact | Kans | Mitigatie |
|--------|--------|------|-----------|
| Studenten vinden het te makkelijk | Laag leereffect | Medium | Niveau 2 met complexere transacties |
| Technische problemen tijdens college | Frustratie | Laag | Offline fallback, printbare versie |
| Docenten adopteren het niet | Lage usage | Medium | Train-the-trainer sessies |
| Content fouten in transacties | Verkeerd leren | Laag | Peer review door 2 docenten |
| De oefenfase past niet in het college van week 6 (12 minuten voor de werkdag) | Minder tijd voor de werkdag | Hoog | De oefenfase is los te starten (US-28); de docent kiest per college wat in de zaal gebeurt en wat thuis; duur meten in de pilot |
| Studenten raden door te blijven tikken | Geen begrip, wel „goed” | Medium | „Controleer” pas bij minstens één debet en één credit; aanwijzing per post pas na de tweede fout; de uitwerking legt uit |
| Resultaat vandaag en Eigen vermogen lopen door elkaar | Verkeerd beeld van winst | Medium | Kaart 3 van de introductie; opgave O7 als contrast; één zin uitleg in de feedback |
| De dagafsluiting toont winst zonder inkoopwaarde | Winst lijkt hoger dan hij is | Laag | Voetnoot over het verbruik van de voorraad (§5.6.2) |

---

## 14. Open Vragen

| # | Vraag | Eigenaar | Deadline |
|---|-------|----------|----------|
| 1 | Integratie met Edstack of standalone? | Product Owner | Week 1 |
| 2 | Moeten resultaten worden opgeslagen? | Docent | Week 2 |
| 3 | Welke bijlagen (echte facturen of fictief)? | Content | Week 3 |
| 4 | Is er budget voor custom illustraties? | Design | Week 1 |
| 5 | Moet docent randomisatie kunnen uitschakelen voor klassikale bespreking? | Product Owner | Week 2 |
| 6 | Willen we een "oefenmodus" (altijd dezelfde opgaven) naast "toetsmodus" (random)? *Beantwoord in documentversie 1.1: de oefenfase heeft vaste opgaven, de werkdag blijft gerandomiseerd (§5.5).* | Docent | Week 2 |
| 7 | Hoe wordt ontspannen modus (extra tijd) geactiveerd? Via LMS, docent, of zelf? | Product Owner | Week 2 |
| 8 | Moet tijd-op situatie tellen als volledige poging of halve poging? | Docent | Week 3 |
| 9 | Hoeveel tijd krijgt de oefenfase in het college van week 6, en gaat de werkdag dan (deels) naar huis? | Docent | Vóór het college van week 6 |
| 10 | Laat de dagafsluiting de student eerst iets voorspellen (bijvoorbeeld „Wat is het resultaat van vandaag?”) voordat de bedragen verschijnen? *Beantwoord in documentversie 1.1: niet in v1.2. Het scherm bestaat uit losse onderdelen, zodat een voorspelstap later vóór de bedragen kan (§5.6.1).* | Docent | v1.2 |
| 11 | Ziet de student de soort mutatie (activaruil, balansverlenging, balansverkorting), bijvoorbeeld in de feedback, of blijft die achter de schermen? | Docent | v1.2 |
| 12 | Wanneer is het college van week 6, en wat moet daarvoor minimaal live staan? | Docent | Zo snel mogelijk |

---

## 15. Appendix

### 15.1 Rekeningenschema FreshBites

| Rekening | Type | Debet = | Credit = | Balanspost (oefenfase, dagafsluiting) | In keuzelijst werkdag |
|----------|------|---------|----------|---------------------------------------|-----------------------|
| Kas | Activa | Toename | Afname | Kas | Ja |
| Bank | Activa | Toename | Afname | Bank | Ja |
| Debiteuren | Activa | Toename | Afname | Debiteuren | Ja |
| Voorraad | Activa | Toename | Afname | Voorraad | Ja |
| Inventaris | Activa | Toename | Afname | Inventaris | Ja |
| Eigen vermogen *(nieuw in v1.2)* | Eigen vermogen | Afname | Toename | Eigen vermogen | Nee |
| Crediteuren | Passiva | Afname | Toename | Crediteuren | Ja |
| Te verrekenen BTW | Passiva | Afname (btw op inkoop) | Toename (btw op verkoop) | Te verrekenen BTW | Ja |
| Omzet | Opbrengsten | - | Toename | Resultaat vandaag | Ja |
| Inkoopwaarde | Kosten | Toename | - | Resultaat vandaag | Ja |
| Huurkosten | Kosten | Toename | - | Resultaat vandaag | Ja |
| Loonkosten | Kosten | Toename | - | Resultaat vandaag | Ja |
| Overige kosten | Kosten | Toename | - | Resultaat vandaag | Ja |
| Afschrijvingskosten | Kosten | Toename | - | Resultaat vandaag | Ja |

„Resultaat vandaag” is geen rekening. Het is de balansregel waarin alle opbrengst- en kostenrekeningen samenkomen (§5.7).

### 15.2 Referenties

- Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal Experience
- Kapp, K. (2012). The Gamification of Learning and Instruction
- P2 Week 6 Financieel Management II - Cursusmateriaal
- Wikipedia, *Dubbel boekhouden*, https://nl.wikipedia.org/wiki/Dubbel_boekhouden (geraadpleegd op 13 december 2026). Bron voor de zes boekhoudregels (§5.5.2) en voor opbrengsten en kosten als hulprekeningen van het eigen vermogen.
