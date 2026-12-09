/**
 * The admin app's GET /api/external/wages response (dental-staff-app
 * src/lib/features/wages/proWages.ts). Copied, not shared: keep in step.
 */
export type ProWageLine = {
	timesheetId: string;
	practice: string | null;
	requisition: string | null;
	regularHours: number;
	overtimeHours: number;
	/** Dollars per hour. */
	rate: number;
	wagesCents: number;
	expensesCents: number;
	totalCents: number;
	/** ISO timestamp when marked paid; null while due. */
	paidAt: string | null;
};

export type ProWageWeek = {
	weekBeginDate: string;
	weekLabel: string;
	hours: number;
	regularHours: number;
	overtimeHours: number;
	wagesCents: number;
	expensesCents: number;
	totalCents: number;
	lines: ProWageLine[];
};

export type ProWagesSummary = {
	due: { totalCents: number; wagesCents: number; expensesCents: number; weeks: ProWageWeek[] };
	awaitingApproval: { hours: number; timesheets: number };
	paid: { year: number; years: number[]; totalCents: number; weeks: ProWageWeek[] };
};

export const centsText = (cents: number) =>
	(cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export const hoursText = (hours: number) =>
	hours.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const paidOnText = (iso: string) =>
	new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
