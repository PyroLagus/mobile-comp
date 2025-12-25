<!-- src/lib/components/SynthNodeComponent.svelte -->
<script lang="ts">
	import * as Tone from 'tone';
	import { onDestroy, onMount } from 'svelte';
	import { writable } from 'svelte/store';
	import { type SynthNode } from '$lib/audio/synthNode';
	import { Handle, Position } from '@xyflow/svelte';
	import { audioNodes } from '$lib/audio/graphAudio';

	let { id } = $props<{
		id: string;
	}>();

	let synthNode: SynthNode;
	const oscillatorType = writable<'sine' | 'square' | 'sawtooth' | 'triangle'>('sine'); // Default to 'sine'
	const adsr = writable({ attack: 0.1, decay: 0.1, sustain: 0.8, release: 1 });

	// Create the SynthNode on mount
	onMount(() => {
		let [node, _] = audioNodes.get(id)!;
		synthNode = node as SynthNode;
	});

	onDestroy(() => {
		audioNodes.delete(id);
	});

	const getTriggerCallback = () => {
		return synthNode.trigger;
	};

	// Function to update the oscillator type
	const changeOscillatorType = (type: 'sine' | 'square' | 'sawtooth' | 'triangle') => {
		//synthNode.setOscillatorType(type);
		oscillatorType.set(type);
	};

	// Function to update ADSR settings
	const changeADSR = (attack: number, decay: number, sustain: number, release: number) => {
		synthNode.setADSR(attack, decay, sustain, release);
		adsr.set({ attack, decay, sustain, release });
	};
</script>

<div class="node">
	<Handle type="target" position={Position.Left} />
	<div class="synth">
		<h3>Synth Node</h3>

		<!-- Oscillator Type Control -->
		<div>
			<label>Oscillator Type</label>
			<select
				onchange={(e) =>
					changeOscillatorType(
						e.currentTarget.value as 'sine' | 'square' | 'sawtooth' | 'triangle'
					)}
			>
				<option value="sine">Sine</option>
				<option value="square">Square</option>
				<option value="sawtooth">Sawtooth</option>
				<option value="triangle">Triangle</option>
			</select>
		</div>

		<!-- ADSR Controls -->
		<div>
			<label>Attack</label>
			<input
				type="range"
				min="0"
				max="2"
				step="0.1"
				oninput={(e) =>
					changeADSR(parseFloat(e.currentTarget.value), $adsr.decay, $adsr.sustain, $adsr.release)}
			/>
		</div>
		<div>
			<label>Decay</label>
			<input
				type="range"
				min="0"
				max="2"
				step="0.01"
				oninput={(e) =>
					changeADSR($adsr.attack, parseFloat(e.currentTarget.value), $adsr.sustain, $adsr.release)}
			/>
		</div>
		<div>
			<label>Sustain</label>
			<input
				type="range"
				min="0"
				max="1"
				step="0.1"
				oninput={(e) =>
					changeADSR($adsr.attack, $adsr.decay, parseFloat(e.currentTarget.value), $adsr.release)}
			/>
		</div>
		<div>
			<label>Release</label>
			<input
				type="range"
				min="0"
				max="2"
				step="0.1"
				oninput={(e) =>
					changeADSR($adsr.attack, $adsr.decay, $adsr.sustain, parseFloat(e.currentTarget.value))}
			/>
		</div>
	</div>
	<Handle type="source" position={Position.Right} />
</div>

<style>
	.synth {
		gap: 5px;
		width: fit-content;
		border: 5px solid #994444;
		border-radius: 8px;
		padding: 3px;
	}
</style>
