import type { SponsorData } from "../parser";
import { alpha3ToCountryName } from "./countries";

const dollars = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export function money(cents: number) {
    return dollars.format(cents / 100);
}

export function countryName(code: string) {
    if (code === "USA") {
        return "United States";
    }
    return alpha3ToCountryName(code) ?? (code || "Unknown");
}

export interface CountryStats {
    code: string;
    count: number;
    total: number;
}

export function groupCountries(sponsors: SponsorData[]) {
    const groups = new Map<string, CountryStats>();

    for (const sponsor of sponsors) {
        const code = sponsor.country;
        let group = groups.get(code);
        if (!group) {
            group = { code, count: 0, total: 0 };
            groups.set(code, group);
        }
        group.count++;
        group.total += sponsor.totalSponsorshipAmountInCents;
    }

    return Array.from(groups.values()).sort((a, b) => b.count - a.count);
}

function monthIndex(date: Date) {
    return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

export function sponsorHistory(sponsors: SponsorData[]) {
    const months = sponsors.map((sponsor) =>
        monthIndex(sponsor.firstSponsorshipDate),
    );
    const first = months.reduce((a, b) => Math.min(a, b));
    const last = months.reduce((a, b) => Math.max(a, b));
    const step = Math.max(1, Math.ceil((last - first + 1) / 24));

    function date(index: number) {
        return new Date(Date.UTC(Math.floor(index / 12), index % 12));
    }

    const periods = Array.from(
        { length: Math.floor((last - first) / step) + 1 },
        (_, i) => {
            const start = first + i * step;
            return {
                start: date(start),
                end: date(Math.min(start + step - 1, last)),
                count: 0,
                amount: 0,
                countries: new Set<string>(),
            };
        },
    );

    for (const [i, sponsor] of sponsors.entries()) {
        const period = periods[Math.floor((months[i] - first) / step)];
        period.count++;
        period.amount += sponsor.totalSponsorshipAmountInCents;
        if (sponsor.country) {
            period.countries.add(sponsor.country);
        }
    }

    return periods;
}

export type History = ReturnType<typeof sponsorHistory>;
