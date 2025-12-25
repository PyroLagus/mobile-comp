<script lang="ts">
	import { getDnDContext } from './DnDProvider.svelte';
	import { nodeTypes } from './flow/nodeTypes';

	const dndcontext = getDnDContext();

	const onDragStart = (event: DragEvent, nodeType: string) => {
		if (!event.dataTransfer) {
			return null;
		}

		dndcontext.type = nodeType;

		event.dataTransfer.effectAllowed = 'move';
	};
</script>

<aside>
	<div class="label">You can drag these nodes to the pane below.</div>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="nodes-container">
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		{#each Object.keys(nodeTypes).filter((s) => s !== 'transport') as type}
			<div
				class="${type}-node node"
				on:dragstart={(event) => onDragStart(event, type)}
				draggable={true}
			>
				{type} node
			</div>
		{/each}
	</div>
</aside>

<style>
	aside {
		width: 100%;
		background: #fff;
		font-size: 12px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}

	.label {
		margin: 1rem 0;
		font-size: 0.9rem;
	}

	.nodes-container {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.node {
		margin: 0.5rem;
		border: 1px solid #111;
		padding: 0.5rem 1rem;
		font-weight: 700;
		border-radius: 5px;
		cursor: grab;
	}
</style>
