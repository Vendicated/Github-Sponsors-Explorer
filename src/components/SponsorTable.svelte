<script lang="ts">
    import { formatDate, type SponsorData } from "../parser";
    import { countryName, money, type CountryStats } from "../utils/stats";
    import Avatar from "./Avatar.svelte";
    import FlagWithTooltip from "./FlagWithTooltip.svelte";
    import Icon from "./Icon.svelte";
    import Search from "./Search.svelte";
    import SortableTable, { type Column } from "./SortableTable.svelte";

    let {
        sponsors,
        countries,
        onViewAll,
        country = $bindable("all"),
    }: {
        sponsors: SponsorData[];
        countries: CountryStats[];
        onViewAll?: () => void;
        country?: string;
    } = $props();

    const columns: Column<SponsorData>[] = [
        { label: "Sponsor", value: (sponsor) => sponsor.username },
        { label: "Country", value: (sponsor) => countryName(sponsor.country) },
        {
            label: "First sponsored",
            value: (sponsor) => sponsor.firstSponsorshipDate.getTime(),
        },
        {
            label: "Total sponsored",
            value: (sponsor) => sponsor.totalSponsorshipAmountInCents,
            numeric: true,
        },
    ];

    let search = $state("");
    const query = $derived(search.trim().toLowerCase());
    const rows = $derived(
        sponsors.filter(
            (sponsor) =>
                (country === "all" || sponsor.country === country) &&
                sponsor.username.toLowerCase().includes(query),
        ),
    );
</script>

<section class="panel">
    <div class="panel-header">
        {#if onViewAll}
            <h2>Top sponsors</h2>
            <button
                class="link"
                onclick={onViewAll}
                aria-label="View all sponsors"
            >
                View all <Icon name="arrow" size={15} />
            </button>
        {:else}
            <Search placeholder="Search sponsors" bind:value={search} />
            <select aria-label="Filter by country" bind:value={country}>
                <option value="all">All countries</option>
                {#each countries as { code }}
                    <option value={code}>{countryName(code)}</option>
                {/each}
            </select>
        {/if}
    </div>
    <SortableTable
        {columns}
        {rows}
        preview={!!onViewAll}
        initialSortIndex={onViewAll ? 3 : 2}
    >
        {#snippet children(sponsor)}
            <td>
                <span class="username">
                    {#key sponsor.username}
                        <Avatar username={sponsor.username} />
                    {/key}
                    {sponsor.username}
                </span>
            </td>
            <td><FlagWithTooltip code={sponsor.country} /></td>
            <td title={sponsor.firstSponsorshipDate.toLocaleString()}>
                {formatDate(sponsor.firstSponsorshipDate)}
            </td>
            <td class="numeric">
                {money(sponsor.totalSponsorshipAmountInCents)}
            </td>
        {/snippet}
    </SortableTable>
</section>

<style>
    .username {
        display: flex;
        align-items: center;
        gap: 11px;
        font-weight: 600;
        color: var(--fg);
    }
    select {
        max-width: 44%;
    }
    @media (max-width: 700px) {
        td:nth-child(2) {
            padding-left: 41px;
        }
    }
    @media (max-width: 420px) {
        .panel-header:has(select) {
            display: grid;
        }
        select {
            width: 100%;
            max-width: none;
        }
    }
</style>
