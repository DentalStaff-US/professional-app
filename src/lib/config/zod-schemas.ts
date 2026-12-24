import { z } from 'zod';
import { usPhoneField } from '$lib/_helpers/phone';

export type Primitive = string | number | boolean | null;

export type JsonType = Primitive | { [key: PropertyKey]: JsonType } | JsonType[];

export const zJsonString = z.string().transform((str, ctx): JsonType => {
	try {
		return JSON.parse(str);
	} catch (e) {
		ctx.addIssue({ code: 'custom', message: 'Invalid JSON' });
		return z.NEVER;
	}
});

export const userSchema = z.object({
	firstName: z
		.string({ required_error: 'First Name is required' })
		.min(1, { message: 'First Name is required' })
		.trim(),
	lastName: z
		.string({ required_error: 'Last Name is required' })
		.min(1, { message: 'Last Name is required' })
		.trim(),
	email: z
		.string({ required_error: 'Email is required' })
		.email({ message: 'Please enter a valid email address' }),
	password: z
		.string({ required_error: 'Password is required' })
		.min(6, { message: 'Password must be at least 6 characters' })
		.trim(),
	confirmPassword: z
		.string({ required_error: 'Password is required' })
		.min(6, { message: 'Password must be at least 6 characters' })
		.trim(),
	//terms: z.boolean({ required_error: 'You must accept the terms and privacy policy' }),
	role: z
		.enum(['USER', 'PREMIUM', 'ADMIN'], { required_error: 'You must have a role' })
		.default('USER'),
	verified: z.boolean().default(false),
	terms: z.literal<boolean>(true, {
		errorMap: () => ({ message: 'You must accept the terms & privacy policy' })
	}),
	token: z.string().optional(),
	receiveEmail: z.boolean().default(true),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional()
});

/** The signup form. `referralCode` is the optional "Referral code or partner's email". */
export const signUpSchema = userSchema
	.pick({ firstName: true, lastName: true, email: true, password: true, terms: true })
	.extend({ referralCode: z.string().trim().max(300).optional().default('') });

export type UserSchema = typeof userSchema;

export const userUpdatePasswordSchema = userSchema
	.pick({ password: true, confirmPassword: true })
	.superRefine(({ confirmPassword, password }, ctx) => {
		if (confirmPassword !== password) {
			ctx.addIssue({
				code: 'custom',
				message: 'Password and Confirm Password must match',
				path: ['password']
			});
			ctx.addIssue({
				code: 'custom',
				message: 'Password and Confirm Password must match',
				path: ['confirmPassword']
			});
		}
	});

export type UserUpdatePasswordSchema = typeof userUpdatePasswordSchema;

export const requisitionApplicationSchema = z.object({
	requisitionId: z.number()
});

export type RequisitionApplicationSchema = typeof requisitionApplicationSchema;

export const recurrenceDayClaimSchema = z.object({
	recurrenceDayId: z.string().uuid()
});

export type RecurrenceDayClaimSchema = typeof recurrenceDayClaimSchema;

export const newProfileSchema = z.object({
	completeAddress: z.string().optional(),
	lat: z.string(),
	lon: z.string(),
	// Granular components from the address picker; the admin app normalizes and
	// stores these so professionals can be filtered by city/state/zip.
	address: z.string().optional(),
	city: z.string().optional(),
	state: z.string().optional(),
	zipcode: z.string().optional(),
	hourlyRateMin: z.number(),
	hourlyRateMax: z.number(),
	cellPhone: usPhoneField().nullable().optional(),
	citizenship: z.string().optional(),
	birthday: z.string().optional(),
	regionId: z.string().optional()
});
export type NewProfileSchema = typeof newProfileSchema;

export const updateProfileSchema = z.object({
	// What kind of work to show them: temp shifts, permanent positions, or both.
	// Nullable because NULL means "never answered", which the admin app treats as
	// BOTH — so a professional who ignores this keeps seeing everything.
	workPreference: z.enum(['TEMP', 'PERMANENT', 'BOTH']).nullable().optional(),
	firstName: z.string(),
	lastName: z.string(),
	email: z.string().email(),
	hourlyRateMin: z.number().nullable().optional(),
	hourlyRateMax: z.number().nullable().optional(),
	completeAddress: z.string().optional(),
	lat: z.string().optional(),
	lon: z.string().optional(),
	address: z.string().optional(),
	city: z.string().optional(),
	state: z.string().optional(),
	zipcode: z.string().optional(),
	cellPhone: usPhoneField().nullable().optional(),
	citizenship: z.string().optional(),
	birthday: z.string().optional(),
	regionId: z.string().optional(),
	timezone: z.string().optional()
});
export type UpdateProfileSchema = typeof newProfileSchema;

/**
 * A discipline cannot appear twice in one payload — the admin app writes the whole
 * set in a single INSERT … ON CONFLICT DO UPDATE, and Postgres rejects a duplicate
 * key within one statement (SQLSTATE 21000). The UI guards this client-side; this is
 * the guard that actually holds.
 *
 * Mirrors `uniqueDisciplineIds` in dental-staff-app, which is the authority.
 */
function uniqueDisciplineIds<T extends { disciplineId: string }>(rows: T[], ctx: z.RefinementCtx) {
	const seen = new Set<string>();
	rows.forEach((row, i) => {
		if (seen.has(row.disciplineId)) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: [i, 'disciplineId'],
				message: 'This discipline is listed twice.'
			});
		}
		seen.add(row.disciplineId);
	});
}

export const newCandidateDisciplinesSchema = z.object({
	// Carries no certification fields: those are written by their own single-row
	// endpoint, so a rate edit cannot clear one. See replaceCandidateDisciplines.
	disciplines: z
		.array(
			z
				.object({
					disciplineId: z.string().min(1, 'Discipline is required'),
					experienceLevelId: z.string().min(1, 'Experience level is required'),
					preferredHourlyMin: z.coerce.number().min(0, 'Minimum rate must be at least 0').int(),
					preferredHourlyMax: z.coerce.number().min(0, 'Maximum rate must be at least 0').int()
				})
				.refine((data) => data.preferredHourlyMax >= data.preferredHourlyMin, {
					message: 'Maximum rate must be greater than or equal to minimum rate',
					path: ['preferredHourlyMax']
				})
		)
		.min(1, 'Please select at least one discipline')
		.superRefine(uniqueDisciplineIds)
});

export type NewCandidateDisciplinesSchema = typeof newCandidateDisciplinesSchema;

export const fileUploadSchema = z.object({
	file: z.instanceof(File).refine((f) => f.size < 2 * 1024 * 1024, 'Max 2MB upload size.')
});

export type FileUploadSchema = typeof fileUploadSchema;

export const multiFileUploadSchema = z.object({
	files: z
		.instanceof(File)
		.refine((f) => f.size < 2 * 1024 * 1024, 'Max 2MB upload size.')
		.array()
});

export type MultiFileUploadSchema = typeof multiFileUploadSchema;

export const avatarUrlSchema = z.object({ url: z.string() });

export type AvatarUrlSchema = typeof avatarUrlSchema;

/** Document types a professional can pick for their own uploads. */
export const CANDIDATE_DOCUMENT_TYPES = [
	'RESUME',
	'LICENSE',
	'CERTIFICATE',
	'AGREEMENT',
	'OTHER'
] as const;

export const CANDIDATE_DOCUMENT_TYPE_LABELS: Record<
	(typeof CANDIDATE_DOCUMENT_TYPES)[number],
	string
> = {
	RESUME: 'Resume / CV',
	LICENSE: 'License / Registration',
	CERTIFICATE: 'Certification',
	AGREEMENT: 'Agreement',
	OTHER: 'Other'
};

/** The two document types that can act as a credential for a discipline. */
export const CREDENTIAL_DOCUMENT_TYPES = ['LICENSE', 'CERTIFICATE'] as const;

/**
 * A credential expiry as a calendar date — what `<input type="date">` submits.
 * Normalised to midnight UTC server-side; the gate reads it back the same way.
 */
/**
 * A credential expiry as a calendar date — what `<input type="date">` submits.
 *
 * A plain optional string with a refine, NOT `.regex().or(z.literal(''))`.
 * superforms introspects the schema to build and coerce form fields, and a union
 * (what `.or()` produces) is not a shape it can resolve for form-encoded data — the
 * value silently fails to arrive, which looks exactly like the user never typed it.
 *
 * Optional throughout: a dental license is held until revoked rather than expiring,
 * and a certificate attached to a document is evidence, not the governing date.
 */
const credentialExpiry = z
	.string()
	.optional()
	.refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Enter a valid date.');

export const documentUrlSchema = z.object({
	type: z.enum(CANDIDATE_DOCUMENT_TYPES).optional(),
	/** Type chosen in the upload form; applied to every file in this submission. */
	documentType: z.enum(CANDIDATE_DOCUMENT_TYPES).optional(),
	filename: z.string().optional(),
	url: z.string().optional(),
	urls: z.array(z.string()).optional(),
	createdAt: z.date().optional(),
	filesData: zJsonString.optional(),
	/**
	 * Ticking "this is a credential for one of my disciplines" sends both of these.
	 * The server additionally checks the professional holds the discipline and that
	 * the type is a credential type — rules that need the database.
	 */
	// Plain optional, not a union — see credentialExpiry above.
	documentDisciplineId: z.string().optional(),
	documentExpiryDate: credentialExpiry
});

/**
 * Retype / rename an existing document, or set its credential link and expiry.
 *
 * Every field is optional so one form action can serve the type dropdown, the
 * expiry cell and the discipline cell. `intent: 'DESIGNATE_CREDENTIAL'` is what lets
 * an APPROVED professional promote an existing document (historically everything
 * landed as type OTHER) into a credential — the admin API enforces the limits.
 */
export const documentUpdateSchema = z
	.object({
		documentId: z.string().uuid(),
		type: z.enum(CANDIDATE_DOCUMENT_TYPES).optional(),
		disciplineId: z.string().nullable().optional(),
		expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
		intent: z.literal('DESIGNATE_CREDENTIAL').optional()
	})
	.refine((d) => d.type !== undefined || d.disciplineId !== undefined || d.expiryDate !== undefined, {
		message: 'Nothing to update.'
	});

export const documentDeleteSchema = z.object({
	documentId: z.string().uuid()
});

export const addExpenseSchema = z.object({
	description: z.string().min(1, 'Description is required').max(500),
	amountDollars: z.number({ invalid_type_error: 'Amount must be a number' }).positive()
});
export type AddExpenseSchema = typeof addExpenseSchema;

/**
 * Professional availability: the weekly pattern plus the blackout dates for an
 * explicit window.
 *
 * `availableDays: null` means "never set", which means available all seven days.
 * An EMPTY array is refused — see the available_days CHECK constraint in the admin
 * app's candidate schema for why.
 *
 * `replaceFrom`/`replaceTo` declare the window this submission is authoritative
 * for. Without them a save would delete blackout rows the editor never loaded —
 * including past rows and anything outside the months on screen. This is a
 * UI<->server contract; the admin app's updateCandidateAvailability endpoint
 * replaces rows only inside it.
 */
export const candidateAvailabilitySchema = z.object({
	availableDays: z
		.array(z.number().int().min(0).max(6))
		.min(1, 'Pick at least one day you can work.')
		.max(7)
		.nullable(),
	blockedDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(1000),
	replaceFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
	replaceTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
});
export type CandidateAvailabilitySchema = typeof candidateAvailabilitySchema;
