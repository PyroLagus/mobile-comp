<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { createSamplerNode, type SamplerNode } from '$lib/audio/samplerNode';
	import { Handle, Position } from '@xyflow/svelte';
	import { audioNodes } from '$lib/audio/graphAudio';

	let samplerNode: SamplerNode;
	let recording = $state(false);

	let { id } = $props<{
		id: string;
	}>();

	onMount(() => {
	    let [node, _] = audioNodes.get(id)!;
		samplerNode = node as SamplerNode;
	});

	onDestroy(() => {
		audioNodes.delete(id);
	});

	async function toggleRecord() {
		if (!recording) {
			await samplerNode.startRecording();
			recording = true;
		} else {
			await samplerNode.stopRecording();
			recording = false;
		}
	}

	function clearSample() {
		samplerNode.clear();
	}
</script>

<div class="node sampler-node">
	<Handle type="target" position={Position.Left} />

	<div class="sampler">
		<h3>Sampler</h3>

		<button class:recording onclick={toggleRecord}>
			{recording ? 'Stop' : 'Record'}
		</button>

		<button onclick={clearSample}> Clear </button>
	</div>

	<Handle type="source" position={Position.Right} />
</div>

<style>
	.sampler {
		border: 5px solid #448899;
		border-radius: 8px;
		padding: 6px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	button {
		padding: 6px;
		border-radius: 6px;
		cursor: pointer;
	}

	.recording {
		background: #e53935;
		color: white;
		animation: pulse 1s infinite;
	}

	@keyframes pulse {
		0% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.05);
		}
		100% {
			transform: scale(1);
		}
	}
</style>
