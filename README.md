# PDF Accessibility Test Fixtures (`@paritypdf/pdf-accessibility-fixtures`)

[![Verify PDF Accessibility Fixtures](https://github.com/paritypdf/pdf-accessibility-fixtures/actions/workflows/verify-fixtures.yml/badge.svg)](https://github.com/paritypdf/pdf-accessibility-fixtures/actions/workflows/verify-fixtures.yml)
[![GitHub Marketplace — ParityPDF Check](https://img.shields.io/badge/GitHub%20Marketplace-paritypdf--check-2563eb?logo=github)](https://github.com/marketplace/actions/paritypdf-check)

A clean, reproducible, MIT-licensed corpus of **15 synthetic PDFs** designed to test **PDF/UA-1 (ISO 14289-1)**, **WCAG 2.1 Level AA**, and **ADA Title II** automated accessibility checkers—including safe-skip edge cases (digitally signed, owner-encrypted, and dynamic XFA forms).

Maintained by **[ParityPDF](https://paritypdf.com/)** — the 100% browser-side, zero-upload bulk PDF/UA auditor, remediation budget estimator, and safe metadata Quick-Fix utility.

## Quickstart

```bash
npm install
npm run generate
```

This deterministically regenerates all 15 synthetic PDFs inside `fixtures/` using `@cantoo/pdf-lib` (`src/generators.mjs`).

## Included Fixtures (15 Cases)

| Fixture File | Category | Target Condition / Expected Signal |
| :--- | :--- | :--- |
| `fixtures/01-tagged-valid-ua.pdf` | Baseline Pass | Valid `StructTreeRoot`, `MarkInfo`, BCP 47 `/Lang`, synced `/Title` + XMP `dc:title` + `DisplayDocTitle`, `Figure` `/Alt`, `Table` `TH`+`Scope`, tagged `Link`, `/Tabs /S`, `pdfuaid:part=1` |
| `fixtures/02-untagged-searchable.pdf` | Untagged Searchable | Searchable text without `StructTreeRoot`, `MarkInfo`, `/Lang`, `/Title`, or embedded Standard 14 font |
| `fixtures/03-scanned-image-only.pdf` | Scanned Image-Only | Full-page image with zero extractable text (OCR required) |
| `fixtures/04-invalid-lang-bcp47.pdf` | Metadata `/Lang` | Malformed underscore language tag (`en_US` instead of BCP 47 `en-US`) |
| `fixtures/05-title-filename-no-xmp.pdf` | Title & XMP Sync | Raw filename `/Info /Title` (`report_final.pdf`) with missing XMP `dc:title` |
| `fixtures/06-missing-displaydoctitle.pdf` | ViewerPreferences | Synced `/Title` + XMP `dc:title`, but `DisplayDocTitle` is `false` |
| `fixtures/07-heading-skip-h1-to-h3.pdf` | Heading Hierarchy | Skipped heading level (`H1` -> `H3` without `H2`) |
| `fixtures/08-multiple-h1-warning.pdf` | Heading Advisory | Multiple `H1` tags (`WCAG` best-practice warning; valid in PDF/UA-1) |
| `fixtures/09-figure-missing-alt.pdf` | Figure Alt Text | `<Figure>` structure element with whitespace-only `/Alt` (`"   "`) |
| `fixtures/10-table-missing-th-scope.pdf` | Table Headers | `<Table>` with `<TR>/<TD>` and zero `<TH>` header cells |
| `fixtures/11-link-missing-structparent.pdf` | Links & Annotations | Visible `/Link` annotation lacking `<Link>` parent and `/Contents` |
| `fixtures/12-missing-page-tabs-s.pdf` | Page Tab Order | Annotated page using `/Tabs /R` instead of `/Tabs /S` |
| `fixtures/13-digitally-signed-skip.pdf` | Safety Skip (Signed) | `/SigFlags` + `/FT /Sig` + `/DocMDP` (must never be modified incrementally) |
| `fixtures/14-owner-encrypted-no-a11y-skip.pdf` | Safety Skip (Encrypted) | Owner-encrypted PDF with accessibility bit (`/P` bit 10) disabled |
| `fixtures/15-dynamic-xfa-skip.pdf` | Safety Skip (Dynamic XFA) | `/AcroForm /XFA` dynamic XML wrapper (must skip Quick-Fix) |

## Verify Automatically with `paritypdf-check` (CI/CD)

Run the read-only MIT CLI (`paritypdf-check`) locally or in GitHub Actions to assert exact parity across all 15 fixtures and `expected-results.json`:

```bash
npx github:paritypdf/paritypdf-check fixtures/ --verify-expected expected-results.json
```

Or use the GitHub Action `uses: paritypdf/paritypdf-check@v1` — see [`.github/workflows/verify-fixtures.yml`](./.github/workflows/verify-fixtures.yml) for the ready-to-use workflow.

## Test All 15 Files Zero-Upload in Your Browser

You can drag the entire `fixtures/` folder into **[ParityPDF](https://paritypdf.com/)** (even offline in Airplane Mode on macOS, Windows, Linux, or Chromebook) to inspect all 13 deterministic checks, Screen Reader Reading-Order Preview, and safe skip behavior.

- macOS / Chromebook alternative overview: [`https://paritypdf.com/pac-2024-mac-alternative/`](https://paritypdf.com/pac-2024-mac-alternative/)
- Public-sector VPAT 2.5 & HECVAT 4 kit: [`https://paritypdf.com/procurement/`](https://paritypdf.com/procurement/)
- Benchmark methodology & recorded local runs: [`benchmark/METHODOLOGY.md`](./benchmark/METHODOLOGY.md) and [`benchmark/results-2026-12.md`](./benchmark/results-2026-12.md)
