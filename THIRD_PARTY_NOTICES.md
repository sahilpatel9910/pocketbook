# Third-party software

Pocketbook bundles these open-source components in `app/vendor` and `app/fonts` so it can run without an internet connection.

| Component | Version | License | Used for |
|---|---|---|---|
| [PDF.js](https://github.com/mozilla/pdf.js) (pdf.min.js, pdf.worker.min.js) | 3.11.174 | Apache License 2.0 | Reading text from PDF bank statements |
| [sql.js](https://github.com/sql-js/sql.js) (sql-wasm.js, sql-wasm.wasm) — SQLite compiled to WebAssembly | 1.17.0 | MIT (SQLite itself is public domain) | The local SQLite database |
| [Inter](https://github.com/rsms/inter) font, via Fontsource 5.3.0 | — | SIL Open Font License 1.1 | Body text |
| [Outfit](https://github.com/Outfitio/Outfit-Fonts) font, via Fontsource 5.3.0 | — | SIL Open Font License 1.1 | Headings and figures |
| [Electron](https://github.com/electron/electron) | 38 | MIT | Desktop app shell (not committed; installed by npm) |

The full license texts are available at each project's link above.
