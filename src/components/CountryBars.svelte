<script lang="ts">
    import { money, type CountryStats } from "../utils/stats";
    import FlagWithTooltip from "./FlagWithTooltip.svelte";

    const {
        countries,
        showSponsors,
        metric = "count",
        active,
        onHighlight,
    }: {
        countries: CountryStats[];
        showSponsors: (code: string) => void;
        metric?: "count" | "total";
        active?: string;
        onHighlight?: (code?: string) => void;
    } = $props();

    const maximum = $derived(countries[0]?.[metric] ?? 0);
</script>

<div class="countries">
    {#each countries as country (country.code)}
        {@const value = country[metric]}
        {@const share = maximum > 0 ? Math.max(0, value) / maximum : 0}
        <button
            class:active={active === country.code}
            onclick={() => showSponsors(country.code)}
            onpointermove={() => onHighlight?.(country.code)}
            onpointerleave={() => onHighlight?.()}
            onfocus={() => onHighlight?.(country.code)}
            onblur={() => onHighlight?.()}
            title={onHighlight ? undefined : `View ${country.count} sponsors`}
        >
            <FlagWithTooltip code={country.code} />
            <span class="track">
                <span style:width={share * 100 + "%"}></span>
            </span>
            <strong>
                {metric === "total"
                    ? money(value)
                    : value.toLocaleString("en-US")}
            </strong>
        </button>
    {:else}
        <p>No country information in this export.</p>
    {/each}
</div>

<style>
    .countries {
        display: grid;
        grid-template-columns: max(142px, 41%) 1fr max-content;
        column-gap: 14px;
    }
    p,
    button {
        grid-column: 1 / -1;
    }
    button {
        display: grid;
        grid-template-columns: subgrid;
        column-gap: inherit;
        min-height: 41px;
        padding-block: 5px;
        outline-offset: -2px;
        color: var(--secondary);
        font-weight: 500;
    }
    button:hover,
    .active {
        color: var(--accent);
    }
    .track {
        height: 7px;
        background: var(--hover);
        border-radius: 4px;
    }
    .track span {
        height: 100%;
        display: block;
        border-radius: inherit;
        background: var(--bar-color, var(--purple));
    }
    .active .track span {
        background: var(--pink);
    }
    strong {
        min-width: 32px;
        text-align: right;
        color: var(--fg);
        font-weight: 600;
    }
    @media (max-width: 600px) {
        .countries {
            column-gap: 9px;
            grid-template-columns: min(135px, 46%) 1fr max-content;
        }
    }
</style>
