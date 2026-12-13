/**
 * What went wrong with an email-verification link, in words. Better Auth
 * redirects to the callback with `?error=<CODE>`; the codes come from
 * BASE_ERROR_CODES (verify-email in better-auth/api/routes/email-verification).
 * Its links are stateless and reusable, so "already used" is never the reason.
 */
export function verifyErrorMessage(code: string | null | undefined): string | null {
	if (!code) return null;
	switch (code.toUpperCase()) {
		case 'TOKEN_EXPIRED':
			return 'This link has expired: verification links last one hour. Sign in and request a new verification email.';
		case 'INVALID_TOKEN':
			return "This link isn't valid on this site. It may have been sent by a different site (such as a test site), or cut short when copied. Request a new verification email from the site you signed up on.";
		case 'USER_NOT_FOUND':
			return "We couldn't find an account for this link on this site. If you signed up on a different site, use the link from that site's email.";
		default:
			return "This link couldn't be verified. Sign in and request a new verification email.";
	}
}
