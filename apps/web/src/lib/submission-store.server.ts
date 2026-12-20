export type SubmissionDb = {
	prepare(sql: string): {
		bind(...values: unknown[]): {
			run(): Promise<unknown>;
			all<T>(): Promise<{ results: T[] }>;
			first<T>(): Promise<T | null>;
		};
		run(): Promise<unknown>;
	};
};

let schemaReady = false;
export const submissionDbContext = createContext<SubmissionDb | undefined>(undefined);

export function submissionDbFrom(context: unknown): SubmissionDb | undefined {
	return (context as RouterContextProvider | undefined)?.get(submissionDbContext);
}

export async function readySubmissionDb(db: SubmissionDb): Promise<void> {
	if (schemaReady) return;
	await db.prepare('CREATE TABLE IF NOT EXISTS submissions (id TEXT PRIMARY KEY, collection TEXT NOT NULL, payload TEXT NOT NULL, created TEXT NOT NULL)').run();
	schemaReady = true;
}

export async function saveSubmission(db: SubmissionDb, collection: string, data: Record<string, unknown>): Promise<{ id: string }> {
	await readySubmissionDb(db);
	const id = crypto.randomUUID().replaceAll('-', '').slice(0, 15);
	const now = new Date().toISOString();
	const record = { ...(collection === 'event_questions' ? { answer: '', answered: false } : {}), ...data, id, collectionName: collection, created: now, updated: now };
	await db.prepare('INSERT INTO submissions (id, collection, payload, created) VALUES (?, ?, ?, ?)')
		.bind(id, collection, JSON.stringify(record), now).run();
	return { id };
}
import { createContext, type RouterContextProvider } from 'react-router';

