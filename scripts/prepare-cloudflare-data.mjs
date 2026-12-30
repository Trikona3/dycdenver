import { DatabaseSync } from 'node:sqlite';
import { readFile, writeFile } from 'node:fs/promises';
const sourceFile = process.argv[2]; const outputFile = process.argv[3];
if (!sourceFile || !outputFile) throw new Error('Usage: node scripts/prepare-cloudflare-data.mjs source.db output.sql');
const db = new DatabaseSync(sourceFile, { readOnly: true });
const quote = value => `'${String(value ?? '').replaceAll("'", "''")}'`;
const date = value => value ? new Date(value).toISOString() : '';
const sql = []; const summary = {};
try {
  const users = db.prepare('SELECT * FROM users').all();
  for (const user of users) {
    if (typeof user.password !== 'string' || !/^\$2[aby]\$\d{2}\$/.test(user.password)) throw new Error('An account uses an unsupported password format.');
    sql.push(`INSERT INTO users(id,email,name,password_hash,role,verified,session_version,created,updated) VALUES(${[user.id, String(user.email).toLowerCase(), user.name, user.password, user.role === 'admin' ? 'admin' : 'member', user.verified ? 1 : 0, 1, date(user.created), date(user.updated)].map(quote).join(',')}) ON CONFLICT(id) DO NOTHING;`);
  }
  summary.users = users.length;
  for (const collection of ['events', 'registrations', 'event_questions', 'enquiries', 'class_series']) {
    const exists = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?").get(collection);
    const records = exists ? db.prepare(`SELECT * FROM "${collection}"`).all() : [];
    for (const row of records) {
      const record = { ...row, collectionName: collection };
      for (const key of ['date', 'endDate', 'created', 'updated']) if (key in record) record[key] = date(record[key]);
      for (const key of ['event', 'weekdays', 'excludedDates']) if (typeof record[key] === 'string' && record[key].startsWith('[')) record[key] = JSON.parse(record[key]);
      for (const key of ['cancelled', 'isException', 'scheduleCancelled', 'gitaPledge', 'accountConsent', 'answered', 'active', 'consent', 'smsUpdates', 'emailUpdates']) if (key in record) record[key] = Boolean(record[key]);
      if (collection === 'events') Object.assign(record, { seriesId: record.seriesId || '', cancelled: record.cancelled || false });
      if (collection === 'registrations') record.event = Array.isArray(record.event) ? record.event : record.event ? [record.event] : [];
      const basic = [collection, row.id, JSON.stringify(record), record.created];
      const isPublic = ['events', 'class_series'].includes(collection);
      sql.push(`INSERT INTO ${isPublic ? 'records(collection,id,payload,created,updated)' : 'submissions(collection,id,payload,created)'} VALUES(${[...basic, ...(isPublic ? [record.updated] : [])].map(quote).join(',')}) ON CONFLICT${isPublic ? '(collection,id)' : '(id)'} DO NOTHING;`);
    }
    summary[collection] = records.length;
  }
  sql.push(`INSERT INTO migration_state(key,value) VALUES('cloudflare_cutover',${quote(JSON.stringify({ importedAt: new Date().toISOString(), summary }))}) ON CONFLICT(key) DO NOTHING;`);
  const content = sql.join('\n');
  const check = new DatabaseSync(':memory:');
  try { check.exec(await readFile('migrations/0001_cloudflare_backend.sql', 'utf8')); check.exec(content); for (const [name, count] of Object.entries(summary)) { const table = name === 'users' ? 'users' : ['events','class_series'].includes(name) ? 'records' : 'submissions'; const actual = name === 'users' ? check.prepare('SELECT count(*) AS count FROM users').get().count : check.prepare(`SELECT count(*) AS count FROM ${table} WHERE collection = ?`).get(name).count; if (actual !== count) throw new Error('Import count mismatch'); } } finally { check.close(); }
  await writeFile(outputFile, content, { mode: 0o600 });
  console.log(JSON.stringify({ sqlValidated: true, counts: summary, existingPasswordsPreserved: true }));
} finally { db.close(); }
