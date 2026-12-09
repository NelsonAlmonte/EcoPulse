import { redirect } from '@sveltejs/kit';
import type { Handle, HandleFetch } from '@sveltejs/kit';
import type { User } from '$lib/models/user.model';
import { createServerClient } from '@supabase/ssr';
import {
	PUBLIC_SUPABASE_URL,
	PUBLIC_SUPABASE_PUBLISHABLE_KEY,
	PUBLIC_API_URL
} from '$env/static/public';

const apiBase = new URL('.', PUBLIC_API_URL);
const authRoutes = ['/auth/login', '/auth/logout', '/auth/reset-password', '/auth/update-password'];

export const handle: Handle = async ({ event, resolve }) => {
	/**
	 * Creates a Supabase client specific to this server request.
	 *
	 * The Supabase client gets the Auth token from the request cookies.
	 */
	event.locals.supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
		cookies: {
			getAll: () => event.cookies.getAll(),
			/**
			 * SvelteKit's cookies API requires `path` to be explicitly set in
			 * the cookie options. Setting `path` to `/` replicates previous/
			 * standard behavior.
			 */
			setAll: (cookiesToSet) => {
				cookiesToSet.forEach(({ name, value, options }) => {
					event.cookies.set(name, value, { ...options, path: '/' });
				});
			}
		}
	});

	const { locals } = event;
	const {
		data: { session }
	} = await locals.supabase.auth.getSession();
	const user = session
		? (await locals.supabase.auth.getUser(session.access_token)).data.user
		: null;
	locals.session = session && user ? { ...session, user } : null;
	locals.user = user;
	locals.loggedUser = null;

	const path = event.url.pathname;
	if (path === '/') {
		redirect(303, locals.session ? '/admin' : '/auth/login');
	}

	if (!authRoutes.includes(path)) {
		if (!user) redirect(303, '/auth/login');

		const response = await event.fetch(new URL(`user/${user.id}`, PUBLIC_API_URL));
		if (!response.ok) redirect(303, '/auth/login');

		const profile: User = await response.json();
		if (!profile.isActive || profile.role !== 'ADMIN') redirect(303, '/auth/login');

		locals.loggedUser = profile;
	}

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			/**
			 * Supabase libraries use the `content-range` and `x-supabase-api-version`
			 * headers, so we need to tell SvelteKit to pass it through.
			 */
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
};

export const handleFetch: HandleFetch = async ({ event, request, fetch }) => {
	const url = new URL(request.url);
	const token = event.locals.session?.access_token;
	if (token && url.origin === apiBase.origin && url.pathname.startsWith(apiBase.pathname)) {
		request.headers.set('Authorization', `Bearer ${token}`);
	}

	return fetch(request);
};
