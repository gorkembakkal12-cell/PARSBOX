import type { D1Database } from '@cloudflare/workers-types';
import { env } from 'cloudflare:workers';

const tables = [
	`CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY,
		username TEXT NOT NULL UNIQUE,
		password TEXT NOT NULL,
		role TEXT NOT NULL CHECK (role IN ('admin', 'editor')),
		created_at INTEGER NOT NULL
	)`,
	`CREATE TABLE IF NOT EXISTS sessions (
		token_hash TEXT PRIMARY KEY,
		user_id INTEGER NOT NULL,
		expires_at INTEGER NOT NULL
	)`,
	'CREATE TABLE IF NOT EXISTS login_attempts (key TEXT NOT NULL, at INTEGER NOT NULL)',
	'CREATE INDEX IF NOT EXISTS login_attempts_key ON login_attempts (key, at)',
	`CREATE TABLE IF NOT EXISTS content (
		type TEXT PRIMARY KEY,
		data TEXT NOT NULL,
		version INTEGER NOT NULL,
		updated_at INTEGER NOT NULL,
		updated_by TEXT NOT NULL
	)`,
];

let ready: Promise<unknown> | undefined;

/** Tablolar ilk kullanımda oluşur, ayrıca kurulum komutu gerekmez. */
export async function db(): Promise<D1Database> {
	ready ??= env.DB.batch(tables.map((sql) => env.DB.prepare(sql))).catch((error) => {
		ready = undefined;
		throw error;
	});
	await ready;
	return env.DB;
}

export interface ContentRow {
	data: string;
	version: number;
	updated_at: number;
	updated_by: string;
}

export async function readContent(type: string) {
	return (await db()).prepare('SELECT data, version, updated_at, updated_by FROM content WHERE type = ?').bind(type).first<ContentRow>();
}

/** Sayfa, düzenleyicinin açtığı sürümden sonra değiştiyse kaydetmez ve false döner. */
export async function writeContent(type: string, data: unknown, baseVersion: number, username: string) {
	const values = [JSON.stringify(data), Date.now(), username, type] as const;
	const database = await db();
	const result = baseVersion === 0
		? await database.prepare('INSERT INTO content (data, updated_at, updated_by, type, version) VALUES (?, ?, ?, ?, 1) ON CONFLICT DO NOTHING').bind(...values).run()
		: await database.prepare('UPDATE content SET data = ?, updated_at = ?, updated_by = ?, version = version + 1 WHERE type = ? AND version = ?').bind(...values, baseVersion).run();
	return result.meta.changes === 1;
}
