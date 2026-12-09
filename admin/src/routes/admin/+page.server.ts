import { PUBLIC_API_URL } from '$env/static/public';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, url }) => {
	const apiUrls = {
		insights: [
			new URL('issue/count', PUBLIC_API_URL),
			new URL('issue/count?status=PENDIENTE', PUBLIC_API_URL),
			new URL('issue/count?status=RESUELTO', PUBLIC_API_URL),
			new URL('user/count?isActive=true', PUBLIC_API_URL)
		],
		statistics: [
			new URL('statistic/category', PUBLIC_API_URL),
			new URL('statistic/date', PUBLIC_API_URL)
		]
	};

	apiUrls.statistics = apiUrls.statistics.map((value) => {
		value.searchParams.set('status', url.searchParams.get('status') ?? '');
		value.searchParams.set('defined_date', url.searchParams.get('defined_date') ?? '');
		value.searchParams.set('start_date', url.searchParams.get('start_date') ?? '');
		value.searchParams.set('end_date', url.searchParams.get('end_date') ?? '');
		value.searchParams.set('categories', url.searchParams.get('categories') ?? '');
		value.searchParams.set('all', url.searchParams.get('all') ?? '');
		return value;
	});

	const [
		issuesCount,
		pendingIssuesCount,
		resolvedIssuesCount,
		activeUsersCount,
		categoryStatistic,
		dateStatistic
	] = await Promise.all(
		[...apiUrls.insights, ...apiUrls.statistics].map(async (url) => {
			const response = await fetch(url);
			return response.json();
		})
	);

	return {
		issuesCount,
		pendingIssuesCount,
		resolvedIssuesCount,
		activeUsersCount,
		categoryStatistic,
		dateStatistic
	};
};
