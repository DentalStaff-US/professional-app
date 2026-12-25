/**
 * platform-api from a SvelteKit load or action:
 *
 *   import { api, unwrap, handleApiError } from '$lib/server/api';
 *
 *   const wages = unwrap(await api(event, 'pro').GET('/payments/wages'));
 *
 * On failure `unwrap` throws ApiError. `handleApiError(event, err)` turns
 * WRONG_APP (a non-professional signed in here) into a redirect to their app (ending this
 * app's session first when the API says so); anything else is rethrown.
 *
 * Env (names only; values per Railway service):
 *   PLATFORM_API_URL           e.g. the API's private URL on Railway
 *   PLATFORM_API_SIGNING_KEY   this app's private Ed25519 JWK (platform-api gen:issuer-key)
 *
 * The professional app's first platform-api call is wages (GET /v1/pro/payments/wages);
 * the rest of /api/external moves here in sprint 5.
 */
import { redirect, type RequestEvent } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { auth } from '$lib/server/auth';
import { ApiError, createApiClient, parseSigningKey, type ApiClient, type SigningKey, type Surface } from './core';

export { ApiError, unwrap, type ApiClient, type Surface, type WrongAppDetails } from './core';

let cachedKey: { raw: string; key: SigningKey } | null = null;
function signingKey(): SigningKey | null {
	const raw = env.PLATFORM_API_SIGNING_KEY;
	if (!raw) return null;
	if (cachedKey?.raw !== raw) cachedKey = { raw, key: parseSigningKey(raw) };
	return cachedKey.key;
}

function clientIp(event: RequestEvent): string | null {
	try {
		return event.getClientAddress();
	} catch {
		return null;
	}
}

/** A client for one surface, acting for the event's signed-in user (and the admin impersonating them, if any). */
export function api<S extends Surface>(event: RequestEvent, surface: S): ApiClient<S> {
	const baseUrl = env.PLATFORM_API_URL;
	if (!baseUrl) throw new Error('PLATFORM_API_URL is not set');
	const session = event.locals.session as { impersonatedBy?: string | null } | null;
	return createApiClient(
		surface,
		{
			userId: event.locals.user?.id ?? null,
			actorUserId: session?.impersonatedBy ?? null,
			ip: clientIp(event),
			userAgent: event.request.headers.get('user-agent'),
			requestId: event.request.headers.get('x-request-id')
		},
		{ baseUrl, signingKey: surface === 'public' ? null : signingKey() }
	);
}

/**
 * WRONG_APP → redirect to the user's home app, ending this app's session
 * first when `endSession` (e.g. a practice user signed in to the professional app).
 * Rethrows every other error.
 */
export async function handleApiError(event: RequestEvent, err: unknown): Promise<never> {
	if (err instanceof ApiError && err.wrongApp) {
		const { redirectUrl, endSession } = err.wrongApp;
		if (endSession) {
			await auth.api.signOut({ headers: event.request.headers }).catch(() => {});
		}
		redirect(303, redirectUrl ?? '/auth/sign-in');
	}
	throw err;
}
