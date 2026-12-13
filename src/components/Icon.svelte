<script lang="ts" module>
    const paths = {
        overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
        users: "M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 3.2a4 4 0 0 1 0 7.6 M18 15a5 5 0 0 1 4 5v1",
        globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2c6 5 6 15 0 20-6-5-6-15 0-20Z",
        moon: "M21.5 14A9.8 9.8 0 0 1 10 2.5 9.8 9.8 0 1 0 21.5 14Z",
        sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
        upload: "M12 16V3m-5 5 5-5 5 5 M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4",
        file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8m-8 4h6",
        close: "M6 6l12 12M6 18 18 6",
        calendar:
            "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 3v4M17 3v4M3 10h18",
        chevron: "M6 9l6 6 6-6",
        arrow: "M4 12h16m-6-6 6 6-6 6",
        dollar: "M12 2v20M17 6.5C16 5.5 14 5 12 5c-6 0-7 6-1 7l2 .3c6 1 5 6.7-1 6.7-2 0-4-.5-5.5-1.8",
        heart: "M12 21 3.7 13C-2 7 6-1 12 5.5 18-1 26 7 20.3 13Z",
        search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5",
        down: "M12 4v16m-6-6 6 6 6-6",
        previous: "M15 5l-7 7 7 7",
        next: "M9 5l7 7-7 7",
    };

    export type IconName = keyof typeof paths;
</script>

<script lang="ts">
    const { name, size = 18 }: { name: IconName; size?: number } = $props();
</script>

<svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.85"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
>
    <path d={paths[name]} />
</svg>
