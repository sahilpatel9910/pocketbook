# Contributing to Pocketbook

Thanks for helping. Pocketbook is deliberately small: one HTML page for the interface, a tiny Electron shell, and a SQLite file for data. Please keep it that way — no frameworks, no build step, no network calls.

## Getting started

```bash
git clone https://github.com/sahilpatel9910/pocketbook.git
cd pocketbook
npm install
npm start
```

Run the database test with `npm run test:store`.

## Where things live

| File | What it does |
|---|---|
| `app/index.html` | The whole interface: screens, charts, add panel, PDF/CSV import and categorising |
| `app/main.js` | Electron main process: window, menu, offline lock, database calls |
| `app/preload.js` | The only bridge between the page and the computer (load, save, show file) |
| `app/store.js` | SQLite schema, saving (atomic) and the daily backups |
| `app/vendor/` | Bundled PDF.js and sql.js |

## Good first contributions

- **A bank statement layout that doesn't import well.** Open an issue with a few lines of the statement *with names, account numbers and amounts changed*. Never attach a real statement.
- **Merchant keywords.** Add shops to the `KW` list in `app/index.html` so they're categorised automatically.
- **New currencies or locales.** Amounts are formatted with `Intl.NumberFormat('en-AU', AUD)` today.

## Rules of thumb

- Nothing may leave the user's computer. `main.js` blocks all web requests; don't work around it.
- Treat anything read from a file (statement text, CSV cells, backup JSON) as untrusted: set it with `textContent` or escape it before it goes into HTML.
- Keep the database backward compatible: add columns or tables, don't rename them.
