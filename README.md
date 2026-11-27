<p align="center">
  <img src="docs/icon.png" width="112" alt="Pocketbook icon">
</p>

<h1 align="center">Pocketbook</h1>

<p align="center">
  A private income and spending tracker that runs entirely on your computer.<br>
  No account, no cloud, no internet — your money data stays in one SQLite file you own.
</p>

<p align="center">
  <a href="../../releases/latest">Download</a> ·
  <a href="#features">Features</a> ·
  <a href="#install">Install</a> ·
  <a href="#build-from-source">Build from source</a> ·
  <a href="#how-it-works">How it works</a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="Pocketbook overview: money saved this month, income and spending, spending by category, budgets, daily spending and recent transactions">
</p>

---

## Why Pocketbook

Most budgeting apps want your bank login and keep your transactions on their servers. Pocketbook does the opposite:

- **Totally offline.** The app blocks every network request. It never phones home, has no analytics and needs no account.
- **Your data is a file.** Everything lives in a standard SQLite database you can back up, open in any SQLite tool, or delete.
- **Bank statements without bank logins.** Drop in the PDF or CSV your bank already gives you; Pocketbook reads it on your machine.
- **It asks instead of guessing.** When a line is ambiguous — a transfer between your own accounts, a payment to a person, an unknown shop — it asks you, and remembers your answer next time.

## Features

### See your month at a glance
How much you've saved, income and spending with the change from last month, savings rate, daily spend and days left. Step back through earlier months with the arrows.

| | |
|---|---|
| ![Overview in dark mode](docs/screenshots/overview-dark.png) | ![Transactions grouped by day](docs/screenshots/transactions.png) |
| **Dark mode** follows your system setting. | **Transactions** grouped by day, with search across every month and filters by type and category. |

### Charts that answer real questions
- **Where it went** — spending by category as a donut with amounts and percentages.
- **Day by day** — daily spending with your average marked (recurring bills are left out so rent doesn't drown everything).
- **Last six months** — income against spending with the net saved for each month.
- **Budgets** — a bar per category that turns orange when you go over.

### Three ways to add money in and out

| Quick add | Type it |
|---|---|
| ![Quick add panel with presets and categories](docs/screenshots/quick-add.png) | ![Typing several transactions in one line](docs/screenshots/type-it.png) |
| A big amount field, one-tap presets (coffee, lunch, groceries, fuel…), category chips, note, date and payment method. Typing a shop name like "Coles" picks the category for you. | Write it like a text message — `coffee 5.50, groceries 84 at Coles yesterday, got paid 3184` — and Pocketbook splits it into separate, categorised entries for you to check. |

### Import bank statements (PDF or CSV)

![Importing a PDF bank statement, with question cards for unclear lines](docs/screenshots/pdf-statement-import.png)

- Reads **PDF statements** from most Australian banks (and many others): dates, descriptions that wrap onto a second line, debit/credit columns, running balances, `CR`/`DR` markers and credit-card statements.
- Works out money in vs out from the Debit/Credit columns, or from how the running balance changes.
- Ignores opening/closing balances and totals.
- Reads **CSV exports** too, with or without a header row.
- Flags likely **duplicates** of things you've already entered and leaves them unticked.
- Puts a **question card** on anything unclear, with one-tap answers — including "Skip — don't count it" for transfers between your own accounts and credit-card repayments. Or tap *Use best guesses* to accept them all.
- **Learns**: your answers become rules, so the same kind of line is categorised automatically next time.

Scanned statements (a photo of paper, with no text in the PDF) can't be read — download the statement straight from your bank's app or website instead.

### Budgets, recurring bills and backups

![Budgets, recurring bills and the Your data card](docs/screenshots/budgets-and-bills.png)

- **Monthly budgets** per category, with progress for the month you're viewing.
- **Recurring bills and income** (rent, phone plan, subscriptions, salary) are added automatically on their day each month. Stopping one keeps its past months.
- **Backups**: a dated copy of the database is saved automatically every day you use the app (last 30 days kept), and you can export or import a JSON backup at any time — imports merge, so nothing is duplicated.

### Works at any size

<img src="docs/screenshots/narrow.png" width="260" alt="Pocketbook in a narrow window">

The layout reflows down to phone width.

## Install

Grab the latest build for your computer from the **[Releases page](../../releases/latest)**.

### macOS (Apple Silicon or Intel)

1. Download `Pocketbook-mac-arm64.zip` (Apple Silicon: M1 and later) or `Pocketbook-mac-x64.zip` (Intel), unzip it, and drag **Pocketbook.app** into **Applications**.
2. Pocketbook isn't signed with a paid Apple Developer ID, so the first time, run this once in Terminal:
   ```bash
   xattr -cr /Applications/Pocketbook.app && codesign --force --deep -s - /Applications/Pocketbook.app
   ```
   `xattr -cr` removes the "downloaded from the internet" quarantine flag; `codesign -s -` gives the app a local (ad-hoc) signature so macOS will run it. It changes nothing else on your Mac.

### Windows 10 / 11

1. Download `Pocketbook-windows-x64.zip` (or `-arm64` for ARM PCs) and unzip it somewhere permanent, e.g. `C:\Users\you\Apps\Pocketbook`.
2. Run `Pocketbook.exe`. Windows SmartScreen will say *"Windows protected your PC"* because the app isn't code-signed — click **More info → Run anyway** once.
3. Right-click `Pocketbook.exe` → **Pin to Start** or **Pin to taskbar**.

### Linux

Download `Pocketbook-linux-x64.tar.gz` (or `-arm64`), extract it and run `./Pocketbook`.

The first time you open it, Pocketbook shows six months of made-up sample data so you can see how everything works. Click **Clear and start fresh** when you're ready to use your own.

### Where your data is stored

| System | Database file |
|---|---|
| macOS | `~/Library/Application Support/Pocketbook/pocketbook.sqlite` |
| Windows | `%APPDATA%\Pocketbook\pocketbook.sqlite` |
| Linux | `~/.config/Pocketbook/pocketbook.sqlite` |

Daily copies are kept in a `Backups` folder next to it. **File → Show Database** opens the folder.

## Build from source

You need [Node.js](https://nodejs.org) 20 or later.

```bash
git clone https://github.com/sahilpatel9910/pocketbook.git
cd pocketbook
npm install
npm start              # run it
npm run test:store     # database round-trip test

npm run build:mac      # → dist/Pocketbook-darwin-arm64 and -x64
npm run build:win      # → dist/Pocketbook-win32-x64 and -arm64
npm run build:linux    # → dist/Pocketbook-linux-x64 and -arm64
```

Build the Mac app on a Mac and the Windows app on Windows (setting the `.exe` icon from another system needs Wine). After building on a Mac, sign it ad-hoc with `codesign --force --deep -s - dist/Pocketbook-darwin-arm64/Pocketbook.app`.

**Releases are automated:** pushing a tag like `v1.0.1` runs [`.github/workflows/release.yml`](.github/workflows/release.yml), which builds all three platforms on GitHub's Mac, Windows and Linux runners and attaches the downloads to a GitHub Release.

You can also open `app/index.html` directly in a browser to try the interface — it then stores data in the browser's IndexedDB instead of a SQLite file.

## How it works

```
pocketbook/
├── app/
│   ├── index.html     the whole interface: screens, charts, add panel, PDF/CSV import
│   ├── main.js        Electron main process: window, menu, offline lock, database calls
│   ├── preload.js     the only bridge from the page to the computer (load, save, show file)
│   ├── store.js       SQLite schema, atomic saves, daily backups
│   ├── vendor/        PDF.js and sql.js, bundled so nothing downloads
│   └── fonts/         Inter and Outfit, bundled
├── build/             app icons (.icns, .ico, .png)
├── docs/screenshots/
├── test/              database round-trip test
└── .github/workflows/ CI and release builds
```

- **Desktop shell:** [Electron](https://www.electronjs.org/). The page runs sandboxed with context isolation; it can only ask the main process to load, save or reveal the database.
- **Offline lock:** `main.js` cancels every `http`, `https`, `ws` and `wss` request and refuses all permission requests (camera, microphone, location…).
- **Database:** SQLite via [sql.js](https://github.com/sql-js/sql.js) (SQLite compiled to WebAssembly), so there are no native modules to compile on any platform. Each save writes a new file and swaps it in atomically, so a crash or power cut can't leave a half-written database.
- **PDF reading:** [PDF.js](https://mozilla.github.io/pdf.js/) extracts each text fragment with its position; Pocketbook rebuilds the rows, finds the Debit/Credit/Balance columns from the header, and checks each amount against the change in running balance.
- **No frameworks, no build step:** the interface is plain HTML, CSS and JavaScript with hand-drawn SVG charts.

### Database schema

```sql
transactions(id TEXT PRIMARY KEY, type TEXT, amount REAL, category TEXT, note TEXT, date TEXT, method TEXT)
budgets     (category TEXT PRIMARY KEY, amount REAL)
recurring   (id TEXT PRIMARY KEY, type TEXT, amount REAL, category TEXT, note TEXT, day INTEGER, start TEXT, stop TEXT)
rules       (key TEXT PRIMARY KEY, category TEXT)   -- learned answers from statement imports
meta        (key TEXT PRIMARY KEY, value TEXT)
```

`type` is `exp` (money out) or `inc` (money in); dates are `YYYY-MM-DD`. Query it yourself — close Pocketbook first if you plan to edit:

```bash
sqlite3 ~/Library/Application\ Support/Pocketbook/pocketbook.sqlite \
  "SELECT category, ROUND(SUM(amount),2) FROM transactions WHERE type='exp' GROUP BY category ORDER BY 2 DESC;"
```

## Privacy

Pocketbook has no server. It makes no network requests (they're blocked in code), collects no analytics and stores nothing outside the database folder above. Statements you import are read in memory on your computer and only the transactions you tick are saved.

## Roadmap ideas

- Code-signed and notarised builds
- Choice of currency and date format
- Tags and split transactions
- Export to CSV / Excel
- Savings goals

## Contributing

Bug reports, statement layouts that don't import well (with personal details changed — never attach a real statement) and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Sahil Patel. Bundled third-party components and their licenses are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Pocketbook is a personal record-keeping tool, not financial advice.
