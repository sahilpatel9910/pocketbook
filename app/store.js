// Pocketbook's database: one SQLite file on this Mac, read and written with sql.js (no internet, no native build).
const fs = require('fs'), path = require('path');
const initSqlJs = require('./vendor/sql-wasm.js');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS transactions(id TEXT PRIMARY KEY, type TEXT NOT NULL, amount REAL NOT NULL, category TEXT, note TEXT, date TEXT NOT NULL, method TEXT);
CREATE INDEX IF NOT EXISTS tx_date ON transactions(date);
CREATE TABLE IF NOT EXISTS budgets(category TEXT PRIMARY KEY, amount REAL NOT NULL);
CREATE TABLE IF NOT EXISTS recurring(id TEXT PRIMARY KEY, type TEXT, amount REAL, category TEXT, note TEXT, day INTEGER, start TEXT, stop TEXT);
CREATE TABLE IF NOT EXISTS rules(key TEXT PRIMARY KEY, category TEXT);
CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY, value TEXT);`;

class Store {
  constructor(dir) { this.dir = dir; this.file = path.join(dir, 'pocketbook.sqlite'); this.backups = path.join(dir, 'Backups'); }
  async open() {
    fs.mkdirSync(this.dir, { recursive: true });
    const SQL = await initSqlJs({ locateFile: f => path.join(__dirname, 'vendor', f) });
    this.db = fs.existsSync(this.file) ? new SQL.Database(fs.readFileSync(this.file)) : new SQL.Database();
    this.db.exec(SCHEMA);
    return this;
  }
  rows(sql) { const r = this.db.exec(sql)[0]; return r ? r.values.map(v => Object.fromEntries(r.columns.map((c, i) => [c, v[i]]))) : []; }
  load() {
    const meta = Object.fromEntries(this.rows('SELECT key,value FROM meta').map(r => [r.key, r.value]));
    if (!meta.updated) return null; // brand-new database
    return {
      tx: this.rows('SELECT * FROM transactions ORDER BY date').map(r => ({ id: r.id, type: r.type, amt: r.amount, cat: r.category, note: r.note, date: r.date, method: r.method })),
      budgets: Object.fromEntries(this.rows('SELECT * FROM budgets').map(r => [r.category, r.amount])),
      rec: this.rows('SELECT * FROM recurring').map(r => { const o = { id: r.id, type: r.type, amt: r.amount, cat: r.category, note: r.note, day: r.day, start: r.start }; if (r.stop) o.stop = r.stop; return o; }),
      rules: Object.fromEntries(this.rows('SELECT * FROM rules').map(r => [r.key, r.category])),
      sample: meta.sample === '1', updated: Number(meta.updated) || 0,
    };
  }
  save(S) {
    const d = this.db;
    d.exec('BEGIN');
    try {
      d.exec('DELETE FROM transactions; DELETE FROM budgets; DELETE FROM recurring; DELETE FROM rules;');
      const t = d.prepare('INSERT OR REPLACE INTO transactions VALUES (?,?,?,?,?,?,?)');
      for (const x of S.tx || []) t.run([String(x.id), x.type === 'inc' ? 'inc' : 'exp', +x.amt || 0, String(x.cat || ''), String(x.note || ''), String(x.date), String(x.method || '')]);
      t.free();
      const b = d.prepare('INSERT OR REPLACE INTO budgets VALUES (?,?)');
      for (const [k, v] of Object.entries(S.budgets || {})) if (+v > 0) b.run([k, +v]);
      b.free();
      const r = d.prepare('INSERT OR REPLACE INTO recurring VALUES (?,?,?,?,?,?,?,?)');
      for (const x of S.rec || []) r.run([String(x.id), x.type, +x.amt || 0, String(x.cat || ''), String(x.note || ''), +x.day || 1, String(x.start || ''), x.stop ? String(x.stop) : null]);
      r.free();
      const u = d.prepare('INSERT OR REPLACE INTO rules VALUES (?,?)');
      for (const [k, v] of Object.entries(S.rules || {})) u.run([k, String(v)]);
      u.free();
      const m = d.prepare('INSERT OR REPLACE INTO meta VALUES (?,?)');
      m.run(['sample', S.sample ? '1' : '0']); m.run(['updated', String(S.updated || Date.now())]); m.free();
      d.exec('COMMIT');
    } catch (e) { d.exec('ROLLBACK'); throw e; }
    this.flush();
  }
  flush() {
    const data = Buffer.from(this.db.export()), tmp = this.file + '.tmp';
    fs.writeFileSync(tmp, data); fs.renameSync(tmp, this.file); // atomic replace, so a crash never leaves half a file
    this.dailyBackup(data);
  }
  dailyBackup(data) {
    try {
      fs.mkdirSync(this.backups, { recursive: true });
      const name = 'pocketbook-' + new Date().toISOString().slice(0, 10) + '.sqlite', f = path.join(this.backups, name);
      fs.writeFileSync(f, data);
      const old = fs.readdirSync(this.backups).filter(n => /^pocketbook-\d{4}-\d{2}-\d{2}\.sqlite$/.test(n)).sort();
      for (const n of old.slice(0, Math.max(0, old.length - 30))) fs.unlinkSync(path.join(this.backups, n));
    } catch (e) { /* a missed backup never blocks saving */ }
  }
}
module.exports = Store;
