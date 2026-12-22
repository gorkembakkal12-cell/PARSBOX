import { env } from 'cloudflare:workers';
import type { AstroCookies } from 'astro';
import { db } from './db';

export interface PanelUser {
	id: number;
	username: string;
	role: 'admin' | 'editor';
}

const COOKIE = 'parsbox_panel';
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000; // Workers'ın izin verdiği üst sınır
export const MIN_PASSWORD = 10;

const encoder = new TextEncoder();
const toHex = (data: ArrayBuffer | Uint8Array) => [...new Uint8Array(data)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string): Uint8Array<ArrayBuffer> => Uint8Array.from(hex.match(/../g) ?? [], (pair) => parseInt(pair, 16));
const sha256 = async (text: string) => crypto.subtle.digest('SHA-256', encoder.encode(text));

/** Karşılaştırma süresi, kaç karakterin tuttuğunu ele vermez. */
function sameBytes(a: ArrayBuffer, b: ArrayBuffer) {
	const [left, right] = [new Uint8Array(a), new Uint8Array(b)];
	let difference = left.length ^ right.length;
	left.forEach((byte, index) => { difference |= byte ^ right[index]; });
	return difference === 0;
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
	const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
	return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
}

async function hashPassword(password: string) {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	return `${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(await derive(password, salt, PBKDF2_ITERATIONS))}`;
}

async function verifyPassword(password: string, stored: string) {
	const [iterations, salt, hash] = stored.split('$');
	return sameBytes(await derive(password, fromHex(salt), Number(iterations)), fromHex(hash).buffer);
}

// Olmayan kullanıcıda da aynı işlem yapılır; yanıt süresi kullanıcı adını ele vermez.
const DUMMY_HASH = `${PBKDF2_ITERATIONS}$${'00'.repeat(16)}$${'00'.repeat(32)}`;

export const normalizeUsername = (value: unknown) => String(value ?? '').trim().toLowerCase();

function checkNewUser(username: string, password: string) {
	if (!/^[a-z0-9._-]{3,40}$/.test(username)) return 'Kullanıcı adı 3-40 karakter olmalı; Türkçe karakter ve boşluk içermemeli.';
	return checkNewPassword(password);
}

function checkNewPassword(password: string) {
	if (password.length < MIN_PASSWORD) return `Şifre en az ${MIN_PASSWORD} karakter olmalı.`;
	if (password.length > 200) return 'Şifre çok uzun.';
	return undefined;
}

export async function login(cookies: AstroCookies, ip: string, username: string, password: string): Promise<string | undefined> {
	const database = await db();
	const now = Date.now();
	const userKey = `${ip}|${username.slice(0, 40)}`;
	const since = now - ATTEMPT_WINDOW_MS;

	// Deneme önce yazılır, sonra sayılır; aynı anda gelen istekler sınırı aşamaz.
	const record = database.prepare('INSERT INTO login_attempts (key, at) VALUES (?, ?)');
	const count = database.prepare('SELECT count(*) AS n FROM login_attempts WHERE key = ? AND at > ?');
	const results = await database.batch<{ n: number }>([
		database.prepare('DELETE FROM login_attempts WHERE at <= ?').bind(since),
		record.bind(userKey, now),
		record.bind(ip, now),
		count.bind(userKey, since),
		count.bind(ip, since),
	]);
	if (results[3].results[0].n > 5 || results[4].results[0].n > 30) return 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.';

	const user = await database.prepare('SELECT id, password FROM users WHERE username = ?').bind(username).first<{ id: number; password: string }>();
	const valid = await verifyPassword(password.slice(0, 200), user?.password ?? DUMMY_HASH);
	if (!user || !valid) return 'Kullanıcı adı veya şifre hatalı.';

	await database.batch([
		database.prepare('DELETE FROM login_attempts WHERE key = ?').bind(userKey),
		database.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now),
	]);
	await startSession(cookies, user.id);
	return undefined;
}

async function startSession(cookies: AstroCookies, userId: number) {
	const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
	const expires = Date.now() + SESSION_MS;
	await (await db()).prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(toHex(await sha256(token)), userId, expires).run();
	cookies.set(COOKIE, token, { path: '/panel', httpOnly: true, secure: import.meta.env.PROD, sameSite: 'strict', expires: new Date(expires) });
}

export async function currentUser(cookies: AstroCookies) {
	const token = cookies.get(COOKIE)?.value;
	if (!token) return undefined;
	const user = await (await db())
		.prepare('SELECT users.id, username, role FROM sessions JOIN users ON users.id = user_id WHERE token_hash = ? AND expires_at > ?')
		.bind(toHex(await sha256(token)), Date.now())
		.first<PanelUser>();
	return user ?? undefined;
}

export async function logout(cookies: AstroCookies) {
	const token = cookies.get(COOKIE)?.value;
	if (token) await (await db()).prepare('DELETE FROM sessions WHERE token_hash = ?').bind(toHex(await sha256(token))).run();
	cookies.delete(COOKIE, { path: '/panel' });
}

export async function hasUsers() {
	return (await (await db()).prepare('SELECT 1 FROM users LIMIT 1').first()) !== null;
}

/** İlk yönetici. Yalnızca hiç kullanıcı yokken ve kurulum anahtarı doğruyken çalışır. */
export async function createFirstAdmin(key: string, username: string, password: string) {
	const expected = env.PANEL_SETUP_KEY;
	if (!expected || expected.length < 16) return 'PANEL_SETUP_KEY tanımlı değil ya da 16 karakterden kısa.';
	if (!sameBytes(await sha256(key), await sha256(expected))) return 'Kurulum anahtarı hatalı.';
	const problem = checkNewUser(username, password);
	if (problem) return problem;
	const result = await (await db())
		.prepare("INSERT INTO users (username, password, role, created_at) SELECT ?, ?, 'admin', ? WHERE NOT EXISTS (SELECT 1 FROM users)")
		.bind(username, await hashPassword(password), Date.now())
		.run();
	return result.meta.changes === 1 ? undefined : 'Kurulum daha önce tamamlanmış.';
}

export async function listUsers() {
	return (await (await db()).prepare('SELECT id, username, role FROM users ORDER BY username').all<PanelUser>()).results;
}

export async function createUser(username: string, password: string, role: string) {
	if (role !== 'admin' && role !== 'editor') return 'Geçersiz yetki.';
	const problem = checkNewUser(username, password);
	if (problem) return problem;
	const result = await (await db())
		.prepare('INSERT INTO users (username, password, role, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING')
		.bind(username, await hashPassword(password), role, Date.now())
		.run();
	return result.meta.changes === 1 ? undefined : 'Bu kullanıcı adı zaten var.';
}

export async function deleteUser(id: number) {
	const database = await db();
	await database.batch([
		database.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
		database.prepare('DELETE FROM users WHERE id = ?').bind(id),
	]);
}

/** Şifreyi değiştirir ve o kullanıcının açık bütün oturumlarını kapatır. */
export async function setPassword(userId: number, password: string) {
	const problem = checkNewPassword(password);
	if (problem) return problem;
	const database = await db();
	await database.batch([
		database.prepare('UPDATE users SET password = ? WHERE id = ?').bind(await hashPassword(password), userId),
		database.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId),
	]);
	return undefined;
}

export async function changeOwnPassword(cookies: AstroCookies, user: PanelUser, current: string, next: string) {
	const row = await (await db()).prepare('SELECT password FROM users WHERE id = ?').bind(user.id).first<{ password: string }>();
	if (!row || !(await verifyPassword(current.slice(0, 200), row.password))) return 'Mevcut şifre hatalı.';
	const problem = await setPassword(user.id, next);
	if (!problem) await startSession(cookies, user.id);
	return problem;
}
