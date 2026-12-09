import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals, depends, route }) => {
	depends('supabase:auth');

	return {
		session: locals.session,
		user: locals.user,
		loggedUser: route.id?.startsWith('/admin') ? locals.loggedUser : null
	};
};
