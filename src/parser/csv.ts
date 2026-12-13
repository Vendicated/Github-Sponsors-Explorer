import { normaliseCountry, parseDollarAmountInCent, type SponsorData } from ".";
import { parseHeadersAndRows, type ParsedCSVRow } from "./csvjs";

export function parseSponsorsCSV(text: string): SponsorData[] {
    const { headers, rows } = parseHeadersAndRows(text);

    function column(header: string) {
        const index = headers.indexOf(header);
        if (index === -1) {
            throw new Error(`Missing column: ${header}`);
        }
        return (row: ParsedCSVRow) => String(row[index] ?? "").trim();
    }

    const getUsername = column("Sponsor Handle");
    const getCountry = column("Country");
    const getProcessedAmount = column("Processed Amount");
    const getSponsorshipStartedOn = column("Sponsorship Started On");

    return rows
        .filter((row) => row.some((value) => value != null && value !== ""))
        .map((row) => ({
            username: getUsername(row),
            country: normaliseCountry(getCountry(row)),
            totalSponsorshipAmountInCents: parseDollarAmountInCent(
                getProcessedAmount(row),
            ),
            firstSponsorshipDate: new Date(getSponsorshipStartedOn(row)),
        }));
}
