import type { PageServerLoad } from './$types';
import { verifyErrorMessage } from '$lib/auth/verifyError';

// Landing page after Better Auth's /verify-email redirect. On failure BA appends
// ?error=<code>; on success there's no error param.
export const load: PageServerLoad = async (event) => {
	const error = event.url.searchParams.get('error');
	return { verifyError: error, verifyErrorText: verifyErrorMessage(error) };
};
