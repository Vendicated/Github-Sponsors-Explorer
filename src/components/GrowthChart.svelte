<script lang="ts">
    import type { History } from "../utils/stats";

    const { periods }: { periods: History } = $props();

    let cumulative = $state(false);
    let width = $state(600);
    let hovered = $state<number | null>(null);
    const height = 201;

    const shortMonth = new Intl.DateTimeFormat("en-US", {
        month: "short",
        timeZone: "UTC",
    });
    const fullMonth = new Intl.DateTimeFormat("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });

    const counts = $derived.by(() => {
        let total = 0;
        return periods.map((period) => {
            total += period.count;
            return cumulative ? total : period.count;
        });
    });

    function tickSpacing(max: number) {
        const step = Math.max(1, max / 5);
        const scale = 10 ** Math.floor(Math.log10(step));
        return Math.ceil(step / scale) * scale;
    }

    const step = $derived(tickSpacing(Math.max(...counts)));
    const ticks = $derived(Math.ceil(Math.max(...counts) / step));
    const max = $derived(step * ticks);
    const showYear = $derived(
        periods[0].start.getUTCFullYear() !==
            periods[periods.length - 1].end.getUTCFullYear(),
    );
    const labelStep = $derived(
        Math.max(1, Math.ceil((periods.length * (showYear ? 82 : 42)) / width)),
    );

    const spacing = $derived(width / Math.max(1, counts.length - 1));
    const points = $derived(
        periods.map(({ start, end }, i) => {
            const x = counts.length === 1 ? width / 2 : spacing * i;
            const y = height * (1 - counts[i] / max);
            const title =
                start.getTime() === end.getTime()
                    ? fullMonth.format(start)
                    : fullMonth.formatRange(start, end);
            const label =
                showYear || counts.length === 1
                    ? fullMonth.format(start)
                    : shortMonth.format(start);
            return {
                x,
                y,
                title,
                label,
                value: counts[i].toLocaleString("en-US"),
            };
        }),
    );

    const line = $derived.by(() => {
        let path = `M${points[0].x},${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
            const previous = points[i - 1];
            const { x, y } = points[i];
            const offset = (x - previous.x) * 0.4;
            path += ` C${previous.x + offset},${previous.y} ${x - offset},${y} ${x},${y}`;
        }
        return path;
    });

    const active = $derived(hovered === null ? undefined : points[hovered]);
</script>

<section class="panel">
    <div class="panel-header">
        <h2>Sponsor growth</h2>
        <div class="switch">
            <button
                aria-pressed={!cumulative}
                onclick={() => (cumulative = false)}
            >
                New
            </button>
            <button
                aria-pressed={cumulative}
                onclick={() => (cumulative = true)}
            >
                Cumulative
            </button>
        </div>
    </div>

    <div class="plot" bind:clientWidth={width}>
        {#each Array(ticks + 1) as _, i}
            <span class="tick" style:top={height * (1 - i / ticks) + "px"}>
                {(step * i).toLocaleString("en-US")}
            </span>
        {/each}

        <svg {width} {height} aria-hidden="true">
            {#each Array(ticks + 1) as _, i}
                {@const y = (height * i) / ticks}
                <line
                    x1="0"
                    x2={width}
                    y1={y}
                    y2={y}
                    stroke="var(--line)"
                    stroke-dasharray={i === ticks ? "none" : "4 4"}
                />
            {/each}
            {#if points.length > 1}
                <path
                    d={`${line} L${width},${height} H0 Z`}
                    fill="var(--pink)"
                    opacity="0.09"
                />
                <path
                    d={line}
                    fill="none"
                    stroke="var(--pink)"
                    stroke-width="3"
                />
            {:else}
                <rect
                    x={width / 2 - 20}
                    y={points[0].y}
                    width="40"
                    height={height - points[0].y}
                    rx="4"
                    fill="var(--pink)"
                />
            {/if}
            {#each points as { x, y }, i}
                <circle
                    cx={x}
                    cy={y}
                    r={points.length === 1 ? 0 : i === hovered ? 5 : 3.5}
                    fill="var(--panel)"
                    stroke="var(--pink)"
                    stroke-width="2.5"
                />
            {/each}
        </svg>

        {#each points as point, i}
            {#if i % labelStep === 0}
                <span class="label" style:left={point.x + "px"}>
                    {point.label}
                </span>
            {/if}
            <button
                class="point"
                style:left={Math.max(0, point.x - spacing / 2) + "px"}
                style:right={Math.max(0, width - point.x - spacing / 2) + "px"}
                aria-label={`${point.title}, ${point.value} ${cumulative ? "total" : "new"} sponsors`}
                onpointerenter={() => (hovered = i)}
                onpointerleave={() => (hovered = null)}
                onfocus={() => (hovered = i)}
                onblur={() => (hovered = null)}
            ></button>
        {/each}
        {#if active}
            <div
                class="tooltip"
                class:below={active.y < 60}
                style:left={`clamp(64px, ${active.x}px, 100% - 70px)`}
                style:top={active.y + "px"}
            >
                {active.title}
                <strong>
                    {active.value}
                    {cumulative ? "total" : "new"}
                    {active.value === "1" ? "sponsor" : "sponsors"}
                </strong>
            </div>
        {/if}
    </div>
</section>

<style>
    .switch {
        display: flex;
        background: var(--hover);
        border-radius: 8px;
        padding: 3px;
    }
    .switch button {
        border-radius: 6px;
        padding: 5px 12px;
        font-size: 0.84rem;
        color: var(--muted);
    }
    .switch button:hover {
        color: var(--fg);
    }
    .switch button[aria-pressed="true"] {
        background: var(--panel);
        color: var(--fg);
        box-shadow: 0 1px 3px #11182720;
    }
    .plot {
        position: relative;
        margin: 10px 38px 52px 63px;
        color: var(--muted);
        font-size: 0.81rem;
    }
    svg {
        display: block;
        overflow: visible;
    }
    .label,
    .tick,
    .tooltip,
    .point {
        position: absolute;
    }
    .tick {
        right: calc(100% + 15px);
        transform: translateY(-50%);
    }
    .label {
        top: calc(100% + 13px);
        transform: translateX(-50%);
        white-space: nowrap;
    }
    .point {
        top: 0;
        height: 100%;
        cursor: crosshair;
    }
    .tooltip {
        pointer-events: none;
        transform: translate(-50%, calc(-100% - 13px));
        padding: 9px 13px;
        color: var(--panel);
        background: var(--fg);
        border-radius: 7px;
        z-index: 1;
        white-space: nowrap;
    }
    .tooltip.below {
        transform: translate(-50%, 13px);
    }
    strong {
        display: block;
        margin-top: 4px;
    }
    @media (max-width: 600px) {
        .plot {
            margin: 11px 26px 46px 48px;
        }
        .switch button {
            padding: 5px 8px;
        }
        .tick {
            right: calc(100% + 8px);
        }
        h2 {
            font-size: 1.02rem;
        }
    }
</style>
