import { describe, expect, it } from 'vitest';
import { verifyErrorMessage } from './verifyError';

describe('verifyErrorMessage', () => {
	it('is null when there was no error', () => {
		expect(verifyErrorMessage(null)).toBeNull();
		expect(verifyErrorMessage('')).toBeNull();
	});

	it('names each Better Auth failure', () => {
		expect(verifyErrorMessage('TOKEN_EXPIRED')).toMatch(/expired/);
		expect(verifyErrorMessage('INVALID_TOKEN')).toMatch(/different site/);
		expect(verifyErrorMessage('invalid_token')).toMatch(/different site/);
		expect(verifyErrorMessage('USER_NOT_FOUND')).toMatch(/couldn't find an account/);
	});

	it('falls back to a generic message for unknown codes', () => {
		expect(verifyErrorMessage('SOMETHING_ELSE')).toMatch(/couldn't be verified/);
	});
});
