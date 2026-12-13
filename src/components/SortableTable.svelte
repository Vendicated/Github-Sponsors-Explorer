<script lang="ts" module>
    export interface Column<T> {
        label: string;
        value: (row: T) => string | number;
        numeric?: boolean;
    }
</script>

<script lang="ts" generics="T">
    import { untrack, type Snippet } from "svelte";
    import Icon from "./Icon.svelte";

    const {
        rows,
        columns,
        children,
        preview = false,
        initialSortIndex = columns.length - 1,
    }: {
        rows: T[];
        columns: Column<T>[];
        children: Snippet<[T]>;
        preview?: boolean;
        initialSortIndex?: number;
    } = $props();

    const pageSize = 15;
    let table: HTMLTableElement;
    let page = $state(0);
    let sortIndex = $state(untrack(() => initialSortIndex));
    let descending = $state(true);

    function changePage(next: number) {
        page = next;
        if (table.getBoundingClientRect().top < 0) {
            table.scrollIntoView();
        }
    }

    function sort(index: number) {
        descending =
            index === sortIndex ? !descending : !!columns[index].numeric;
        sortIndex = index;
        page = 0;
    }

    $effect.pre(() => {
        rows;
        page = 0;
    });

    const sorted = $derived.by(() => {
        const { value } = columns[sortIndex];
        return rows.toSorted((a, b) => {
            const left = value(a);
            const right = value(b);
            const order =
                typeof left === "number" && typeof right === "number"
                    ? left - right
                    : String(left).localeCompare(String(right));
            return descending ? -order : order;
        });
    });
    const first = $derived(page * pageSize);
    const last = $derived(
        Math.min(rows.length, first + (preview ? 5 : pageSize)),
    );
</script>

{#if !preview}
    <div class="mobile-sort">
        <label>
            Sort by
            <select
                value={sortIndex}
                onchange={(event) => sort(event.currentTarget.selectedIndex)}
            >
                {#each columns as column, index}
                    <option value={index}>{column.label}</option>
                {/each}
            </select>
        </label>
        <button
            class="control"
            aria-label={descending ? "Sort ascending" : "Sort descending"}
            onclick={() => sort(sortIndex)}
        >
            <span class:ascending={!descending}>
                <Icon name="down" size={16} />
            </span>
        </button>
    </div>
{/if}

<div class="scroll">
    <table bind:this={table}>
        <thead>
            <tr>
                {#each columns as column, index}
                    {@const active = index === sortIndex}
                    <th
                        scope="col"
                        class:numeric={column.numeric}
                        aria-sort={active
                            ? descending
                                ? "descending"
                                : "ascending"
                            : undefined}
                    >
                        {#if preview}
                            {column.label}
                        {:else}
                            <button onclick={() => sort(index)}>
                                {column.label}
                                <span
                                    class:ascending={active && !descending}
                                    class:active
                                >
                                    <Icon name="down" size={14} />
                                </span>
                            </button>
                        {/if}
                    </th>
                {/each}
            </tr>
        </thead>
        <tbody>
            {#each sorted.slice(first, last) as row}
                <tr>{@render children(row)}</tr>
            {:else}
                <tr>
                    <td class="empty" colspan={columns.length}>
                        No results. Try changing your filters.
                    </td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>
{#if !preview && rows.length}
    <footer>
        <span aria-live="polite">
            {first + 1} - {last} of {rows.length.toLocaleString("en-US")}
        </span>
        <button
            class="control"
            disabled={page === 0}
            aria-label="Previous page"
            onclick={() => changePage(page - 1)}
        >
            <Icon name="previous" size={16} />
        </button>
        <button
            class="control"
            disabled={last >= rows.length}
            aria-label="Next page"
            onclick={() => changePage(page + 1)}
        >
            <Icon name="next" size={16} />
        </button>
    </footer>
{/if}

<style>
    .scroll {
        overflow-x: auto;
        border-radius: 0 0 13px 13px;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        color: var(--secondary);
        font-size: 0.94rem;
    }

    th,
    tr :global(td) {
        padding: 13px 23px;
        border-top: 1px solid var(--line);
        white-space: nowrap;
        text-align: left;
    }
    tr :global(td:last-child) {
        color: var(--fg);
        font-weight: 600;
    }
    th {
        background: var(--subtle);
        padding-block: 11px;
        color: var(--muted);
        font-size: 0.85rem;
        font-weight: 550;
    }
    th button {
        font: inherit;
        gap: 5px;
    }
    th span {
        display: flex;
        opacity: 0;
    }
    th button:hover span,
    .active {
        opacity: 1;
    }
    .ascending {
        transform: rotate(180deg);
    }
    .numeric,
    tr :global(td.numeric) {
        text-align: right;
    }
    tr td.empty {
        padding: 45px 10px;
        text-align: center;
        color: var(--muted);
        font-weight: 400;
    }
    tbody tr:hover {
        background: var(--subtle);
    }
    footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding: 12px 20px;
        gap: 8px;
        color: var(--muted);
        font-size: 0.9rem;
        border-top: 1px solid var(--line);
    }
    footer span {
        margin-right: auto;
    }
    footer button {
        padding: 0 10px;
    }
    .mobile-sort {
        display: none;
    }

    @media (max-width: 700px) {
        .mobile-sort,
        label {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .mobile-sort {
            justify-content: space-between;
            padding: 0 15px 15px;
            color: var(--muted);
            font-size: 0.88rem;
        }
        select {
            max-width: 46vw;
        }
        .mobile-sort span {
            display: flex;
        }
        thead {
            display: none;
        }
        table,
        tbody {
            display: block;
        }
        tbody tr {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto;
            gap: 6px 12px;
            align-items: center;
            padding: 12px 15px;
            border-top: 1px solid var(--line);
        }
        tr :global(td) {
            padding: 0;
            border: 0;
            white-space: normal;
            overflow-wrap: anywhere;
        }
        tr :global(td:last-child) {
            grid-area: 1 / 2;
        }
        tr :global(td:nth-child(2)),
        tr :global(td:nth-child(3)) {
            font-size: 0.84rem;
            color: var(--muted);
        }
        tr :global(td:nth-child(2)) {
            text-align: left;
        }
        tr :global(td:nth-child(3)) {
            text-align: right;
        }
        tr td.empty {
            grid-column: 1 / -1;
        }
    }
</style>
