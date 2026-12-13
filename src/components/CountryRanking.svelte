<script lang="ts">
    import { countryName, money, type CountryStats } from "../utils/stats";
    import FlagWithTooltip from "./FlagWithTooltip.svelte";
    import Search from "./Search.svelte";
    import SortableTable, { type Column } from "./SortableTable.svelte";

    const {
        countries,
        showSponsors,
    }: {
        countries: CountryStats[];
        showSponsors: (country: string) => void;
    } = $props();

    const columns: Column<CountryStats>[] = [
        { label: "Country", value: (row) => countryName(row.code) },
        { label: "Sponsors", value: (row) => row.count, numeric: true },
        {
            label: "Average per sponsor",
            value: (row) => row.total / row.count,
            numeric: true,
        },
        { label: "Total sponsored", value: (row) => row.total, numeric: true },
    ];

    let search = $state("");
    const query = $derived(search.trim().toLowerCase());
    const rows = $derived(
        countries.filter(
            ({ code }) =>
                countryName(code).toLowerCase().includes(query) ||
                code.toLowerCase().includes(query),
        ),
    );
</script>

<section class="panel">
    <div class="panel-header">
        <Search placeholder="Search countries" bind:value={search} />
    </div>
    <SortableTable {columns} {rows}>
        {#snippet children(row)}
            <td>
                <button onclick={() => showSponsors(row.code)}>
                    <FlagWithTooltip code={row.code} />
                </button>
            </td>
            <td class="numeric">
                {row.count.toLocaleString("en-US")}
                <span>{row.count === 1 ? " sponsor" : " sponsors"}</span>
            </td>
            <td class="numeric">
                <span>Avg.</span>
                {money(row.total / row.count)}
            </td>
            <td class="numeric">{money(row.total)}</td>
        {/snippet}
    </SortableTable>
</section>

<style>
    button:hover {
        color: var(--accent);
        text-decoration: underline;
    }
    @media (min-width: 701px) {
        td span {
            display: none;
        }
    }
</style>
