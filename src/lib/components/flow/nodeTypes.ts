	import LoopFlowNode from './LoopFlowNode.svelte'
    import TransportFlowNode from './TransportFlowNode.svelte';
    import SequencerFlowNode from './SequencerFlowNode.svelte';
    import SynthFlowNode from './SynthFlowNode.svelte';
    import SamplerFlowNode from './SamplerFlowNode.svelte';
    import ScaleFlowNode from './ScaleFlowNode.svelte';
    import ChordFlowNode from './ChordFlowNode.svelte';

    export const nodeTypes = {
		loop: LoopFlowNode,
		transport: TransportFlowNode,
		sequencer: SequencerFlowNode,
		synth: SynthFlowNode,
		sampler: SamplerFlowNode,
		scale: ScaleFlowNode,
		chord: ChordFlowNode
	};