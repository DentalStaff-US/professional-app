<script lang="ts">
	// Home: what the professional is owed right now, front and centre. Owed =
	// approved hours not yet paid, plus approved expenses; hours a practice
	// hasn't approved yet are shown underneath, not counted.
	import { ChevronRight, Wallet } from 'lucide-svelte';
	import IconSquare from '$dtss/IconSquare.svelte';
	import { centsText, hoursText, type ProWagesSummary } from '../types';

	let { wages }: { wages: ProWagesSummary } = $props();

	const due = $derived(wages.due);
	const awaiting = $derived(wages.awaitingApproval);
	const weeks = $derived(due.weeks.length);
</script>

<section aria-labelledby="wages-due-heading">
	<a
		href="/wages"
		class="block rounded-2xl border bg-card p-5 shadow-card transition duration-fast hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
	>
		<div class="flex items-start gap-4">
			<IconSquare icon={Wallet} tone={due.totalCents > 0 ? 'positive' : 'neutral'} />
			<div class="min-w-0 flex-1">
				<h2 id="wages-due-heading" class="text-overline uppercase text-muted-foreground">Wages due</h2>
				<p class="mt-1 text-3xl font-extrabold tabular-nums">{centsText(due.totalCents)}</p>
				<p class="mt-1 text-sm text-muted-foreground">
					{#if due.totalCents > 0}
						For approved hours across {weeks} {weeks === 1 ? 'week' : 'weeks'}{#if due.expensesCents}, including {centsText(due.expensesCents)} in expenses{/if}.
					{:else}
						You're paid up for every approved timesheet.
					{/if}
				</p>
				{#if awaiting.timesheets > 0}
					<p class="mt-2 text-sm font-semibold">
						Plus {hoursText(awaiting.hours)} h waiting for the practice to approve ({awaiting.timesheets}
						{awaiting.timesheets === 1 ? 'timesheet' : 'timesheets'}).
					</p>
				{/if}
			</div>
		</div>
		<span class="mt-4 flex items-center gap-1 border-t pt-3 text-sm font-bold text-primary-dark">
			View wages due and paid <ChevronRight class="size-4" aria-hidden="true" />
		</span>
	</a>
</section>
