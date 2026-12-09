<script lang="ts">
	/**
	 * Wages: what the professional is owed now (approved, not yet paid, plus
	 * approved expenses), and what DTSS has paid them in a calendar year, by the
	 * date it was paid. Each week opens to show how it adds up.
	 */
	import { goto } from '$app/navigation';
	import { Hourglass, PartyPopper, Wallet } from 'lucide-svelte';
	import EmptyState from '$dtss/EmptyState.svelte';
	import Notice from '$dtss/Notice.svelte';
	import Page from '$dtss/Page.svelte';
	import PageHeader from '$dtss/PageHeader.svelte';
	import { centsText, hoursText, type ProWagesSummary } from '../types';
	import WeekBreakdown from './WeekBreakdown.svelte';

	let { wages, loadError }: { wages: ProWagesSummary | null; loadError?: string } = $props();

	function pickYear(e: Event) {
		const year = (e.currentTarget as HTMLSelectElement).value;
		goto(`/wages?year=${year}`, { noScroll: true, keepFocus: true });
	}
</script>

<svelte:head><title>Wages | DTSS</title></svelte:head>

<Page>
	<PageHeader title="Wages" description="What you're owed for approved hours, and what you've been paid." />

	{#if !wages}
		<Notice tone="warning" title="We couldn't load your wages">{loadError ?? 'Please try again in a moment.'}</Notice>
	{:else}
		<section aria-labelledby="due-heading" class="space-y-3">
			<div class="rounded-2xl bg-gradient-to-br from-teal-50 via-white to-emerald-50 p-5 ring-1 ring-primary/15 sm:p-6">
				<h2 id="due-heading" class="text-overline uppercase text-primary-dark">Wages due</h2>
				<p class="mt-1 text-4xl font-extrabold tabular-nums">{centsText(wages.due.totalCents)}</p>
				<p class="mt-1 text-sm text-muted-foreground">
					{centsText(wages.due.wagesCents)} for approved hours{#if wages.due.expensesCents}{' '}+ {centsText(wages.due.expensesCents)} approved expenses{/if}.
				</p>
				{#if wages.awaitingApproval.timesheets > 0}
					<p class="mt-3 flex items-center gap-2 text-sm font-semibold">
						<Hourglass class="size-4 shrink-0" aria-hidden="true" />
						{hoursText(wages.awaitingApproval.hours)} h on {wages.awaitingApproval.timesheets}
						{wages.awaitingApproval.timesheets === 1 ? 'timesheet is' : 'timesheets are'} waiting for the practice to approve. They're added here once approved.
					</p>
				{/if}
			</div>
			{#if wages.due.weeks.length}
				<ul class="space-y-3">
					{#each wages.due.weeks as week (week.weekBeginDate)}<li><WeekBreakdown {week} /></li>{/each}
				</ul>
			{:else}
				<EmptyState icon={PartyPopper} title="Nothing due right now" description="Once a practice approves your timesheet, what you're owed shows up here." />
			{/if}
		</section>

		<section aria-labelledby="paid-heading" class="space-y-3">
			<div class="flex flex-wrap items-end justify-between gap-3">
				<div>
					<h2 id="paid-heading" class="text-h3">Wages paid in {wages.paid.year}</h2>
					<p class="text-2xl font-extrabold tabular-nums">{centsText(wages.paid.totalCents)}</p>
				</div>
				{#if wages.paid.years.length > 1}
					<label class="flex items-center gap-2 text-sm font-semibold">
						Year
						<select class="min-h-11 rounded-md border bg-background px-3" value={String(wages.paid.year)} onchange={pickYear}>
							{#each wages.paid.years as y (y)}<option value={String(y)}>{y}</option>{/each}
						</select>
					</label>
				{/if}
			</div>
			<p class="text-sm text-muted-foreground">Counted by the date DTSS paid you, including approved expenses.</p>
			{#if wages.paid.weeks.length}
				<ul class="space-y-3">
					{#each wages.paid.weeks as week (week.weekBeginDate)}<li><WeekBreakdown {week} /></li>{/each}
				</ul>
			{:else}
				<EmptyState icon={Wallet} title={`No wages paid in ${wages.paid.year} yet`} description="Paid weeks appear here once DTSS marks your wages paid." />
			{/if}
		</section>
	{/if}
</Page>
