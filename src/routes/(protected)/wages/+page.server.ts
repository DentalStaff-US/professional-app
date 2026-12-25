import { isRedirect, redirect } from '@sveltejs/kit';
import { api, handleApiError, unwrap } from '$lib/server/api';
import { logger } from '$lib/server/logger';

const LOAD_ERROR = "We couldn't load your wages just now. Please try again in a moment.";

export const load = async (event) => {
	const user = event.locals.user;
	if (!user) redirect(302, '/auth/sign-in');

	const raw = event.url.searchParams.get('year');
	const year = raw && /^\d{4}$/.test(raw) ? Number(raw) : undefined;
	try {
		const wages = unwrap(await api(event, 'pro').GET('/payments/wages', { params: { query: { year } } }));
		return { wages, loadError: undefined };
	} catch (err) {
		try {
			await handleApiError(event, err); // WRONG_APP → redirect to their app
		} catch (e) {
			if (isRedirect(e)) throw e;
		}
		logger.error('wages load failed', { error: err, distinctId: user.id });
		return { wages: null, loadError: LOAD_ERROR };
	}
};
