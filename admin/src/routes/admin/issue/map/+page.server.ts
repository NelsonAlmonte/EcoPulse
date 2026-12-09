import { PUBLIC_API_URL } from '$env/static/public';
import type { PageServerLoad } from './$types';
import type { Issue } from '$lib/models/issue.model';
import type { List } from '$lib/models/response.model';
import { parseResponse } from '$lib/utils/parseResponse';

export const load: PageServerLoad = async ({ fetch, url }) => {
	const apiUrl = new URL('issue/in-bound', PUBLIC_API_URL);
	const pagination = {
		page: url.searchParams.get('page') ?? '1',
		amount: url.searchParams.get('amount') ?? '6'
	};

	apiUrl.searchParams.set('page', pagination.page);
	apiUrl.searchParams.set('amount', pagination.amount);
	apiUrl.searchParams.set('status', url.searchParams.get('status') ?? '');
	apiUrl.searchParams.set('start_date', url.searchParams.get('start_date') ?? '');
	apiUrl.searchParams.set('end_date', url.searchParams.get('end_date') ?? '');
	apiUrl.searchParams.set('categories', url.searchParams.get('categories') ?? '');
	apiUrl.searchParams.set('order', url.searchParams.get('order') ?? '');
	apiUrl.searchParams.set('all', url.searchParams.get('all') ?? '');

	const mapParams = {
		lat: url.searchParams.get('lat') ?? '',
		lng: url.searchParams.get('lng') ?? '',
		zoom: url.searchParams.get('zoom') ?? ''
	};

	apiUrl.searchParams.set('lat', mapParams.lat);
	apiUrl.searchParams.set('lng', mapParams.lng);
	apiUrl.searchParams.set('zoom', mapParams.zoom);

	const coordinate = (name: string) => {
		const value = url.searchParams.get(name)?.trim();
		return value ? Number(value) : NaN;
	};
	const bounds = {
		north: coordinate('north'),
		south: coordinate('south'),
		east: coordinate('east'),
		west: coordinate('west')
	};
	const { north, south, east, west } = bounds;
	if (!(
		north > south &&
		north <= 90 &&
		south >= -90 &&
		Math.abs(east) <= 180 &&
		Math.abs(west) <= 180 &&
		east !== west
	)) {
		return { issues: null, bounds: null, mapParams };
	}

	for (const [key, value] of Object.entries(bounds)) {
		apiUrl.searchParams.set(key, String(value));
	}
	const response = await fetch(apiUrl);
	const issues = await parseResponse<List<Issue[]>>(response);

	return { issues, bounds, mapParams };
};
