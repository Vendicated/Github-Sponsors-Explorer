import { alpha2ToAlpha3, countryNameToAlpha3 } from "../utils/countries";
import { parseSponsorsCSV } from "./csv";
import { parseSponsorsJSON } from "./json";

export interface SponsorData {
    username: string;
    country: string;
    totalSponsorshipAmountInCents: number;
    firstSponsorshipDate: Date;
}

/** format: $5.00 */
export function parseDollarAmountInCent(amount: string) {
    const dollars = amount.replace(/[$,]/g, "").trim();
    return dollars ? Math.round(Number(dollars) * 100) : NaN;
}

// GitHub is crazy
export function normaliseCountry(name: string) {
    name = name.trim().toUpperCase();

    if (name.length === 3) {
        return name;
    }
    if (name.length === 2) {
        return alpha2ToAlpha3(name) ?? name;
    }

    return countryNameToAlpha3(name) ?? name;
}

const dateTimeFormat = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
});

export function formatDate(date: Date) {
    return dateTimeFormat.format(date);
}

export function parseSponsors(data: string, format: "json" | "csv") {
    const rows =
        format === "csv" ? parseSponsorsCSV(data) : parseSponsorsJSON(data);
    const sponsors = new Map<string, SponsorData>();

    for (const row of rows) {
        if (
            !row.username ||
            !Number.isFinite(row.totalSponsorshipAmountInCents) ||
            !Number.isFinite(row.firstSponsorshipDate.getTime())
        ) {
            throw new Error("Invalid sponsor record");
        }

        const key = row.username.toLowerCase();
        const sponsor = sponsors.get(key);
        if (!sponsor) {
            sponsors.set(key, row);
            continue;
        }

        sponsor.totalSponsorshipAmountInCents +=
            row.totalSponsorshipAmountInCents;
        sponsor.country ||= row.country;
        if (row.firstSponsorshipDate < sponsor.firstSponsorshipDate) {
            sponsor.firstSponsorshipDate = row.firstSponsorshipDate;
        }
    }

    return Array.from(sponsors.values());
}
