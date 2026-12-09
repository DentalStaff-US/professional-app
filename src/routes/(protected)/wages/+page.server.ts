import { redirect } from '@sveltejs/kit';
import { fetchAdmin, ADMIN_LOAD_ERROR_MESSAGE } from '$lib/server/fetchAdmin';
import { generateToken } from '$lib/server/utils.js';
import type { ProWagesSummary } from '$features/wages';

export const load = async ({ locals, url }) => {
	const user = locals.user;
	if (!user) redirect(302, '/auth/sign-in');

	const year = url.searchParams.get('year');
	const res = await fetchAdmin<ProWagesSummary>(`/api/external/wages${year && /^\d{4}$/.test(year) ? `?year=${year}` : ''}`, {
		token: generateToken(user.id)
	});
	return { wages: res.ok ? res.data : null, loadError: res.ok ? undefined : ADMIN_LOAD_ERROR_MESSAGE };
};
