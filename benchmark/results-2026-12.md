# Recorded Local Benchmark Results (December 2026)

> Executed locally in Node.js (Vitest/Vite SSR runtime) using ParityPDF's deterministic auditor (`pdfjs-dist` + `@cantoo/pdf-lib`) against all 15 synthetic fixtures generated in `fixtures/`.

| Fixture | Size | Classification | Score | Quick-Fix Eligible | Safety Skip Reasons | Failed Checks | Advisory Warnings | Audit Time |
| :--- | ---: | :--- | ---: | :---: | :--- | :--- | :--- | ---: |
| `01-tagged-valid-ua.pdf` | 3873 B | `tagged_pass` | 100 | No | None | None | None | 173 ms |
| `02-untagged-searchable.pdf` | 836 B | `untagged_searchable` | 35 | Yes | None | tagged_pdf, document_language, document_title, font_embedding | pdfua_identifier | 2 ms |
| `03-scanned-image-only.pdf` | 802 B | `scanned_no_ocr` | 9 | Yes | None | tagged_pdf, scanned_ocr, document_language, document_title, figure_alt_text | pdfua_identifier | 2 ms |
| `04-invalid-lang-bcp47.pdf` | 3873 B | `tagged_partial` | 91 | Yes | None | document_language | pdfua_identifier | 3 ms |
| `05-title-filename-no-xmp.pdf` | 3677 B | `tagged_partial` | 91 | Yes | None | document_title | pdfua_identifier | 4 ms |
| `06-missing-displaydoctitle.pdf` | 3782 B | `tagged_partial` | 91 | Yes | None | document_title | pdfua_identifier | 2 ms |
| `07-heading-skip-h1-to-h3.pdf` | 3873 B | `tagged_partial` | 89 | No | None | heading_hierarchy | pdfua_identifier | 2 ms |
| `08-multiple-h1-warning.pdf` | 3873 B | `tagged_pass` | 95 | No | None | None | heading_hierarchy | 2 ms |
| `09-figure-missing-alt.pdf` | 3823 B | `tagged_partial` | 89 | No | None | figure_alt_text | pdfua_identifier | 2 ms |
| `10-table-missing-th-scope.pdf` | 3795 B | `tagged_partial` | 91 | No | None | table_headers | pdfua_identifier | 2 ms |
| `11-link-missing-structparent.pdf` | 3621 B | `tagged_partial` | 93 | No | None | links_annotations | pdfua_identifier | 3 ms |
| `12-missing-page-tabs-s.pdf` | 3873 B | `tagged_partial` | 95 | Yes | None | page_tab_order | pdfua_identifier | 2 ms |
| `13-digitally-signed-skip.pdf` | 1142 B | `untagged_searchable` | 41 | No | digitally_signed | tagged_pdf, document_language, document_title, font_embedding | pdfua_identifier | 1 ms |
| `14-owner-encrypted-no-a11y-skip.pdf` | 1567 B | `untagged_searchable` | 27 | No | encrypted | tagged_pdf, document_language, document_title, accessibility_permissions, font_embedding | pdfua_identifier | 74 ms |
| `15-dynamic-xfa-skip.pdf` | 960 B | `untagged_searchable` | 35 | No | xfa_form | tagged_pdf, document_language, document_title, font_embedding | pdfua_identifier | 1 ms |
