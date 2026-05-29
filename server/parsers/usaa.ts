import { parse } from "csv-parse/sync";

export type ParsedRow = {
  date: string;
  description: string;
  original_description: string;
  usaa_category: string;
  amount: number;
  status: "planned" | "pending" | "posted" | "reconciled";
};

// USAA category → suggested envelope name
const CATEGORY_MAP: Record<string, string> = {
  "Gas": "Transportation",
  "Rental Car & Taxi": "Transportation",
  "Electronics & Software": "Tech & Subscriptions",
  "Entertainment": "Entertainment",
  "Shopping": "Shopping",
  "Groceries": "Food & Dining",
  "Restaurants": "Food & Dining",
  "Fast Food": "Food & Dining",
  "Alcohol & Bars": "Food & Dining",
  "Business Services": "Business",
  "Investments": "Investments",
  "Income": "Income",
  "Fees & Charges": "Fees",
  "Transfer": "Transfer",
};

function mapStatus(raw: string): ParsedRow["status"] {
  switch (raw.toLowerCase()) {
    case "posted": return "reconciled";
    case "pending": return "pending";
    default: return "planned";
  }
}

function inferType(amount: number, category: string): "income" | "expense" | "transfer" {
  if (category === "Transfer") return "transfer";
  return amount >= 0 ? "income" : "expense";
}

export function parseUsaaCsv(csvText: string): ParsedRow[] {
  const records = parse(csvText, {
    columns: ["date", "description", "original_description", "usaa_category", "amount", "status"],
    from_line: 2, // skip header
    skip_empty_lines: true,
    cast: (value, context) => {
      if (context.column === "amount") return parseFloat(value);
      return value.trim();
    },
  }) as ParsedRow[];

  return records.map((r) => ({
    ...r,
    status: mapStatus(r.status as unknown as string),
  }));
}

export function suggestEnvelope(usaaCategory: string): string {
  return CATEGORY_MAP[usaaCategory] ?? "Uncategorized";
}

export function inferTransactionType(amount: number, usaaCategory: string): "income" | "expense" | "transfer" {
  return inferType(amount, usaaCategory);
}
