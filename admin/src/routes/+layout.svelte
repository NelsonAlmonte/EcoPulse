<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { createBrowserClient } from '@supabase/ssr';
	import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$env/static/public';
	import { invalidate } from '$app/navigation';
	import { userSession } from '$lib/store/userSession.svelte';
	import favicon from '$lib/assets/favicon.svg';

	let { data, children } = $props();
	$effect(() => {
		userSession.user = data.loggedUser;
	});

	onMount(() => {
		const supabase = createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY);
		const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
			if (session?.access_token !== data.session?.access_token) {
				void invalidate('supabase:auth');
			}
		});
		return () => subscription.unsubscribe();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>EcoPulse - Admin</title>
</svelte:head>

{@render children?.()}
