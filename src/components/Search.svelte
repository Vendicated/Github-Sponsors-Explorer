<script lang="ts">
    import Icon from "./Icon.svelte";

    let {
        value = $bindable(),
        placeholder,
    }: { value: string; placeholder: string } = $props();
</script>

<label>
    <Icon name="search" size={17} />
    <input type="search" aria-label={placeholder} {placeholder} bind:value />
</label>

<style>
    label {
        display: flex;
        position: relative;
        align-items: center;
        min-width: 0;
        width: min(100%, 320px);
        color: var(--muted);
    }
    label :global(svg) {
        position: absolute;
        left: 12px;
    }
    input {
        width: 100%;
        padding-left: 37px;
    }
</style>
