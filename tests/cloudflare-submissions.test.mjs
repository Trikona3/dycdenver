import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes, createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const require = createRequire(import.meta.url);
const source = stripTypeScriptTypes(readFileSync('apps/web/src/lib/submission-store.server.ts', 'utf8'))
  .replace(/'react-router'/g, JSON.stringify(pathToFileURL(require.resolve('react-router')).href));
const { saveSubmission } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

test('Cloudflare submission storage preserves consent, contact details, remarks, and question defaults', async () => {
  const sqlite = new DatabaseSync(':memory:');
  const db = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      return {
        run: async () => statement.run(),
        bind: (...args) => ({
          run: async () => statement.run(...args),
          all: async () => ({ results: statement.all(...args) }),
          first: async () => statement.get(...args) || null,
        }),
      };
    },
  };
  try {
    const payload = { name: 'Deployment test', email: 'test@example.org', phone: '3035550100', message: 'नमस्ते\nPractice details', consent: true, emailUpdates: false, smsUpdates: false, consentVersion: 'test', consentText: 'Explicit consent text', consentRecordedAt: '2026-12-20T18:00:00.000Z' };
    const first = await saveSubmission(db, 'enquiries', payload);
    const row = sqlite.prepare('SELECT * FROM submissions WHERE id = ?').get(first.id);
    assert.match(first.id, /^[a-z0-9]{15}$/);
    const saved = JSON.parse(row.payload);
    for (const key of Object.keys(payload)) assert.equal(saved[key], payload[key]);
    const registration = await saveSubmission(db, 'registrations', { remarks: 'Please send accessibility details.', event: 'event0000000001' });
    assert.notEqual(first.id, registration.id);
    assert.equal(JSON.parse(sqlite.prepare('SELECT payload FROM submissions WHERE id = ?').get(registration.id).payload).remarks, 'Please send accessibility details.');
    const question = await saveSubmission(db, 'event_questions', { question: 'What should I bring?' });
    const questionPayload = JSON.parse(sqlite.prepare('SELECT payload FROM submissions WHERE id = ?').get(question.id).payload);
    assert.equal(questionPayload.answer, '');
    assert.equal(questionPayload.answered, false);
  } finally { sqlite.close(); }
});
