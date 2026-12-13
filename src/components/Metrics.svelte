<script lang="ts">
    import { money, type History } from "../utils/stats";
    import Icon, { type IconName } from "./Icon.svelte";

    const {
        periods,
        count,
        countryCount,
    }: {
        periods: History;
        count: number;
        countryCount: number;
    } = $props();

    const total = $derived(
        periods.reduce((sum, period) => sum + period.amount, 0),
    );
    const showTrends = $derived(
        periods.filter((period) => period.count > 0).length >= 4,
    );
    const metrics = $derived([
        {
            label: "Total sponsored",
            icon: "heart",
            color: "var(--pink)",
            value: money(total),
            history: periods.map((p) => p.amount),
        },
        {
            label: "Total sponsors",
            icon: "users",
            color: "var(--purple)",
            value: count.toLocaleString("en-US"),
            history: periods.map((p) => p.count),
        },
        {
            label: "Avg. per sponsor",
            icon: "dollar",
            color: "var(--blue)",
            value: money(total / count),
            history: periods.map((p) => (p.count ? p.amount / p.count : 0)),
        },
        {
            label: "Countries",
            icon: "globe",
            color: "var(--teal)",
            value: countryCount.toLocaleString("en-US"),
            history: periods.map((p) => p.countries.size),
        },
    ] satisfies {
        label: string;
        icon: IconName;
        color: string;
        value: string;
        history: number[];
    }[]);

    function sparkline(values: number[]) {
        const min = Math.min(...values);
        const range = Math.max(...values) - min;
        return values
            .map((value, i) => {
                const x = (100 * i) / (values.length - 1);
                const y = range ? 32 - (28 * (value - min)) / range : 20;
                return `${x},${y}`;
            })
            .join(" ");
    }
</script>

<div class="metrics panel">
    {#each metrics as metric}
        <section style:--color={metric.color}>
            <h2>
                <span><Icon name={metric.icon} size={19} /></span>
                {metric.label}
            </h2>
            <div class="value">
                <strong>{metric.value}</strong>
                {#if showTrends}
                    {@const points = sparkline(metric.history)}
                    <svg viewBox="0 0 100 40" aria-hidden="true">
                        <title>
                            {metric.label} by first sponsorship period
                        </title>
                        <polygon
                            points={"0,40 " + points + " 100,40"}
                            fill="currentColor"
                            opacity="0.1"
                        />
                        <polyline
                            {points}
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2.3"
                            stroke-linejoin="round"
                            stroke-linecap="round"
                        />
                    </svg>
                {/if}
            </div>
        </section>
    {/each}
</div>

<style>
    .metrics {
        display: grid;
        padding-block: 22px;
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    section {
        padding: 0 24px;
        min-width: 0;
    }
    section + section {
        border-left: 1px solid var(--line);
    }
    h2,
    .value {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    h2 {
        font-size: 0.96rem;
        color: var(--secondary);
        font-weight: 550;
        letter-spacing: -0.01em;
    }
    span {
        background: color-mix(in srgb, var(--color) 11%, transparent);
        color: var(--color);
        width: 30px;
        height: 30px;
        display: grid;
        place-items: center;
        border-radius: 9px;
        flex-shrink: 0;
    }
    .value {
        margin-top: 10px;
        justify-content: space-between;
    }
    strong {
        font-size: clamp(1.6rem, 2.1vw, 1.9rem);
        letter-spacing: -0.04em;
        font-weight: 680;
        flex-shrink: 0;
        max-width: 100%;
        overflow-wrap: anywhere;
    }
    svg {
        width: 34%;
        max-width: 86px;
        min-width: 0;
        flex-shrink: 1;
        overflow: visible;
        color: var(--color);
    }
    @media (max-width: 970px) {
        .metrics {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            row-gap: 22px;
        }
        section:nth-child(3) {
            border-left: 0;
        }
    }
    @media (max-width: 600px) {
        .metrics {
            row-gap: 18px;
            padding-block: 16px;
        }
        section {
            padding: 0 14px;
        }
        h2 {
            font-size: 0.84rem;
            min-height: 30px;
            gap: 7px;
        }
        span {
            width: 26px;
            height: 26px;
            border-radius: 7px;
        }
        span :global(svg) {
            width: 16px;
        }
        .value {
            margin-top: 9px;
        }
        strong {
            font-size: clamp(1.15rem, 5.3vw, 1.45rem);
        }
        svg {
            display: none;
        }
    }
</style>
