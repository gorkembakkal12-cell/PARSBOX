import type { APIRoute } from 'astro';
import { logout } from '../../panel/auth';

export const POST: APIRoute = async ({ cookies, redirect }) => {
	await logout(cookies);
	return redirect('/panel/giris/', 303);
};
