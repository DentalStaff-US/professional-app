/**
 * platform-api GET /v1/pro/payments/wages (generated types; `npm run
 * sync:client -- --target candidate` in platform-api refreshes them).
 */
import type { components } from '$lib/server/api/generated/pro';

export type ProWagesSummary = components['schemas']['Wages'];
export type ProWageWeek = components['schemas']['WageWeek'];
export type ProWageLine = components['schemas']['WageLine'];

export const centsText = (cents: number) =>
	(cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export const hoursText = (hours: number) =>
	hours.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const paidOnText = (iso: string) =>
	new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });

/** "Nov 30 – Dec 6, 2026" for the week starting on a Monday (YYYY-MM-DD). */
export function weekLabel(weekBeginDate: string): string {
	const start = new Date(`${weekBeginDate}T00:00:00Z`);
	if (Number.isNaN(start.getTime())) return weekBeginDate;
	const end = new Date(start);
	end.setUTCDate(start.getUTCDate() + 6);
	const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
	return `${fmt(start)} – ${fmt(end)}, ${end.getUTCFullYear()}`;
}
