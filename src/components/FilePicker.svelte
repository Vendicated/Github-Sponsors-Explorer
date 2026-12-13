<script lang="ts">
    import { sponsorsFileHandle } from "../appState.svelte";
    import { parseSponsors, type SponsorData } from "../parser";
    import ImportFolder from "./ImportFolder.svelte";
    import Icon from "./Icon.svelte";

    const {
        onImport,
        compact = false,
    }: {
        onImport: (sponsors: SponsorData[], name: string) => void;
        compact?: boolean;
    } = $props();

    let dialog = $state<HTMLDialogElement>();
    let input: HTMLInputElement;
    let error = $state("");
    let busy = $state(false);
    let dragging = $state(false);

    async function load(file: File, handle?: FileSystemFileHandle) {
        const extension = file.name.split(".").pop()?.toLowerCase();
        if (extension !== "csv" && extension !== "json") {
            error = "Choose a CSV or JSON file.";
            return;
        }

        busy = true;
        error = "";
        try {
            const sponsors = parseSponsors(await file.text(), extension);
            if (!sponsors.length) {
                error =
                    "No sponsorships with payments were found in this file.";
                return;
            }

            if (handle) {
                sponsorsFileHandle.set(handle);
            }
            onImport(sponsors, file.name);
            dialog?.close();
        } catch {
            error =
                "Could not read the file. Check that it's a GitHub Sponsors export with valid amounts and dates.";
        } finally {
            busy = false;
        }
    }

    async function chooseFile(handle?: FileSystemFileHandle) {
        if (!window.showOpenFilePicker) {
            input.click();
            return;
        }

        try {
            if (!handle) {
                [handle] = await window.showOpenFilePicker({
                    types: [
                        {
                            description: "GitHub Sponsors export",
                            accept: {
                                "application/json": [".json"],
                                "text/csv": [".csv"],
                            },
                        },
                    ],
                });
            }
            if (
                (await handle.requestPermission({ mode: "read" })) === "granted"
            ) {
                await load(await handle.getFile(), handle);
            } else {
                error =
                    "Permission denied. Choose the file again to allow read access.";
            }
        } catch (reason) {
            if (
                reason instanceof DOMException &&
                reason.name === "AbortError"
            ) {
                return;
            }
            error =
                "Couldn't open the file. Try the standard file picker or drag it here.";
        }
    }

    function drop(event: DragEvent) {
        event.preventDefault();
        dragging = false;
        const file = event.dataTransfer?.files[0];
        if (file && !busy) {
            load(file);
        }
    }
</script>

{#snippet picker()}
    <p class="description">Open a CSV or JSON export from GitHub Sponsors.</p>
    <input
        hidden
        type="file"
        accept=".csv,.json"
        bind:this={input}
        onchange={() => {
            if (input.files?.length) {
                load(input.files[0]);
                input.value = "";
            }
        }}
    />
    <button
        class="drop"
        aria-label={busy ? "Importing file" : "Choose file"}
        class:dragging
        disabled={busy}
        ondragover={(event) => {
            event.preventDefault();
            dragging = true;
        }}
        ondragleave={() => (dragging = false)}
        ondrop={drop}
        onclick={() => chooseFile()}
    >
        {#if !compact}
            <ImportFolder />
        {/if}
        <span class="primary">
            <Icon name="upload" />
            {busy ? "Importing..." : "Choose file"}
        </span>
        <span class="hint">
            {dragging ? "Drop to import" : "or drag and drop it here"}
        </span>
    </button>

    {#if error}
        <p role="alert">{error}</p>
        <button class="link" onclick={() => input.click()}>
            Use standard file picker
        </button>
    {/if}
    {#if $sponsorsFileHandle}
        <button
            class="control recent"
            disabled={busy}
            onclick={() => chooseFile($sponsorsFileHandle)}
        >
            <Icon name="file" />
            <span>Reopen {$sponsorsFileHandle.name}</span>
        </button>
    {/if}
{/snippet}

{#if compact}
    <button
        class="primary"
        onclick={() => {
            error = "";
            dialog?.showModal();
        }}
    >
        <Icon name="upload" /> Change file
    </button>
    <dialog bind:this={dialog} aria-labelledby="dialog-title">
        <div class="heading">
            <h2 id="dialog-title">Change file</h2>
            <button aria-label="Close" onclick={() => dialog?.close()}>
                <Icon name="close" size={22} />
            </button>
        </div>
        {@render picker()}
    </dialog>
{:else}
    <section>
        <h1>Import sponsor data</h1>
        {@render picker()}
    </section>
{/if}

<style>
    section {
        width: min(100%, 560px);
        min-width: 0;
        text-align: center;
    }
    h1 {
        font-size: clamp(1.8rem, 4vw, 2.2rem);
    }
    dialog {
        color: var(--fg);
        background: var(--panel);
        width: min(460px, 92vw);
        border: 1px solid var(--line);
        border-radius: 16px;
        padding: 24px;
        box-shadow: 0 12px 40px #10141c26;
    }
    dialog::backdrop {
        background: #0f172a70;
    }
    .heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }
    h2 {
        font-size: 1.35rem;
    }
    .description,
    .hint {
        color: var(--muted);
        font-weight: 400;
        line-height: 1.5;
    }
    .description {
        margin-top: 9px;
        text-wrap: balance;
    }
    .drop {
        margin-top: 28px;
        width: 100%;
        flex-direction: column;
        padding: 36px 16px 38px;
        background: var(--panel);
        border: 2px dashed color-mix(in srgb, var(--border) 72%, var(--muted));
        border-radius: 16px;
        gap: 12px;
    }
    .drop :global(*) {
        pointer-events: none;
    }
    .drop.dragging,
    .drop:enabled:hover {
        background: color-mix(in srgb, var(--pink) 4%, var(--panel));
        border-color: var(--pink);
    }
    .drop .primary {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 9px;
        margin-top: 8px;
        min-width: 160px;
        min-height: 44px;
        font-size: 1rem;
    }
    dialog .drop {
        margin-top: 20px;
        padding: 24px 12px;
        border-radius: 12px;
        background: var(--subtle);
    }
    dialog .primary {
        margin-top: 0;
    }
    .recent {
        margin-top: 16px;
        width: 100%;
        padding-block: 10px;
    }
    .recent span {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }
    [role="alert"] {
        color: var(--accent);
        margin: 16px 0 8px;
        line-height: 1.5;
    }
</style>
