<script lang="ts">
	import { type LoopNode } from '$lib/audio/loopNode';
	import { onDestroy, onMount } from 'svelte';
	import { Handle, Position } from '@xyflow/svelte';
	import { audioNodes } from '$lib/audio/graphAudio';
	import { writable } from 'svelte/store';

	let { id } = $props<{
		id: string;
	}>();

	let loopNode: LoopNode;
	const isPlaying = writable(false);
	onMount(() => {
		let [node, _] = audioNodes.get(id)!;
		loopNode = node as LoopNode;
	});

	onDestroy(() => {
		audioNodes.delete(id);
	});

	const handlePlay = () => {
		loopNode.start();
		isPlaying.set(true);
	};

	const handleStop = () => {
		loopNode.stop();
		isPlaying.set(false);
	};

	const intervals = ['4n', '1n', '2n', '8n', '16n', '32n', '64n'];
	const durations = ['16n', '1n', '2n', '4n', '8n', '32n', '64n', '128n'];
</script>

<div class="node">
	<div class="loop">
		<h3>Loop</h3>
		<!--
		<input type="text" id="pulse-interval" name="pulse-interval" pattern="([0-9]\.[0-9]+)|(@?[1-9][0-9]*(n|t|m|n\.)*)|([0-9]+:[0-9]+(:[0-9]+)?)" />
	-->
		<select onchange={(e) => loopNode.setPulse((e.currentTarget as HTMLSelectElement).value)}>
			{#each intervals as i}
				<option value={i}>{i}</option>
			{/each}
		</select>
		<select onchange={(e) => loopNode.setDuration((e.currentTarget as HTMLSelectElement).value)}>
			{#each durations as i}
				<option value={i}>{i}</option>
			{/each}
		</select>
		{#if !$isPlaying}
			<button onclick={handlePlay}>Play</button>
		{:else}
			<button onclick={handleStop}>Stop</button>
		{/if}
		<Handle type="source" position={Position.Right} />
	</div>
</div>

<style>
	:invald {
		background-color: #bb0000;
	}
	.loop {
		text-align: center;
		gap: 5px;
		width: fit-content;
		border: 5px solid #994444;
		border-radius: 8px;
		padding: 3px;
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
