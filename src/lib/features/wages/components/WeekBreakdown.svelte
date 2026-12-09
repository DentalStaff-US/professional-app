<script lang="ts">
	// One week: each assignment with regular and overtime hours, the rate, and
	// what it comes to, so the professional can check the sum themselves.
	import { centsText, hoursText, paidOnText, type ProWageWeek } from '../types';

	let { week }: { week: ProWageWeek } = $props();
</script>

<details class="group rounded-xl border bg-card shadow-card">
	<summary class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 p-4">
		<span class="min-w-0">
			<span class="block font-bold">{week.weekLabel}</span>
			<span class="block text-sm tabular-nums text-muted-foreground">
				{hoursText(week.regularHours)} h regular{#if week.overtimeHours}{' '}· {hoursText(week.overtimeHours)} h overtime{/if}
			</span>
		</span>
		<span class="shrink-0 text-lg font-extrabold tabular-nums">{centsText(week.totalCents)}</span>
	</summary>
	<ul class="divide-y border-t">
		{#each week.lines as l (l.timesheetId)}
			<li class="space-y-1 p-4 text-sm">
				<div class="flex items-start justify-between gap-3">
					<span class="min-w-0">
						<span class="block font-semibold">{l.practice ?? 'Practice'}</span>
						{#if l.requisition}<span class="block text-muted-foreground">{l.requisition}</span>{/if}
					</span>
					<a href="/timesheets/{l.timesheetId}" class="shrink-0 font-bold text-primary-dark hover:underline">Timesheet</a>
				</div>
				<dl class="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 tabular-nums text-muted-foreground">
					<dt>Regular: {hoursText(l.regularHours)} h × {centsText(l.rate * 100)}</dt>
					<dd class="text-right">{centsText(Math.round(l.regularHours * l.rate * 100))}</dd>
					{#if l.overtimeHours}
						<dt>Overtime: {hoursText(l.overtimeHours)} h × {centsText(l.rate * 150)} (1.5×)</dt>
						<dd class="text-right">{centsText(Math.round(l.overtimeHours * l.rate * 150))}</dd>
					{/if}
					{#if l.expensesCents}
						<dt>Approved expenses</dt>
						<dd class="text-right">{centsText(l.expensesCents)}</dd>
					{/if}
					<dt class="font-semibold text-foreground">{l.paidAt ? `Paid ${paidOnText(l.paidAt)}` : 'Total due'}</dt>
					<dd class="text-right font-semibold text-foreground">{centsText(l.totalCents)}</dd>
				</dl>
			</li>
		{/each}
	</ul>
</details>
