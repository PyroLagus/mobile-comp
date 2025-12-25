<script lang="ts">
	import { onMount } from 'svelte';
	import { Handle, Position } from '@xyflow/svelte';
	import { audioNodes } from '$lib/audio/graphAudio';
	import type { ChordType, ChordNode } from '$lib/audio/chordNode';

	let { id } = $props<{ id: string }>();

	let chordNode: ChordNode;
	let chord: ChordType = $state('major');

	onMount(() => {
		const [node, _] = audioNodes.get(id)!;
		chordNode = node as ChordNode;
	});

	function changeChord(e: Event) {
		chord = (e.target as HTMLSelectElement).value as ChordType;
		chordNode.setChord(chord);
	}
</script>

<div class="node chord">
	<Handle type="target" position={Position.Left} />

	<div class="content">
		<h4>Chord</h4>

		<select onchange={changeChord} bind:value={chord}>
			<option value="unison">Unison</option>
			<option value="major">Major</option>
			<option value="minor">Minor</option>
			<option value="dim">Diminished</option>
			<option value="aug">Augmented</option>
			<option value="sus2">Sus2</option>
			<option value="sus4">Sus4</option>
			<option value="seventh">7</option>
			<option value="major7">Maj7</option>
		</select>
	</div>

	<Handle type="source" position={Position.Right} />
</div>

<style>
	.chord {
		border: 3px solid #6a4;
		border-radius: 8px;
		padding: 6px;
		background: #1a1a1a;
	}
</style>
