import { cloudflare } from './cloudflare-runtime.server';
export class DatabaseError extends Error { status: number; constructor(status: number, message: string) { super(message); this.status = status; } }
type Data = Record<string, unknown>;
type Query = Record<string, string | number | boolean>;
const publicCollections = new Set(['events', 'class_series']);
const privateCollections = new Set(['registrations', 'enquiries', 'event_questions']);
const supported = new Set([...publicCollections, ...privateCollections]);
const clean = <T>(record: T): T => { const result = { ...record } as Data; delete result.whatsappUrl; delete result.sourceEventId; return result as T; };
export function filter(expression: string, params: Data): string { return JSON.stringify({ expression, params }); }
function sqlFilter(value: unknown): { sql: string; values: unknown[] } {
  if (!value) return { sql: '1=1', values: [] };
  const { expression, params } = JSON.parse(String(value)) as { expression: string; params: Data };
  const tokens = expression.match(/\{:([a-zA-Z]\w*)\}|[a-zA-Z_]\w*(?::lower)?|"[^"\\]*"|'[^'\\]*'|&&|\|\||>=|<=|!=|[()=~<>]/g) || [];
  if (tokens.join('').replace(/\s/g, '') !== expression.replace(/\s/g, '')) throw new Error('Unsupported database filter');
  const values: unknown[] = [];
  const sql = tokens.map((token, index) => {
    if (token === '&&') return 'AND'; if (token === '||') return 'OR';
    if (/^[()=<>]$|^>=|^<=|^!=$/.test(token)) return token;
    if (token === '~') return 'LIKE';
    if (token.startsWith('{:')) { const bound = params[token.slice(2, -1)]; values.push(tokens[index - 1] === '~' ? `%${String(bound)}%` : bound); return '?'; }
    if (token.startsWith('"') || token.startsWith("'")) { values.push(token.slice(1, -1)); return '?'; }
    if (token === 'false' || token === 'true') { values.push(token === 'true' ? 1 : 0); return '?'; }
    const [field, modifier] = token.split(':');
    if (!/^[a-zA-Z_]\w*$/.test(field)) throw new Error('Invalid filter field');
    const path = `coalesce(json_extract(payload, '$.${field}'), '')`;
    return modifier === 'lower' ? `lower(trim(${path}))` : path;
  }).join(' ');
  return { sql, values };
}
function table(collection: string): string {
  if (!supported.has(collection)) throw new DatabaseError(404, 'Collection not available');
  return privateCollections.has(collection) ? 'submissions' : 'records';
}
function sorted(sort: unknown): string {
  return String(sort || '-created').split(',').map(value => {
    const desc = value.startsWith('-'); const field = desc ? value.slice(1) : value;
    if (!/^[a-zA-Z_]\w*$/.test(field)) throw new Error('Invalid sort field');
    return `json_extract(payload, '$.${field}') ${desc ? 'DESC' : 'ASC'}`;
  }).join(', ');
}
export function recordStore(anonymous = false) {
  const allowed = (collection: string) => { if (anonymous && !publicCollections.has(collection)) throw new DatabaseError(403, 'Access denied'); return table(collection); };
  const getRecord = async <T>(collection: string, id: string, _query: Query = {}): Promise<T> => {
    const row = await cloudflare().SUBMISSIONS.prepare(`SELECT payload FROM ${allowed(collection)} WHERE collection = ? AND id = ?`).bind(collection, id).first<{ payload: string }>();
    if (!row) throw new DatabaseError(404, 'Record not found');
    const item = JSON.parse(row.payload) as T; return anonymous ? clean(item) : item;
  };
  return {
    filter, getRecord,
    async listRecords<T>(collection: string, query: Query = {}) {
      const name = allowed(collection); const where = sqlFilter(query.filter);
      const page = Math.max(1, Number(query.page) || 1); const perPage = Math.min(500, Math.max(1, Number(query.perPage) || 30));
      const db = cloudflare().SUBMISSIONS;
      const count = await db.prepare(`SELECT count(*) AS count FROM ${name} WHERE collection = ? AND (${where.sql})`).bind(collection, ...where.values).first<{ count: number }>();
      const rows = await db.prepare(`SELECT payload FROM ${name} WHERE collection = ? AND (${where.sql}) ORDER BY ${sorted(query.sort)} LIMIT ? OFFSET ?`).bind(collection, ...where.values, perPage, (page - 1) * perPage).all<{ payload: string }>();
      return { page, perPage, totalItems: count?.count || 0, totalPages: Math.ceil((count?.count || 0) / perPage), items: rows.results.map(row => anonymous ? clean(JSON.parse(row.payload) as T) : JSON.parse(row.payload) as T) };
    },
    async createRecord<T>(collection: string, data: Data): Promise<T> {
      if (anonymous) throw new DatabaseError(403, 'Use the verified form');
      const name = table(collection); const now = new Date().toISOString(); const id = crypto.randomUUID().replaceAll('-', '').slice(0, 15);
      const record = { ...(collection === 'event_questions' ? { answered: false, answer: '' } : {}), ...data, id, collectionName: collection, created: now, updated: now };
      try {
        await cloudflare().SUBMISSIONS.prepare(name === 'records' ? 'INSERT INTO records(collection,id,payload,created,updated) VALUES (?,?,?,?,?)' : 'INSERT INTO submissions(collection,id,payload,created) VALUES (?,?,?,?)')
          .bind(collection, id, JSON.stringify(record), now, ...(name === 'records' ? [now] : [])).run();
      } catch (error) { if (/UNIQUE constraint/i.test(String(error))) throw new DatabaseError(400, 'Record already exists'); throw error; }
      return record as T;
    },
    async updateRecord<T>(collection: string, id: string, data: Data): Promise<T> {
      if (anonymous) throw new DatabaseError(403, 'Access denied');
      const current = await getRecord<Data>(collection, id); const now = new Date().toISOString();
      const record = { ...current, ...data, id, created: current.created, updated: now };
      await cloudflare().SUBMISSIONS.prepare(`UPDATE ${table(collection)} SET payload = ?${table(collection) === 'records' ? ', updated = ?' : ''} WHERE collection = ? AND id = ?`)
        .bind(JSON.stringify(record), ...(table(collection) === 'records' ? [now] : []), collection, id).run();
      return record as T;
    },
    async deleteRecord(collection: string, id: string): Promise<void> {
      if (anonymous) throw new DatabaseError(403, 'Access denied');
      await cloudflare().SUBMISSIONS.prepare(`DELETE FROM ${table(collection)} WHERE collection = ? AND id = ?`).bind(collection, id).run();
    },
  };
}
export const database = recordStore();
