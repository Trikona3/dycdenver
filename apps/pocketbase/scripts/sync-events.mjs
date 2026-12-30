import { mkdir, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { fileURLToPath } from 'node:url';

const endpoints = {
  local: 'http://127.0.0.1:8090',
  production: 'https://dycdenver.org/hcgi/platform',
};

const eventFields = [
  'title',
  'type',
  'summary',
  'description',
  'date',
  'endDate',
  'location',
  'locationUrl',
  'imageUrl',
  'capacity',
];

const dateFields = new Set(['date', 'endDate']);

export function normalizeField(record, field) {
  const value = record[field];
  if (dateFields.has(field)) {
    if (!value) return '';
    const timestamp = Date.parse(value);
    if (Number.isNaN(timestamp)) throw new Error(`Invalid ${field} on event "${record.title}".`);
    return new Date(timestamp).toISOString();
  }
  if (field === 'capacity') {
    const capacity = Number(value ?? 0);
    if (!Number.isFinite(capacity)) throw new Error(`Invalid capacity on event "${record.title}".`);
    return capacity;
  }
  return value == null ? '' : String(value);
}

function eventKey(record) {
  const type = normalizeField(record, 'type');
  const title = normalizeField(record, 'title').trim().toLocaleLowerCase('en-US');
  const date = normalizeField(record, 'date');
  if (!type || !title || !date) throw new Error('Each event must have a type, title, and start date.');
  return JSON.stringify([type, title, date]);
}

function indexEvents(records, side) {
  const indexed = new Map();
  for (const record of records) {
    const key = eventKey(record);
    if (indexed.has(key)) {
      throw new Error(`Duplicate event identity in ${side}: "${record.title}" at ${record.date}.`);
    }
    indexed.set(key, record);
  }
  return indexed;
}

function payloadFor(record) {
  return Object.fromEntries(eventFields.map(field => [field, normalizeField(record, field)]));
}

export function buildSyncPlan(sourceRecords, targetRecords) {
  const targetByKey = indexEvents(targetRecords, 'target');
  const sourceByKey = indexEvents(sourceRecords, 'source');
  const actions = [];

  for (const [key, source] of sourceByKey) {
    const target = targetByKey.get(key);
    const payload = payloadFor(source);
    if (!target) {
      actions.push({ operation: 'create', key, title: payload.title, date: payload.date, payload });
      continue;
    }

    const changes = eventFields
      .filter(field => normalizeField(target, field) !== payload[field])
      .map(field => ({ field, from: normalizeField(target, field), to: payload[field] }));
    if (changes.length) {
      actions.push({ operation: 'update', key, targetId: target.id, title: payload.title, date: payload.date, payload, changes });
    }
  }

  const targetOnly = [...targetByKey.entries()]
    .filter(([key]) => !sourceByKey.has(key))
    .map(([, record]) => ({ title: normalizeField(record, 'title'), date: normalizeField(record, 'date') }));
  return { actions, targetOnly };
}

function apiUrl(base, path) {
  return `${base.replace(/\/+$/, '')}/api/${path}`;
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  let result = {};
  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      throw new Error(`${options.method ?? 'GET'} ${url} returned invalid JSON (HTTP ${response.status}).`);
    }
  }
  if (!response.ok) {
    const detail = result.message ?? result.error ?? response.statusText;
    throw new Error(`${options.method ?? 'GET'} ${url} failed (HTTP ${response.status}): ${detail}`);
  }
  return result;
}

async function listEvents(base) {
  const records = [];
  let page = 1;
  let totalPages = 1;
  do {
    const url = new URL(apiUrl(base, 'collections/events/records'));
    url.searchParams.set('page', String(page));
    url.searchParams.set('perPage', '500');
    url.searchParams.set('sort', 'date');
    const result = await requestJson(url);
    if (!Array.isArray(result.items)) throw new Error(`Unexpected events response from ${base}.`);
    records.push(...result.items);
    totalPages = Number(result.totalPages) || 1;
    page += 1;
  } while (page <= totalPages);
  return records;
}

function credentialsFor(target) {
  const prefix = target === 'production' ? 'PB_PRODUCTION_SUPERUSER' : 'PB_LOCAL_SUPERUSER';
  const email = process.env[`${prefix}_EMAIL`] || process.env.PB_SUPERUSER_EMAIL;
  const password = process.env[`${prefix}_PASSWORD`] || process.env.PB_SUPERUSER_PASSWORD;
  if (!email || !password) {
    throw new Error(`Set ${prefix}_EMAIL and ${prefix}_PASSWORD, or PB_SUPERUSER_EMAIL and PB_SUPERUSER_PASSWORD.`);
  }
  return { email, password };
}

async function authorize(base, target) {
  const { email, password } = credentialsFor(target);
  const result = await requestJson(apiUrl(base, 'collections/_superusers/auth-with-password'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identity: email, password }),
  });
  if (typeof result.token !== 'string' || !result.token) {
    throw new Error(`PocketBase did not return an authorization token for ${target}.`);
  }
  return result.token;
}

function printPlan({ actions, targetOnly }, direction) {
  console.log(`\n${direction}: ${actions.length} event change(s) planned.`);
  actions.forEach((action, index) => {
    console.log(`\n${index + 1}. ${action.operation.toUpperCase()}: ${action.title} (${action.date})`);
    if (action.operation === 'create') {
      for (const field of ['type', 'summary', 'description', 'endDate', 'location', 'locationUrl', 'imageUrl', 'capacity']) {
        console.log(`   ${field}: ${JSON.stringify(action.payload[field])}`);
      }
    } else {
      for (const change of action.changes) {
        console.log(`   ${change.field}: ${JSON.stringify(change.from)} -> ${JSON.stringify(change.to)}`);
      }
    }
  });
  if (targetOnly.length) {
    console.log(`\n${targetOnly.length} target-only event(s) will be left unchanged:`);
    for (const event of targetOnly) console.log(`   ${event.title} (${event.date})`);
  }
  console.log('\nOnly the events collection is in scope. No records will be deleted.');
}

function planFingerprint(actions) {
  return JSON.stringify(actions);
}

async function requestApproval(direction) {
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new Error('Refusing to write without an interactive terminal for explicit approval.');
  }
  const phrase = `SYNC ${direction.replaceAll('-', ' ').toUpperCase()}`;
  const prompt = createInterface({ input: stdin, output: stdout });
  try {
    const answer = await prompt.question(`\nType "${phrase}" to authorize these database changes: `);
    if (answer !== phrase) throw new Error('Approval did not match; no database changes were made.');
  } finally {
    prompt.close();
  }
}

async function saveBackup(target, records) {
  const directory = fileURLToPath(new URL('../sync-backups/', import.meta.url));
  await mkdir(directory, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const path = `${directory}events-${target}-${stamp}.json`;
  await writeFile(path, `${JSON.stringify({ target, backedUpAt: new Date().toISOString(), records }, null, 2)}\n`, { flag: 'wx' });
  return path;
}

function sourceAndTarget(direction) {
  if (direction === 'local-to-production') {
    return { source: 'local', target: 'production' };
  }
  if (direction === 'production-to-local') {
    return { source: 'production', target: 'local' };
  }
  throw new Error('Usage: sync-events.mjs <local-to-production|production-to-local> [--dry-run]');
}

export async function runSync(direction, { dryRun = false } = {}) {
  const { source, target } = sourceAndTarget(direction);
  console.log(`Reading events from ${source} and ${target}.`);
  const [sourceRecords, targetRecords] = await Promise.all([
    listEvents(endpoints[source]),
    listEvents(endpoints[target]),
  ]);
  const plan = buildSyncPlan(sourceRecords, targetRecords);
  printPlan(plan, direction);

  if (dryRun || plan.actions.length === 0) {
    if (dryRun) console.log('\nDry run only; no database changes were made.');
    else console.log('\nNo source event changes to apply; no database changes were made.');
    return;
  }

  await requestApproval(direction);

  const [freshSource, freshTarget] = await Promise.all([
    listEvents(endpoints[source]),
    listEvents(endpoints[target]),
  ]);
  const freshPlan = buildSyncPlan(freshSource, freshTarget);
  if (planFingerprint(freshPlan.actions) !== planFingerprint(plan.actions)) {
    throw new Error('The event data changed after preview. No writes were made; rerun to review the new plan.');
  }

  const token = await authorize(endpoints[target], target);
  const backupPath = await saveBackup(target, freshTarget);
  console.log(`\nSaved the target events backup to ${backupPath}.`);

  for (const action of freshPlan.actions) {
    const isUpdate = action.operation === 'update';
    const url = apiUrl(
      endpoints[target],
      `collections/events/records${isUpdate ? `/${encodeURIComponent(action.targetId)}` : ''}`,
    );
    await requestJson(url, {
      method: isUpdate ? 'PATCH' : 'POST',
      headers: { Authorization: token, 'Content-Type': 'application/json' },
      body: JSON.stringify(action.payload),
    });
    console.log(`${isUpdate ? 'Updated' : 'Created'}: ${action.title} (${action.date})`);
  }
  console.log('\nSync complete. Target-only events and all non-event collections were left unchanged.');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const direction = process.argv[2];
  const options = process.argv.slice(3);
  if (options.some(option => option !== '--dry-run') || options.filter(option => option === '--dry-run').length > 1) {
    console.error('Only the optional --dry-run flag is supported.');
    process.exitCode = 2;
  } else {
    runSync(direction, { dryRun: options.includes('--dry-run') }).catch(error => {
      console.error(`Event sync failed: ${error.message}`);
      process.exitCode = 1;
    });
  }
}
