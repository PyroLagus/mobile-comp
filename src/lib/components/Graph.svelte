<script lang="ts">
	import {
		SvelteFlow,
		Background,
		Controls,
		useSvelteFlow,
		BackgroundVariant
	} from '@xyflow/svelte';
	import type { Node, Edge, Connection, IsValidConnection, XYPosition } from '@xyflow/svelte';

	import SequencerFlowNode from './flow/SequencerFlowNode.svelte';
	import SynthFlowNode from './flow/SynthFlowNode.svelte';

	import TransportFlowNode from './flow/TransportFlowNode.svelte';
	import LoopFlowNode from './flow/LoopFlowNode.svelte';
	import '@xyflow/svelte/dist/style.css';
	import { audioNodes, setTransportNodeContext } from '$lib/audio/graphAudio';
	import { createSynthNode, type SynthNode } from '$lib/audio/synthNode';
	import { createLoopNode, type LoopNode } from '$lib/audio/loopNode';
	import { getDnDContext } from './DnDProvider.svelte';
	import Sidebar from './Sidebar.svelte';
	import { createTransportNode } from '$lib/audio/transportNode';
	import { createSequencerNode, type SequencerNode } from '$lib/audio/sequencerNode';
	import SamplerFlowNode from './flow/SamplerFlowNode.svelte';
	import { createSamplerNode, type SamplerNode } from '$lib/audio/samplerNode';
	import ScaleFlowNode from './flow/ScaleFlowNode.svelte';
	import { createScaleNode, type ScaleNode } from '$lib/audio/scaleNode';
	import { createChordNode } from '$lib/audio/chordNode';
	import ChordFlowNode from './flow/ChordFlowNode.svelte';
	import { nodeTypes } from './flow/nodeTypes';

	let transportNode = $state(createTransportNode());
	setTransportNodeContext(transportNode);

	function addNode(id: string, type: string, position: XYPosition) {
		let data: any = {};
		switch (type) {
			case 'synth':
				audioNodes.set(id, [createSynthNode(), 'synth']);
				break;
			case 'sequencer':
				audioNodes.set(id, [createSequencerNode(id, 16), 'sequencer']);
				data = { length: 16, getOutgoingScales: getOutgoingScales(id) };
				break;
			case 'loop':
				audioNodes.set(id, [createLoopNode(id), 'loop']);
				break;
			case 'sampler':
				audioNodes.set(id, [createSamplerNode(), 'sampler']);
				break;
			case 'scale':
				audioNodes.set(id, [createScaleNode(), 'scale']);
				break;
			case 'chord':
				audioNodes.set(id, [createChordNode(), 'chord']);
				break;
			default:
				throw Error('Invalid type ' + type);
		}
		nodes = [
			...nodes,
			{
				id,
				type,
				position,
				data,
				origin: [0.5, 0.0]
			} satisfies Node
		];
	}

	//let transportNode = getTransportNodeContext();

	let initialNodes: Node[] = [
		{
			id: 'transport',
			type: 'transport',
			position: { x: 100, y: 100 },
			data: {}
		}
	];

	let nodes = $state.raw<Node[]>(initialNodes);
	let edges = $state.raw<Edge[]>([]);
	let disconnectHandlers = new Map<string, () => void>();

	const { screenToFlowPosition } = useSvelteFlow();

	const current = getDnDContext();

	const ondragover = (event: DragEvent) => {
		event.preventDefault();

		if (event.dataTransfer) {
			event.dataTransfer.dropEffect = 'move';
		}
	};

	const ondrop = (event: DragEvent) => {
		event.preventDefault();
		if (!current.type) {
			return;
		}

		let position = screenToFlowPosition({
			x: event.clientX,
			y: event.clientY
		});

		addNode(crypto.randomUUID(), current.type, position);
	};

	const isValidConnection = (connection: Connection | Edge) => {
		const { source, target } = connection;
		let sourceNode = nodes.find((n) => n.id === source);
		if (!sourceNode) return false;
		let targetNode = nodes.find((n) => n.id === target);
		if (!targetNode) return false;

		let sourceType = sourceNode!.type!;
		let targetType = targetNode!.type!;

		if (disconnectHandlers.has(connection.source + ',' + connection.target)) {
			return false;
		}

		const validConnections = new Set<string>([
			'loop,sequencer',
			'sequencer,synth',
			'sequencer,sampler',
			'sequencer,scale',
			'sequencer,chord',
			'scale,synth',
			'scale,sampler',
			'chord,scale',
			'chord,synth',
			'chord,sampler'
		]);

		return validConnections.has(sourceType + ',' + targetType);
	};

	function getOutgoingScales(sequencerId: string): () => ScaleNode[] {
		return () => {
			return edges
				.filter((e) => e.source === sequencerId)
				.map((e) => audioNodes.get(e.target)?.[0])
				.filter((n): n is ScaleNode => (n as ScaleNode)?.setScale !== undefined);
		};
	}

	function connectEdge(connection: Connection) {
		const source = audioNodes.get(connection.source);
		const target = audioNodes.get(connection.target);

		if (!source || !target) return;
		const [sourceNode, sourceType] = source;
		const [targetNode, targetType] = target;

		const disconnect = sourceNode.connect((e) => {
			targetNode.trigger(e);
		});

			disconnectHandlers.set(connection.source + ',' + connection.target, disconnect!);
	}

	function onconnect(connection: Connection) {
		connectEdge(connection);
	}

	function ondelete({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
		for (let edge of edges) {
			const key = edge.source + ',' + edge.target;
			let disconnect = disconnectHandlers.get(key);
			if (disconnect) {
				disconnect();
				disconnectHandlers.delete(key);
			}
		}
	}

	async function onbeforedelete({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
		return {
			nodes: nodes.filter((v) => v.type != 'transport'),
			edges
		};
	}
</script>

<main>
	<SvelteFlow
		bind:nodes
		bind:edges
		{nodeTypes}
		{onconnect}
		{ondragover}
		{ondrop}
		{ondelete}
		{onbeforedelete}
		{isValidConnection}
		fitView
	>
		<Background variant={BackgroundVariant.Dots} />
		<Controls />
	</SvelteFlow>
	<Sidebar />
</main>

<style global>
	main {
		width: 100%;
		height: 100vh;
		display: flex;
		flex-direction: column-reverse;
	}
</style>
