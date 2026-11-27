// Round-trip test for the SQLite store: write everything, reopen the file, read it back.
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const Store = require('../app/store');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pocketbook-'));
  let s = await new Store(dir).open();
  assert.strictEqual(s.load(), null, 'a new database starts empty');
  const S = {
    tx: [{ id: 'a', type: 'exp', amt: 12.5, cat: 'Groceries', note: "Coles 'quote'", date: '2026-11-02', method: 'Card' },
         { id: 'b', type: 'inc', amt: 3184.5, cat: 'Salary', note: 'Salary', date: '2026-11-14', method: 'Transfer' }],
    budgets: { Groceries: 400 },
    rec: [{ id: 'r', type: 'exp', amt: 1800, cat: 'Rent', note: 'Rent', day: 1, start: '2026-06', stop: '2026-11-20' }],
    rules: { 'transfer to savings': 'Skip' }, sample: false, updated: 123,
  };
  s.save(S);
  s = await new Store(dir).open();
  assert.deepStrictEqual(s.load(), S, 'data survives a reopen unchanged');
  assert.ok(fs.readdirSync(path.join(dir, 'Backups')).length === 1, 'a daily backup copy is written');
  console.log('store tests passed');
})().catch(e => { console.error(e); process.exit(1); });
