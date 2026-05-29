export type User = {
  id: number;
  google_id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Account = {
  id: number;
  user_id: number;
  name: string;
  institution: string;
  type: "checking" | "savings" | "credit" | "loan" | "investment" | "other";
  currency: string;
  current_balance: number;
  created_at: string;
};

export type Envelope = {
  id: number;
  user_id: number;
  name: string;
  monthly_budget: number | null;
  color: string;
  icon: string;
  sort_order: number;
  created_at: string;
};

export type TransactionStatus = "planned" | "pending" | "posted" | "reconciled";
export type TransactionType = "income" | "expense" | "transfer";

export type Transaction = {
  id: number;
  user_id: number;
  account_id: number | null;
  envelope_id: number | null;
  recurring_rule_id: number | null;
  amount: number;
  description: string;
  original_description: string | null;
  date: string;
  type: TransactionType;
  status: TransactionStatus;
  is_recurring: number;
  sort_order: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ImportPreviewRow = {
  date: string;
  description: string;
  original_description: string;
  amount: number;
  usaa_category: string;
  status: TransactionStatus;
  suggested_envelope: string;
  type: TransactionType;
  is_duplicate: boolean;
};

export type ImportPreview = {
  rows: ImportPreviewRow[];
  total: number;
  duplicates: number;
};
