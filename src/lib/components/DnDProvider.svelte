<script module>
	import { createContext, getContext } from 'svelte';

    export type DnDContext = {
        type: string | null,
    };

    export const [getDnDContext, setDnDContext] = createContext<DnDContext>();
</script>

<script lang="ts">
	import { onDestroy, setContext, type Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	let dndcontext = $state({ type: null});

    //export const [getDnDContext, setDnDContext] = createContext<DnDContext>();
    setDnDContext(dndcontext);
    
	onDestroy(() => {
		setDnDContext({ type: null });
	});
</script>

{@render children()}
