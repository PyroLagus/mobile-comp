<script lang="ts">
	import Graph from '$lib/components/Graph.svelte';
	import { SvelteFlowProvider } from '@xyflow/svelte';
	import DnDProvider from './DnDProvider.svelte';
	import '@xyflow/svelte/dist/style.css';
	import '$lib/assets/xy-theme.css';

	let started = $state(false);

	async function startApp() {
		const Tone = await import('tone');
		await Tone.start();
		started = true;
	}
</script>

{#if !started}
	<div class="launch-screen">
		<button class="start-button" onclick={startApp}>Start</button>
	</div>
{:else}
	<SvelteFlowProvider>
		<DnDProvider>
			<Graph />
		</DnDProvider>
	</SvelteFlowProvider>
{/if}

<style>
	.launch-screen {
		width: 100%;
		height: 100vh;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.start-button {
		display: block;
		border: 5px solid #994444;
		gap: 5px;
		width: fit-content;
		border-radius: 8px;
		padding: 20px;
	}
</style>
