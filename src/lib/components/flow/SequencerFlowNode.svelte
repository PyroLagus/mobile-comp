<script lang="ts">
	import * as Tone from 'tone';
	import { onDestroy, onMount } from 'svelte';
	import { type SequencerNode } from '$lib/audio/sequencerNode';
	import { readable, writable, type Readable } from 'svelte/store';
	import type { Step } from '$lib/audio/sequencerNode'; // Import the Step type (or your step type)
	import { Handle, Position } from '@xyflow/svelte';
	import { audioNodes } from '$lib/audio/graphAudio';
	import { audioNow, SCALES } from '$lib/audio/util';
	import { degreeToLabel, formatDegreeLabel, octaveLabel } from '$lib/audio/degreeLabels';
	import type { ScaleNode } from '$lib/audio/scaleNode';
	import {
	detectChordQuality,
		MODES,
		NOTE_NAMES_FLAT,
		NOTE_NAMES_SHARP,
		prefersFlats,
		romanLabelForStep,
		type ScaleMode
	} from '$lib/audio/scales';
	import { CHORD_INTERVALS, diatonicSeventh, diatonicTriad } from '$lib/audio/chordUtils';

	let { id, data } = $props<{
		id: string;
		data: {
			length: number;
			getOutgoingScales: () => ScaleNode[];
		};
	}>();

	let uiTick = $state(0);

	const raf = () => {
		uiTick++;
		requestAnimationFrame(raf);
	};

	onMount(() => {
		raf();
	});

	const now = audioNow;

	const CHROMATIC_LENGTH = 12;

	export const scaleRoot = writable(0); // C
	export const scaleMode = writable<ScaleMode>('ionian');
	export const snapToScale = writable(true);

	type LabelMode = 'chromatic' | 'note' | 'roman';
	const labelMode = writable<LabelMode>('note');

	// Create a writable store for sequencer steps, specify the type of Step[]
	const steps = writable<Step[]>([]);

	let sequencerNode: SequencerNode | undefined;

	type GhostPlayhead = {
		time: number; // Tone time (AudioContext time)
		durationSeconds: number;
		loopId: string;
	};

	let cleanupId: number;

	const ghostPlayheads = $state<Record<number, GhostPlayhead[]>>({});

	const loopColors = new Map<string, string>();

	const getLoopColor = (loopId: string) => {
		if (!loopColors.has(loopId)) {
			const hue = Math.floor(Math.random() * 360);
			loopColors.set(loopId, `hsl(${hue}, 80%, 55%)`);
		}
		return loopColors.get(loopId)!;
	};

	function isPlayheadActive(p: GhostPlayhead) {
		const now = Tone.now();
		let tick = uiTick;
		return now >= p.time && now <= p.time + p.durationSeconds;
	}

	function incrementDegree(step: number, delta: number) {
		const scale = MODES[$scaleMode];
		//const current = sequencerNode!.steps[step].root;
		const current = steps.update((steps) => {
			const newSteps = steps;
			const current = steps[step].root;
			const idx = scale.findLastIndex((n) => n <= (current - $scaleRoot + 12) % 12);
			const next = scale[(idx + delta + scale.length) % scale.length];
			newSteps[step].root = (next + $scaleRoot) % 12;
			return newSteps;
		});
	}

	function incrementChromatic(step: number, delta: number) {
		//const current = sequencerNode!.steps[step].root;
		const current = steps.update((steps) => {
			const newSteps = steps;
			const current = steps[step].root;
			const next = (current + delta) % 12;

			newSteps[step].root = (next + 12) % 12;
			return newSteps;
		});
	}

	onMount(() => {
		// Create sequencer and initialize steps
		let [node, _] = audioNodes.get(id)!;
		sequencerNode = node as SequencerNode;

		// Set initial steps
		steps.set(sequencerNode.steps);

		const unsubscribe = sequencerNode.connectPlayhead((e) => {
			const step = e.step;

			ghostPlayheads[step] ??= [];

			// lazy cleanup here
			const now = Tone.now();
			ghostPlayheads[step] = ghostPlayheads[step].filter((p) => now <= p.time + p.durationSeconds);

			ghostPlayheads[step].push({
				time: e.time,
				loopId: e.sourceId,
				durationSeconds: e.durationSeconds
			});
		});

		return unsubscribe;
	});

	onMount(() => {
		cleanupId = Tone.getTransport().scheduleRepeat((time) => {
			for (const step in ghostPlayheads) {
				const active = ghostPlayheads[step].filter(
					(p) => time >= p.time && time <= p.time + p.durationSeconds
				);
				if (active.length === 0) {
					delete ghostPlayheads[step];
				} else {
					ghostPlayheads[step] = active;
				}
			}
		}, '128n');

		return () => {
			Tone.getTransport().clear(cleanupId);
		};
	});

	onDestroy(() => {
		audioNodes.delete(id);
	});

	// Using $effect to reactively update the steps whenever the sequencer changes
	$effect(() => {
		if (sequencerNode) {
			steps.set(sequencerNode.steps);
		}
	});

	const LOOP_COLORS = ['#05f18f', '#ff7a18', '#5e60ce', '#ffd166', '#ef476f'];

	function colorForLoop(loopId: string) {
		let hash = 0;
		for (let i = 0; i < loopId.length; i++) {
			hash = (hash + loopId.charCodeAt(i)) % LOOP_COLORS.length;
		}
		return LOOP_COLORS[hash];
	}

	// Function to toggle steps in the sequencer
	const toggleStep = (stepIndex: number) => {
		steps.update((steps) => {
			const newSteps = [...steps];
			newSteps[stepIndex].active = !newSteps[stepIndex].active;
			return newSteps;
		});
	};

	function changeOctave(i: number, delta: number) {
		steps.update((steps) => {
			const newSteps = [...steps];
			const newOctave = newSteps[i].octave + delta;

			if (newOctave < 0) return newSteps;

			newSteps[i].octave = newSteps[i].octave + delta;
			return newSteps;
		});
	}

	// Function to change the note of a step
	const changeNote = (stepIndex: number, direction: 'up' | 'down') => {
		steps.update((steps) => {
			const newSteps = [...steps];
			if (direction === 'up') newSteps[stepIndex].root = newSteps[stepIndex].root + 1;
			if (direction === 'down') newSteps[stepIndex].root = newSteps[stepIndex].root - 1;
			return newSteps;
		});
	};

	function labelForStep(step: Step) {
		if ($labelMode === 'chromatic') {
			return `${step.root}`;
		}

		const scale = MODES[$scaleMode];
		const rel = (step.root - $scaleRoot + 12) % 12;
		const degree = scale.indexOf(rel);

		// ── Roman numerals ─────────────────────
		if ($labelMode === 'roman') {
			return romanLabelForStep(step.root, step.intervals, $scaleRoot, $scaleMode);
		}

		// ── Note names ─────────────────────────
		const names = prefersFlats($scaleRoot) ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;

		const quality: string = detectChordQuality(step.intervals);
		let suffix = '';
		if (quality === 'min') suffix = 'm';
		if (quality === 'min7') suffix = 'm7';
		if (quality === 'maj7') suffix = '7';
		if (quality === 'dom7') suffix = '<sup>7</sup>';
		if (quality === 'dim') suffix = '<sub>7</sub>';
		if (quality === 'aug') suffix = suffix + '+';

		return `${names[step.root]}${suffix}${step.octave}`;
	}

	function handleKeydown(e: KeyboardEvent, i: number) {
		if (e.key === 'ArrowUp') {
			e.preventDefault();

			if (e.shiftKey) {
				changeOctave(i, +1);
			} else if (e.altKey) {
				incrementChromatic(i, +1);
			} else {
				incrementDegree(i, +1);
			}
		}

		if (e.key === 'ArrowDown') {
			e.preventDefault();

			if (e.shiftKey) {
				changeOctave(i, -1);
			} else if (e.altKey) {
				incrementChromatic(i, -1);
			} else {
				incrementDegree(i, -1);
			}
		}

		handleChordHotkey(e, i);
		handleHarmonyHotkey(e, i);
	}

	function setChord(stepIndex: number, chord: number[] | undefined) {
		steps.update((s) => {
			const newSteps = [...s];
			newSteps[stepIndex].intervals = chord;
			return newSteps;
		});
	}

	function setInversion(stepIndex: number, inversion: number | undefined) {
		steps.update((s) => {
			const newSteps = [...s];
			newSteps[stepIndex].inversion = inversion;
			return newSteps;
		});
	}

	function toggleSlash(step: number) {}

	function clearChord(stepIndex: number) {
		setChord(stepIndex, undefined);
		setInversion(stepIndex, undefined);
	}

	function stepKind(step: Step) {
		if (!step.intervals || step.intervals.length === 0) return 'note';
		if (step.intervals.length === 3) return 'triad';
		if (step.intervals.length === 4) return 'seventh';
		return 'cluster';
	}

	function handleChordHotkey(e: KeyboardEvent, stepIndex: number) {
		switch (e.key.toLowerCase()) {
			case 'm':
				setChord(stepIndex, CHORD_INTERVALS.minor!);
				break;
			case 'j':
				setChord(stepIndex, CHORD_INTERVALS.major!);
				break;
			case 'd':
				setChord(stepIndex, CHORD_INTERVALS.diminished!);
				break;
			case 'a':
				setChord(stepIndex, CHORD_INTERVALS.augmented!);
				break;
			case '2':
				setChord(stepIndex, CHORD_INTERVALS.sus2!);
				break;
			case '4':
				setChord(stepIndex, CHORD_INTERVALS.sus4!);
				break;
			case 'y':
				setChord(stepIndex, CHORD_INTERVALS.min7!);
				break;
			case 'x':
				setChord(stepIndex, CHORD_INTERVALS.maj7!);
				break;
			case 'z':
				setChord(stepIndex, CHORD_INTERVALS.dom7!);
				break;
			case '0':
				clearChord(stepIndex);
				break;
		}
	}

	function handleHarmonyHotkey(e: KeyboardEvent, i: number) {
		const step = $steps[i];
		const scale = MODES[$scaleMode];
		const degree = scale.indexOf(step.root);

		if (degree === -1) return;

		switch (e.key) {
			case 't':
				setChord(i, diatonicTriad(scale, degree));
				break;

			case '7':
				setChord(i, diatonicSeventh(scale, degree));
				break;

			case '[':
				setInversion(i, (step.inversion ?? 0) - 1);
				break;

			case ']':
				setInversion(i, (step.inversion ?? 0) + 1);
				break;

			case '\\':
				toggleSlash(i);
				break;
		}
	}

	// Listen for mouse wheel events to change notes
	const handleWheel = (e: WheelEvent, stepIndex: number) => {
		const direction = e.deltaY < 0 ? 'up' : 'down';
		changeNote(stepIndex, direction);
	};

	// Track if the button is focused (by mouse hover)
	const handleFocus = (e: MouseEvent, stepIndex: number) => {
		const button = e.currentTarget as HTMLButtonElement;
		button.focus(); // Focus the button when hovered
	};

	const handleBlur = (e: MouseEvent) => {
		const button = e.currentTarget as HTMLButtonElement;
		button.blur(); // Remove focus when mouse leaves
	};
</script>

<div class="node">
	<Handle type="target" position={Position.Left} />
	<div class="controls">
		<select bind:value={$labelMode}>
			<option value="note">Notes</option>
			<option value="roman">Roman</option>
			<option value="chromatic">Chromatic</option>
		</select>

		<select bind:value={$scaleRoot}>
			{#each NOTE_NAMES_SHARP as name, i}
				<option value={i}>{name}</option>
			{/each}
		</select>

		<select bind:value={$scaleMode}>
			<option value="ionian">Ionian (Major)</option>
			<option value="dorian">Dorian</option>
			<option value="phrygian">Phrygian</option>
			<option value="lydian">Lydian</option>
			<option value="mixolydian">Mixolydian</option>
			<option value="aeolian">Aeolian (Minor)</option>
			<option value="locrian">Locrian</option>
		</select>
	</div>

	{#if $steps}
		<div class="sequencer">
			{#each $steps as step, i}
				{@const ghosts = ghostPlayheads[i] ?? []}
				<button
					class="pad nowheel
						{step.active ? 'active' : ''}
						{ghostPlayheads[i]?.some(isPlayheadActive) ? 'ghost' : ''}
						{stepKind(step)}
						{step.inversion ? 'inverted' : ''}
						{step.bassOffset !== undefined ? 'slash' : ''}"
					style="
						--ghost-count: {ghosts.length};
						--ghost-color: {ghosts.length ? getLoopColor(ghosts[0].loopId) : 'transparent'};"
					onclick={() => toggleStep(i)}
					onwheel={(e) => handleWheel(e, i)}
					onkeydown={(e) => handleKeydown(e, i)}
					onmouseenter={(e) => handleFocus(e, i)}
					onmouseleave={handleBlur}
					tabindex="0"
				>
					<div class="degree">
						{@html labelForStep(step)}
						<!-- TODO -->
					</div>

					<div class="octave">
						{step.octave!}
					</div>
				</button>
			{/each}
		</div>
	{/if}
	<Handle type="source" position={Position.Right} />
</div>

<style>
	.sequencer {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 5px;
		width: fit-content;
		border: 5px solid #994444;
		border-radius: 8px;
		padding: 3px;
		z-index: 1;
	}

	.pad {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;

		width: 56px;
		height: 56px;
		border-radius: 8px;
		border: 1px solid #888;
		background-color: #ccc;
		padding: 10px;
		border: none;
		cursor: pointer;
		font-size: 12px;
		cursor: pointer;
		user-select: none;
		position: relative;
		transition: background-color 0.05s linear;
	}

	.degree {
		font-size: 14px;
		font-weight: bold;
	}

	.octave {
		font-size: 10px;
		opacity: 0.6;
	}

	.pad.active {
		background-color: #600889;
	}

	/* base ghost */
	.pad.ghost:not(.active) {
		background-color: color-mix(
			in srgb,
			var(--ghost-color),
			transparent calc(70% - (var(--ghost-count) * 10%))
		);
	}

	.pad.ghost {
		box-shadow: 0 0 6px rgba(80, 200, 255, 0.35);
	}

	.pad.active.ghost {
		background-color: color-mix(in srgb, #600889 70%, #05f18f 30%);
	}

	@keyframes ghostPulse {
		from {
			transform: scale(1.08);
		}
		to {
			transform: scale(1);
		}
	}

	.pad.note {
		border-style: solid;
	}

	.pad.triad {
		border-style: double;
	}

	.pad.seventh {
		border-style: dashed;
	}

	.pad.cluster {
		border-style: dotted;
	}

	.pad.inverted::after {
		content: '↺';
		position: absolute;
		top: 2px;
		right: 4px;
		font-size: 10px;
		opacity: 0.7;
	}

	.pad.slash::before {
		content: '/';
		position: absolute;
		bottom: 2px;
		right: 4px;
		font-size: 12px;
		opacity: 0.7;
	}
</style>
