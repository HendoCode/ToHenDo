import { parseUsaaCsv, type ParsedRow } from "./usaa.ts";

export type Institution = "USAA";

export function parseCSV(institution: Institution, csvText: string): ParsedRow[] {
  switch (institution) {
    case "USAA": return parseUsaaCsv(csvText);
    default: throw new Error(`Unsupported institution: ${institution}`);
  }
}

export type { ParsedRow };
