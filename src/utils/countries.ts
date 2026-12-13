import countries from "../assets/countries.json";

const displayNames = new Intl.DisplayNames("en", { type: "region" });
const alpha2ByAlpha3: Record<string, string> = countries.codes;
const overrides: Record<string, string> = countries.overrides;

const alpha3ByAlpha2 = new Map<string, string>();
const nameByAlpha3 = new Map<string, string>();
const alpha3ByName = new Map<string, string>();

for (const [alpha3, alpha2] of Object.entries(alpha2ByAlpha3)) {
    const name = displayNames.of(alpha2)!;
    const label = overrides[alpha2] ?? name;
    alpha3ByAlpha2.set(alpha2, alpha3);
    nameByAlpha3.set(alpha3, label);
    alpha3ByName.set(name.toUpperCase(), alpha3);
    alpha3ByName.set(label.toUpperCase(), alpha3);
}

for (const [name, alpha3] of Object.entries(countries.importAliases)) {
    alpha3ByName.set(name.toUpperCase(), alpha3);
}

export function alpha2ToEmoji(alpha2: string) {
    const codePoints = alpha2
        .toUpperCase()
        .split("")
        .map((c) => 127397 + c.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
}

export function alpha3ToEmoji(alpha3: string) {
    const alpha2 = alpha3ToAlpha2(alpha3);
    return alpha2 ? alpha2ToEmoji(alpha2) : "\uFFFD";
}

export function alpha3ToAlpha2(alpha3: string): string | undefined {
    return alpha2ByAlpha3[alpha3];
}

export function alpha2ToAlpha3(alpha2: string) {
    return alpha3ByAlpha2.get(alpha2.toUpperCase());
}

export function countryNameToAlpha3(name: string) {
    return alpha3ByName.get(name.toUpperCase());
}

export function alpha3ToCountryName(alpha3: string) {
    return nameByAlpha3.get(alpha3);
}
