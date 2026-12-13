<script lang="ts">
    import { cubicOut } from "svelte/easing";
    import { prefersReducedMotion, Tween } from "svelte/motion";
    import { devicePixelRatio } from "svelte/reactivity/window";
    import {
        countryPosition,
        drawLand,
        projection,
        spherePoint,
    } from "../utils/globe";
    import { countryName, money, type CountryStats } from "../utils/stats";
    import CountryBars from "./CountryBars.svelte";

    const {
        countries,
        showSponsors,
    }: {
        countries: CountryStats[];
        showSponsors: (code: string) => void;
    } = $props();

    let metric = $state<"count" | "total">("count");
    const ranked = $derived.by(() => {
        const mapped = [];
        for (const country of countries) {
            const position = countryPosition(country.code);
            if (position) {
                mapped.push({
                    ...country,
                    position,
                    point: spherePoint(position),
                });
            }
        }
        return mapped.sort((a, b) => b[metric] - a[metric]);
    });

    const locations = $derived(
        ranked.map((country) => {
            const maximum = Math.max(1, ranked[0][metric]);
            const share = Math.max(0, country[metric]) / maximum;
            return { ...country, radius: 3 + 8 * Math.sqrt(share) };
        }),
    );

    let canvas = $state<HTMLCanvasElement>();
    let size = $state(0);
    const pixels = $derived(Math.round(size * (devicePixelRatio.current ?? 1)));
    const center = new Tween(
        { longitude: 0, latitude: 0 },
        { easing: cubicOut },
    );
    const project = $derived(projection(center.current, size / 2));
    const markers = $derived(
        locations
            .map((country) => ({
                ...country,
                ...project(country.point),
            }))
            .filter(({ z }) => z > 0),
    );

    let highlighted = $state<string>();
    let hovered = $state<string>();
    const active = $derived(
        markers.find(({ code }) => code === (hovered ?? highlighted)),
    );

    $effect(() => {
        if (canvas && pixels) {
            drawLand(canvas, project, size);
        }
    });

    $effect(() => {
        if (ranked.length) {
            center.set(ranked[0].position, { duration: 0 });
        }
    });

    $effect(() => {
        const country = ranked.find(({ code }) => code === highlighted);
        if (!country) {
            return;
        }
        const timer = setTimeout(() => {
            const { latitude, longitude } = country.position;
            const turns = Math.round(
                (center.current.longitude - longitude) / 360,
            );
            center.set(
                { latitude, longitude: longitude + turns * 360 },
                { duration: prefersReducedMotion.current ? 0 : 450 },
            );
        }, 120);
        return () => clearTimeout(timer);
    });

    let drag = $state<PointerEvent>();
    let moved = false;
    let speed = 0;

    function startDrag(event: PointerEvent) {
        if (!event.isPrimary || event.button !== 0) {
            return;
        }
        center.set(center.current, { duration: 0 });
        canvas!.setPointerCapture(event.pointerId);
        drag = event;
        moved = false;
        hovered = undefined;
    }

    function markerAt(event: PointerEvent) {
        let closest;
        let distance = Infinity;
        for (const marker of markers) {
            const d = Math.hypot(
                event.offsetX - marker.x,
                event.offsetY - marker.y,
            );
            if (d < distance && d <= Math.max(10, marker.radius)) {
                closest = marker.code;
                distance = d;
            }
        }
        return closest;
    }

    function rotate(dx: number, dy: number, duration: number) {
        const { longitude, latitude } = center.current;
        center.set(
            {
                longitude: longitude - dx,
                latitude: Math.max(-90, Math.min(90, latitude + dy)),
            },
            { duration },
        );
    }

    function move(event: PointerEvent) {
        if (!drag) {
            hovered = markerAt(event);
            return;
        }
        if (event.pointerId !== drag.pointerId) {
            return;
        }
        const dx = event.clientX - drag.clientX;
        const dy = event.clientY - drag.clientY;
        if (!moved && Math.hypot(dx, dy) < 4) {
            return;
        }
        const degreesPerPixel = 140 / size;
        const elapsed = Math.max(8, event.timeStamp - drag.timeStamp);
        speed = (dx * degreesPerPixel) / elapsed;
        moved = true;
        drag = event;
        rotate(dx * degreesPerPixel, dy * degreesPerPixel, 0);
    }

    function endDrag(event: PointerEvent) {
        if (event.pointerId !== drag?.pointerId) {
            return;
        }
        const elapsed = event.timeStamp - drag.timeStamp;
        drag = undefined;
        if (!moved) {
            const code = markerAt(event);
            if (code) {
                showSponsors(code);
            }
        } else if (elapsed < 60 && !prefersReducedMotion.current) {
            rotate(Math.max(-90, Math.min(90, speed * 160)), 0, 480);
        }
    }

    function onKeydown(event: KeyboardEvent) {
        const directions: Record<string, [number, number]> = {
            ArrowLeft: [-20, 0],
            ArrowRight: [20, 0],
            ArrowUp: [0, -20],
            ArrowDown: [0, 20],
        };
        const direction = directions[event.key];
        if (direction) {
            event.preventDefault();
            hovered = undefined;
            rotate(...direction, prefersReducedMotion.current ? 0 : 160);
        }
    }
</script>

{#if ranked.length}
    <section class="panel">
        <div class="panel-header">
            <h2>Sponsor distribution</h2>
            <div class="switch">
                <button
                    aria-pressed={metric === "count"}
                    onclick={() => (metric = "count")}
                >
                    Sponsors
                </button>
                <button
                    aria-pressed={metric === "total"}
                    onclick={() => (metric = "total")}
                >
                    Amount
                </button>
            </div>
        </div>

        <div class="distribution">
            <div class="map">
                <div class="globe">
                    <canvas
                        bind:this={canvas}
                        bind:clientWidth={size}
                        width={pixels}
                        height={pixels}
                        aria-label="Sponsor globe. Drag or use the arrow keys to rotate. Select a country in the list to see its sponsors."
                        tabindex="0"
                        class:dragging={drag}
                        class:pointing={hovered}
                        onpointerdown={startDrag}
                        onpointermove={move}
                        onpointerup={endDrag}
                        onlostpointercapture={() => (drag = undefined)}
                        onpointerleave={() => (hovered = undefined)}
                        onkeydown={onKeydown}
                    ></canvas>
                    {#each markers as { code, x, y, radius } (code)}
                        <span
                            class="marker"
                            class:active={active?.code === code}
                            style:left={x + "px"}
                            style:top={y + "px"}
                            style:width={radius * 2 + "px"}
                        ></span>
                    {/each}
                    {#if active}
                        <div
                            class="tooltip"
                            class:below={active.y < 60}
                            style:left={`clamp(85px, ${active.x}px, 100% - 85px)`}
                            style:top={active.y + "px"}
                        >
                            <strong>{countryName(active.code)}</strong>
                            {active.count.toLocaleString("en-US")}
                            {active.count === 1 ? "sponsor" : "sponsors"} &middot;
                            {money(active.total)}
                        </div>
                    {/if}
                </div>
                <p>Drag to rotate</p>
            </div>
            <div class="ranking">
                {#key metric}
                    <div class="bars">
                        <CountryBars
                            countries={ranked}
                            {metric}
                            {showSponsors}
                            active={hovered}
                            onHighlight={(code) => (highlighted = code)}
                        />
                    </div>
                {/key}
            </div>
        </div>
    </section>
{/if}

<style>
    section {
        margin-bottom: 20px;
        --bar-color: var(--blue);
    }
    .panel-header {
        flex-wrap: wrap;
        border-bottom: 1px solid var(--line);
    }
    .distribution {
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin-block: 24px;
        align-items: center;
    }
    .map {
        text-align: center;
    }
    .globe {
        position: relative;
        margin: 8px auto 18px;
        width: min(80%, 380px);
        aspect-ratio: 1;
    }
    canvas {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: #edf4fe;
        box-shadow:
            inset 0 0 22px #4373bc30,
            0 0 0 1px #7295c738;
        cursor: grab;
        touch-action: none;
    }
    :global(.dark) canvas {
        background: #0c111d;
        box-shadow:
            inset 0 0 22px #4373bc29,
            0 0 0 1px #7295c733;
    }
    canvas.pointing {
        cursor: pointer;
    }
    canvas.dragging {
        cursor: grabbing;
    }
    p {
        font-size: 0.85rem;
        color: var(--muted);
    }
    .marker,
    .tooltip {
        position: absolute;
        pointer-events: none;
    }
    .marker {
        aspect-ratio: 1;
        border-radius: 50%;
        background: var(--blue);
        box-shadow: 0 0 0 1.5px var(--panel);
        transform: translate(-50%, -50%);
    }
    .marker.active {
        z-index: 1;
        background: var(--pink);
        box-shadow:
            0 0 0 2px var(--panel),
            0 0 0 5px #e23b8640;
    }
    .tooltip {
        transform: translate(-50%, calc(-100% - 16px));
        padding: 9px 13px;
        width: max-content;
        max-width: 190px;
        font-size: 0.83rem;
        color: var(--panel);
        background: var(--fg);
        border-radius: 7px;
        z-index: 2;
    }
    .tooltip.below {
        transform: translate(-50%, 16px);
    }
    strong {
        display: block;
        margin-bottom: 4px;
    }
    .ranking {
        display: grid;
        align-content: center;
        border-left: 1px solid var(--line);
        min-height: 100%;
    }
    .bars {
        max-height: 410px;
        padding-inline: 5%;
        overflow-y: auto;
        scrollbar-width: thin;
    }
    @media (max-width: 850px) {
        .distribution {
            grid-template-columns: 1fr;
            margin-block: 16px;
        }
        .ranking {
            margin-top: 16px;
            padding-top: 10px;
            border-left: none;
            border-top: 1px solid var(--line);
        }
        .bars {
            max-height: 287px;
        }
    }
    @media (max-width: 600px) {
        .panel-header {
            gap: 8px;
        }
        h2 {
            font-size: 1.02rem;
        }
    }
</style>
