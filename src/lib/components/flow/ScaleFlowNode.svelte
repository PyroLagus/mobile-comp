<script lang="ts">
	import { onMount } from 'svelte';
	import { Handle, Position } from '@xyflow/svelte';
	import { MODES, ROOTS } from '$lib/audio/scales';
	import type { ScaleNode } from '$lib/audio/scaleNode';
	import { audioNodes } from '$lib/audio/graphAudio';

	let { id } = $props<{ id: string }>();

	let scaleNode: ScaleNode;

	let root = $state('C');
	let scaleName = $state('Major');

	onMount(() => {
		const [node, _] = audioNodes.get(id)!;
		scaleNode = node as ScaleNode;

		scaleNode.setRoot(root);
		scaleNode.setScale(MODES[scaleName]);
	});

	function updateRoot(r: string) {
		root = r;
		scaleNode.setRoot(r);
	}

	function updateScale(name: string) {
		scaleName = name;
		scaleNode.setScale(MODES[name]);
	}
</script>

<div class="node">
	<Handle type="target" position={Position.Left} />

	<div class="scale">
		<h3>Scale</h3>

		<label>
			Root
			<select onchange={(e) => updateRoot(e.currentTarget.value)}>
				{#each ROOTS as r}
					<option value={r} selected={r === root}>{r}</option>
				{/each}
			</select>
		</label>

		<label>
			Scale
			<select onchange={(e) => updateScale(e.currentTarget.value)}>
				{#each Object.keys(MODES) as name}
					<option value={name} selected={name === scaleName}>{name}</option>
				{/each}
			</select>
		</label>
	</div>

	<Handle type="source" position={Position.Right} />
</div>

<style>
	.scale {
		border: 4px solid #4466aa;
		border-radius: 8px;
		padding: 6px;
		min-width: 120px;
	}
</style>
