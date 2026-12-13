<script lang="ts">
    const { username }: { username: string } = $props();

    let failed = $state(false);
</script>

{#if failed}
    <span aria-hidden="true">{username.charAt(0).toUpperCase()}</span>
{:else}
    <img
        src={`https://avatars.githubusercontent.com/${encodeURIComponent(username)}?s=64`}
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
        onerror={() => (failed = true)}
    />
{/if}

<style>
    img,
    span {
        width: 30px;
        height: 30px;
        flex-shrink: 0;
        border-radius: 50%;
        background: var(--hover);
    }
    span {
        display: grid;
        place-items: center;
        color: var(--secondary);
    }
</style>
