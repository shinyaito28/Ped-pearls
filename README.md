# Ped Pearls

Pediatric anesthesia bedside reference & calculator. Built for the small group of clinicians using it during cases — focused on getting the **right dose, fast**, with the right age caveats.

Live: <https://shinyaito28.github.io/Ped-pearls/>
Source-of-truth: Nationwide Children's Hospital *Pediatric Anesthesia Pearls* 2021 (M. Corridore, S. Lynch). Original card photographs are kept in `original_pictures/` for traceability.

---

## What's inside

- **Crisis tab** — PALS/code drug doses, MH 7-step protocol with patient-specific quick doses, electrical counter shock J calculator, MHAUS hotline.
- **Fluids tab** — 4-2-1 maintenance, TBV factor by age stratum, ABL formula, blood/colloid products, hypertonic saline, and an **OR Tracker** for cumulative EBL/IVF/UOP with ABL alarm.
- **Airway tab** — ETT/LMA/blade by age & weight, OLV recommendation, intravascular catheter sizes, and the DAS/APA Pediatric Difficult Airway algorithm with patient-specific FONA recommendations.
- **Sedation tab** — All routes (IV, IM, oral, rectal, intranasal) for ketamine / midazolam / dex / etc., plus the Ketazolam PO mix calculator.
- **Regional tab** — Caudal/spinal/penile/extremity volumes, epidural test dose & infusion rates, max LA doses for lido / bupi / ropi / **chloroprocaine**, block adjuncts.
- **Physio tab** — Hyperkalemia / hypoglycemia / acidosis correction calculators, vital sign limits by age.
- **Drugs tab** — 169 drug entries with **age-rule badges** (NEONATE / CAUTION / NOT FOR THIS AGE / ADULT-FIXED) and an **Infusion Calculator** with 30 standard concentration presets.
- **Workflow tab** — NPO interval tracker, Pre-op assessment (ASA-PS / POVOC / Cormack-Lehane) with handoff summary copy, IE Prophylaxis, Standard Cart contents, external resources.

Global search: **Cmd/Ctrl + K** — fuzzy search across drugs, sedation routes, and sections.
Theme: Auto / Light / Dark, optimised for low-light OR reading. iOS status bar follows the chosen theme.

---

## Working with v0.6.3

**Liver** opens an index call reference with the Blood Bank and STAT lab extensions first. OR prep, Drugs & labs and Intra-op are read-only guides. Earlier preparation marks remain available as history if an old case is resumed. The guide uses the May 4, 2021 NCH document with separately marked teaching-slide examples. Confirm current institutional instructions and product availability. No weight-tier orders are generated. The two source files are kept outside the application.

**Liver → Doses** uses the weight in the patient bar, including an estimate. Estimated values are marked beside the ranges and single-dose results. The transplant protocol takes precedence for the same indication. Where it gives no induction dose, the calculator names the matching IV entry from Drugs. For newborns and premature infants, these are general weight conversions without gestational adjustment. Verify maturity, age, weight, indication, orders, final concentration and device graduations independently. Entered doses and concentrations clear when patient details change or you leave Liver.

**Crisis** filters the same seven emergency groups. Search for ROTEM to open the bilingual trace lesson. The cardiac calculator and its original Japanese teaching panel remain in Cardiac.

This local build awaits clinical review. Verify all calculations independently. The initial patient is an example with an estimated weight. Use **Profiles → New case** before entering a new case. Enter the maternal weight separately in the emergency cesarean card.

Saved profiles remain in this browser until individually deleted. Older profiles require weight re-entry. Edited Hb values, OR entries and checklists are kept together in the current tab. Confirm resumption on reload or start a new case to clear them. Older local logs are excluded and can be deleted explicitly under Profiles. Do not enter patient identifiers. Browser storage is unsuitable for permanent records.

## Local development

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint
npm test
npm run test:watch
npm run build
npm run preview
```

Stack: React 18 + Vite 5 + Tailwind 3 + vite-plugin-pwa. Tests use vitest + @testing-library/react.

---

## Contributing / changing doses

> 🟥 **Do not change a dose without a source.** Cite either:
> - one of the photographs in `original_pictures/IMG_006X.HEIC` (preferred, this is our canonical reference), or
> - a peer-reviewed pediatric anesthesia source.

Workflow:

1. Branch off `main`: `git checkout -b fix/calcium-gluc-dose`
2. Make changes — most dose data lives in [src/data/drugs.js](src/data/drugs.js), age rules in `ageRules: [...]`.
3. Run `npm test` and `npm run build` locally.
4. Open a PR. The template (`.github/PULL_REQUEST_TEMPLATE.md`) asks you to cite the source image.
5. CI (`.github/workflows/ci.yml`) will lint, test and build.
6. Merge to `main` → GitHub Actions auto-deploys to Pages (`.github/workflows/deploy.yml`).

---

## Project layout

```
src/
  components/   — All cards (FluidCard, AirwayCard, EmergencyCard, …) + Layout, ThemeToggle, GlobalSearch
  hooks/        — useFluidCalc, useAirwayCalc, useRegionalCalc, useDrugList (age rules), useTheme
  context/      — PatientContext (CDC weight chart, age, sex, preemie)
  data/         — drugs.js, sedation.js, mh_protocol.js, ie_prophylaxis.js, infusion_presets.js, …
  utils/        — calc.js (dose parser/formatter shared across hooks)
tests/          — vitest unit tests (calc, hooks, infusion math, age-rule contraindications)
.github/        — deploy.yml, ci.yml, PULL_REQUEST_TEMPLATE.md
original_pictures/ — Canonical reference card photographs (IMG_0061-0068.HEIC)
```

---

## Disclaimer

This app is a **reference aid**, not a substitute for clinical judgement. Always verify doses, especially for unfamiliar drugs, neonates, and emergency drugs. Maintained for personal & limited clinical use.
