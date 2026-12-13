<script lang="ts">
    import type { SponsorData } from "../parser";
    import { sponsorHistory, type CountryStats } from "../utils/stats";
    import FlagWithTooltip from "./FlagWithTooltip.svelte";
    import GrowthChart from "./GrowthChart.svelte";
    import Icon from "./Icon.svelte";
    import Metrics from "./Metrics.svelte";

    const {
        sponsors,
        countries,
        showSponsors,
        onViewAll,
    }: {
        sponsors: SponsorData[];
        countries: CountryStats[];
        showSponsors: (code: string) => void;
        onViewAll: () => void;
    } = $props();
    const periods = $derived(sponsorHistory(sponsors));
    const known = $derived(countries.filter((country) => country.code));
</script>

<Metrics {periods} count={sponsors.length} countryCount={known.length} />

<div class="charts">
    <GrowthChart {periods} />
    <section class="panel">
        <div class="panel-header">
            <h2>Top countries</h2>
            <button
                class="link"
                aria-label="View all countries"
                onclick={onViewAll}
            >
                View all <Icon name="arrow" size={15} />
            </button>
        </div>

        <div class="countries">
            {#each known.slice(0, 6) as { code, count }}
                <button
                    onclick={() => showSponsors(code)}
                    title={`View ${count} sponsors`}
                >
                    <FlagWithTooltip {code} />
                    <span class="track">
                        <span
                            style:width={(count / known[0].count) * 100 + "%"}
                        ></span>
                    </span>
                    <strong>{count.toLocaleString("en-US")}</strong>
                </button>
            {:else}
                <p>No country information in this export.</p>
            {/each}
        </div>
    </section>
</div>

<style>
    .charts {
        margin-block: 20px;
        display: grid;
        grid-template-columns: 1.72fr 1fr;
        gap: 20px;
    }
    .panel-header {
        min-height: 72px;
    }
    .countries {
        padding: 0 23px 12px;
        color: var(--muted);
    }
    .countries button {
        display: grid;
        grid-template-columns: max(142px, 41%) 1fr minmax(34px, auto);
        gap: 14px;
        width: 100%;
        min-height: 41px;
        padding-block: 5px;
        color: var(--secondary);
        font-weight: 500;
    }
    .countries button:hover {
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
        background: var(--purple);
    }
    strong {
        text-align: right;
        color: var(--fg);
        font-weight: 600;
    }
    @media (max-width: 1100px) {
        .charts {
            grid-template-columns: 1.4fr 1fr;
        }
    }
    @media (max-width: 850px) {
        .charts {
            grid-template-columns: 1fr;
            margin-block: 14px;
            gap: 14px;
        }
    }
    @media (max-width: 600px) {
        .countries {
            padding: 0 15px 12px;
        }
        .countries button {
            gap: 9px;
            grid-template-columns: max(135px, 46%) 1fr minmax(32px, auto);
        }
    }
</style>
