<!-- src/lib/components/TransportNode.svelte -->
<script lang="ts">
	import { writable } from 'svelte/store';
	import { onMount } from 'svelte';
	import { type TransportNode } from '$lib/audio/transportNode';
	import { getTransportNodeContext } from '$lib/audio/graphAudio';

	let transportNode: TransportNode | undefined = $state.raw();
	let bpm = $state(0);

	let {} = $props<{}>();

	const isPlaying = writable(false);

	onMount(() => {
		transportNode = getTransportNodeContext();
		bpm = transportNode.bpm;
	});

	const handlePlay = () => {
		if (!transportNode) return;
		transportNode.start();
		isPlaying.set(true);
	};

	const handleStop = () => {
		if (!transportNode) return;
		transportNode.stop();
		isPlaying.set(false);
	};

	const getBpm = () => {
		if (!transportNode) return 100;
		return transportNode.bpm;
	};

	const setBpm = (newbpm: number) => {
		if (!transportNode) return;
		transportNode.bpm = newbpm;
		bpm = newbpm;
	}

</script>

<div class="node">
	<div class="transport">
		<h3>Transport</h3>

		<!-- Tempo Control -->
		{#if transportNode}
			<h4>
				BPM: {bpm}
			</h4>
			<input class="nodrag" type="range" min="60" max="200" bind:value={getBpm, setBpm} />
		{/if}
		<!-- Play / Stop Button -->
		{#if !$isPlaying}
			<button onclick={handlePlay}>Play</button>
		{:else}
			<button onclick={handleStop}>Stop</button>
		{/if}
	</div>
</div>

<style>
	.transport {
		text-align: center;
		gap: 5px;
		width: fit-content;
		border: 5px solid #994444;
		border-radius: 8px;
		padding: 3px;
	}

	input[type='range'] {
		width: 80%;
		margin: 10px 0;
	}

	button {
		padding: 10px;
		margin: 5px;
		background-color: #600889;
		color: white;
		border: none;
		border-radius: 5px;
		cursor: pointer;
	}

	button:hover {
		background-color: #a600bb;
	}
</style>
