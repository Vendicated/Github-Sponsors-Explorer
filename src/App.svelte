<script lang="ts">
    import "./app.css";
    import Overview from "./components/Overview.svelte";
    import FilePicker from "./components/FilePicker.svelte";
    import SponsorTable from "./components/SponsorTable.svelte";
    import CountryDistribution from "./components/CountryDistribution.svelte";
    import CountryRanking from "./components/CountryRanking.svelte";
    import Icon, { type IconName } from "./components/Icon.svelte";
    import type { SponsorData } from "./parser";
    import { groupCountries } from "./utils/stats";

    const pages = {
        Overview: "overview",
        Sponsors: "users",
        Countries: "globe",
    } satisfies Record<string, IconName>;
    type Page = keyof typeof pages;

    let page = $state<Page>("Overview");
    let fileName = $state("");
    let sponsors = $state.raw<SponsorData[]>([]);
    let country = $state("all");
    let months = $state(0);

    const theme = localStorage.getItem("theme");
    let dark = $state(
        theme
            ? theme === "dark"
            : matchMedia("(prefers-color-scheme: dark)").matches,
    );
    $effect(() => {
        document.documentElement.classList.toggle("dark", dark);
    });

    const latest = $derived(
        sponsors.reduce(
            (last, sponsor) =>
                Math.max(last, sponsor.firstSponsorshipDate.getTime()),
            -Infinity,
        ),
    );

    const filtered = $derived.by(() => {
        if (!months) {
            return sponsors;
        }
        const end = new Date(latest);
        const start = Date.UTC(
            end.getUTCFullYear(),
            end.getUTCMonth() - months + 1,
            1,
        );
        return sponsors.filter(
            (sponsor) => sponsor.firstSponsorshipDate.getTime() >= start,
        );
    });
    const countries = $derived(groupCountries(filtered));

    function navigate(next: Page, code = "all") {
        page = next;
        country = code;
        window.scrollTo(0, 0);
    }

    function showSponsors(code: string) {
        navigate("Sponsors", code);
    }

    function changeData(data: SponsorData[], name: string) {
        sponsors = data;
        fileName = name;
        months = 0;
        navigate("Overview");
    }
</script>

<header>
    <div class="container bar">
        <button
            class="brand"
            disabled={!sponsors.length}
            onclick={() => navigate("Overview")}
            aria-label="GitHub Sponsors Explorer home"
        >
            <svg
                viewBox="0 0 16 16"
                width="32"
                height="32"
                fill="currentColor"
                aria-hidden="true"
            >
                <path
                    d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.86c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
                />
            </svg>
            Sponsors Explorer
        </button>
        {#if sponsors.length}
            <nav aria-label="Main">
                {#each Object.keys(pages) as name}
                    {@const tab = name as Page}
                    <button
                        aria-current={page === tab ? "page" : undefined}
                        onclick={() => navigate(tab)}
                    >
                        <Icon name={pages[tab]} />{tab}
                    </button>
                {/each}
            </nav>
        {/if}
        <div class="actions">
            <button
                class="theme"
                aria-label={dark
                    ? "Switch to light mode"
                    : "Switch to dark mode"}
                onclick={() => {
                    dark = !dark;
                    localStorage.setItem("theme", dark ? "dark" : "light");
                }}
            >
                <Icon name={dark ? "sun" : "moon"} size={20} />
            </button>
            {#if sponsors.length}
                <FilePicker onImport={changeData} compact />
            {/if}
        </div>
    </div>
</header>

<main class="container" class:empty={!sponsors.length}>
    {#if !sponsors.length}
        <FilePicker onImport={changeData} />
    {:else}
        <div class="title">
            <h1>{page}</h1>
            <span class="source" title={fileName}>
                <Icon name="file" size={15} />
                <span>{fileName}</span>
            </span>
            <label
                class="period"
                title="Filter by first sponsorship date, ending with the latest month in the data"
            >
                <Icon name="calendar" size={16} />
                <select
                    aria-label="First sponsorship period"
                    bind:value={months}
                    onchange={() => (country = "all")}
                >
                    <option value={0}>All time</option>
                    <option value={3}>Last 3 months</option>
                    <option value={6}>Last 6 months</option>
                    <option value={12}>Last 12 months</option>
                </select>
                <Icon name="chevron" size={15} />
            </label>
        </div>
        {#if months}
            <p class="note">
                Sponsors who first contributed in the {months} months through {new Date(
                    latest,
                ).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                })}. Amounts include all their payments.
            </p>
        {/if}

        {#if page === "Overview"}
            <Overview
                sponsors={filtered}
                {countries}
                {showSponsors}
                onViewAll={() => navigate("Countries")}
            />
            <SponsorTable
                sponsors={filtered}
                {countries}
                onViewAll={() => navigate("Sponsors")}
            />
        {:else if page === "Sponsors"}
            <SponsorTable sponsors={filtered} {countries} bind:country />
        {:else}
            <CountryDistribution {countries} {showSponsors} />
            <CountryRanking {countries} {showSponsors} />
        {/if}
    {/if}
</main>

<footer class="container">
    <a
        class="link"
        href="https://github.com/Vendicated/Github-Sponsors-Explorer"
        target="_blank"
        rel="noopener noreferrer"
    >
        Source code
    </a>
    <p>
        GitHub and the GitHub logo are trademarks of GitHub, Inc. This project
        is not affiliated with or endorsed by GitHub.
    </p>
</footer>

<style>
    header {
        background: var(--panel);
        border-bottom: 1px solid var(--line);
    }
    .container {
        width: min(1192px, 92%);
        margin-inline: auto;
    }
    .bar,
    nav,
    .actions,
    .title,
    .source,
    .period {
        display: flex;
        align-items: center;
    }
    .bar {
        min-height: 71px;
        gap: clamp(24px, 4vw, 65px);
    }
    .brand {
        font-weight: 720;
        font-size: 1.23rem;
        letter-spacing: -0.035em;
        gap: 11px;
    }
    .brand:disabled {
        opacity: 1;
    }
    nav {
        gap: clamp(12px, 2vw, 32px);
    }
    nav button {
        min-height: 71px;
        padding: 2px 3px 0;
        color: var(--muted);
        font-weight: 550;
        border-bottom: 3px solid transparent;
    }
    nav button:hover {
        color: var(--fg);
    }
    nav button[aria-current] {
        color: var(--accent);
        border-color: var(--pink);
    }
    .actions {
        margin-left: auto;
        gap: 16px;
    }
    .theme {
        color: var(--secondary);
        width: 38px;
        height: 38px;
        border-radius: 8px;
    }
    .theme:hover {
        background: var(--hover);
    }
    main {
        flex: 1;
        padding-block: 32px 54px;
    }
    footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px 24px;
        padding-block: 20px;
        border-top: 1px solid var(--line);
        color: var(--muted);
        font-size: 0.85rem;
        line-height: 1.5;
    }
    footer a {
        white-space: nowrap;
    }
    .empty {
        display: grid;
        place-items: center;
        grid-template-columns: minmax(0, 1fr);
        padding-block: 36px;
    }
    .title {
        gap: 16px;
        margin-bottom: 24px;
    }
    .source {
        min-width: 0;
        max-width: 38%;
        padding-left: 16px;
        gap: 6px;
        color: var(--muted);
        border-left: 1px solid var(--border);
        font-size: 0.9rem;
    }
    .source span {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .period {
        position: relative;
        margin-left: auto;
        color: var(--secondary);
    }
    .period :global(svg) {
        position: absolute;
        pointer-events: none;
    }
    .period :global(svg:first-child) {
        left: 13px;
    }
    .period :global(svg:last-child) {
        right: 12px;
    }
    select {
        appearance: none;
        field-sizing: content;
        padding: 0 36px 0 38px;
        font-weight: 500;
    }
    .note {
        margin: -8px 0 20px;
        color: var(--muted);
        font-size: 0.9rem;
    }
    @media (max-width: 940px) {
        footer {
            flex-direction: column;
            text-align: center;
            text-wrap: balance;
        }
        .bar:has(nav) {
            flex-wrap: wrap;
            padding-top: 15px;
            gap: 7px;
        }
        nav {
            order: 3;
            width: 100%;
            justify-content: space-around;
        }
        nav button {
            min-height: 48px;
        }
        main {
            padding-top: 21px;
        }
    }
    @media (max-width: 600px) {
        .actions,
        .brand {
            gap: 5px;
        }
        .brand {
            font-size: 1.03rem;
        }
        .brand svg {
            width: 25px;
        }
        .actions > :global(.primary) {
            padding: 0 10px;
            font-size: 0.86rem;
        }
        nav,
        nav button {
            gap: 5px;
        }
        .title {
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 8px;
            margin-bottom: 16px;
        }
        .source {
            grid-row: 2;
            grid-column: span 2;
            max-width: 100%;
            padding-left: 0;
            border: 0;
            font-size: 0.84rem;
        }
        select {
            padding-inline: 29px 24px;
            font-size: 0.85rem;
            min-height: 35px;
        }
        .period :global(svg:first-child) {
            left: 8px;
        }
        .period :global(svg:last-child) {
            right: 6px;
        }
    }
    @media (max-width: 355px) {
        .brand {
            font-size: 0.9rem;
        }
        .theme {
            width: 30px;
        }
    }
    @media (max-width: 380px) {
        .actions > :global(.primary svg),
        nav :global(svg) {
            display: none;
        }
    }
</style>
