<script lang="ts">
	import PasswordInput from '$lib/components/auth/PasswordInput.svelte';
	import * as Form from '$lib/components/ui/form';
	import * as Card from '$lib/components/ui/card';
	import * as Alert from '$lib/components/ui/alert';
	import { signUpSchema } from '$lib/config/zod-schemas';
	import type { SuperValidated } from 'sveltekit-superforms';
	import { Loader2, AlertCircle, ChevronDown } from 'lucide-svelte';
	import AuthShell from '$lib/components/auth/auth-shell.svelte';
	import { page } from '$app/stores';

	type SignUpSchema = typeof signUpSchema;

	// Carry a public-job "apply" intent across the sign-in/sign-up switch. The
	// dtss_job cookie is the source of truth; this is belt-and-braces.
	$: jobParam = $page.url.searchParams.get('job');
	$: authSwitchHref = jobParam ? `/auth/sign-in?job=${encodeURIComponent(jobParam)}` : '/auth/sign-in';

	export let form: SuperValidated<SignUpSchema>;
	export let data: { headline: string | null; referred: boolean };
</script>

<svelte:head>
	<title>Sign Up | DTSS Professionals</title>
</svelte:head>

<AuthShell>
	<Form.Root let:submitting let:errors method="POST" {form} schema={signUpSchema} let:config>
		<Card.Root class="border-border shadow-xl shadow-teal-900/5">
			<Card.Header class="space-y-1">
				<Card.Title class="text-2xl">{data.headline ?? 'Create your account'}</Card.Title>
				<Card.Description>
					Already have an account?
					<a href={authSwitchHref} class="font-medium text-primary-dark hover:underline">Sign in</a>
				</Card.Description>
			</Card.Header>
			<Card.Content class="grid gap-4">
				{#if data.referred}
					<p class="rounded-md bg-primary-soft px-3 py-2 text-sm font-semibold">You were invited by a DTSS partner.</p>
				{/if}
				{#if errors?._errors?.length}
					<Alert.Root variant="destructive">
						<AlertCircle class="h-4 w-4" />
						<Alert.Title>Error</Alert.Title>
						<Alert.Description>
							{#each errors._errors as error}
								{error}
							{/each}
						</Alert.Description>
					</Alert.Root>
				{/if}
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Form.Field {config} name="firstName">
						<Form.Item>
							<Form.Label>First name</Form.Label>
							<Form.Input />
							<Form.Validation />
						</Form.Item>
					</Form.Field>
					<Form.Field {config} name="lastName">
						<Form.Item>
							<Form.Label>Last name</Form.Label>
							<Form.Input />
							<Form.Validation />
						</Form.Item>
					</Form.Field>
				</div>
				<Form.Field {config} name="email">
					<Form.Item>
						<Form.Label>Email address</Form.Label>
						<Form.Input type="email" autocomplete="email" placeholder="you@example.com" />
						<Form.Validation />
					</Form.Item>
				</Form.Field>
				<Form.Field {config} name="password">
					<Form.Item>
						<Form.Label>Password</Form.Label>
						<PasswordInput autocomplete="new-password" strength />
						<Form.Validation />
					</Form.Item>
				</Form.Field>
				{#if !data.referred}
					<details class="group rounded-md border border-border">
						<summary
							class="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden"
						>
							Were you referred? (optional)
							<ChevronDown class="size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
						</summary>
						<div class="px-4 pb-4">
							<Form.Field {config} name="referralCode">
								<Form.Item>
									<Form.Label>Referral code or partner's email</Form.Label>
									<Form.Input autocomplete="off" autocapitalize="characters" maxlength={300} placeholder="e.g. ABCD2345" />
									<Form.Description>
										The code from your invite, or the email of the person who sent you. Leave it blank if no one did.
									</Form.Description>
									<Form.Validation />
								</Form.Item>
							</Form.Field>
						</div>
					</details>
				{/if}
				<Form.Field {config} name="terms">
					<Form.Item
						class="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border p-4"
					>
						<Form.Checkbox />
						<div class="space-y-1 leading-none">
							<Form.Label>I accept the terms and privacy policy.</Form.Label>
							<Form.Description>
								You agree to the <a href="https://www.dtstaffingsolutions.com/terms" target="_blank" rel="noopener" class="text-primary-dark underline">terms</a> and
								<a href="https://www.dtstaffingsolutions.com/privacy" target="_blank" rel="noopener" class="text-primary-dark underline">privacy policy</a>.
							</Form.Description>
						</div>
					</Form.Item>
				</Form.Field>
			</Card.Content>
			<Card.Footer>
				<Form.Button
					class="h-11 w-full text-base"
					disabled={submitting}
				>
					{#if submitting}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" /> Please wait
					{:else}
						Create account
					{/if}
				</Form.Button>
			</Card.Footer>
		</Card.Root>
	</Form.Root>
</AuthShell>
