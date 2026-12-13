<script lang="ts">
    import { alpha3ToEmoji, alpha3ToAlpha2 } from "../utils/countries";
    import { countryName } from "../utils/stats";
    import Icon from "./Icon.svelte";

    const { code }: { code: string } = $props();
</script>

<span class="country" title={countryName(code)}>
    {#if alpha3ToAlpha2(code)}
        <span aria-hidden="true">{alpha3ToEmoji(code)}</span>
    {:else}
        <Icon name="globe" />
    {/if}
    {countryName(code)}
</span>

<style>
    .country {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        text-align: left;
    }
    .country span {
        font-size: 1.25rem;
        line-height: 1;
    }
</style>
