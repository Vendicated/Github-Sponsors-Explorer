<script lang="ts">
    import type { SponsorData } from "../parser";
    import { sponsorHistory, type CountryStats } from "../utils/stats";
    import CountryBars from "./CountryBars.svelte";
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
            <CountryBars countries={known.slice(0, 6)} {showSponsors} />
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
    }
</style>
