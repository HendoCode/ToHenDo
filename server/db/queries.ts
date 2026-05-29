import { type DatabaseSync } from "node:sqlite";

export type User = {
  id: number;
  google_id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Session = {
  id: string;
  user_id: number;
  expires_at: string;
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
  type: "income" | "expense" | "transfer";
  status: "planned" | "pending" | "posted" | "reconciled";
  is_recurring: number;
  sort_order: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

// Users
export function findUserByGoogleId(db: DatabaseSync, googleId: string): User | null {
  return db.prepare("SELECT * FROM users WHERE google_id = ?").get(googleId) as User | null;
}

export function createUser(db: DatabaseSync, data: { google_id: string; email: string; name?: string; avatar_url?: string }): User {
  return db.prepare("INSERT INTO users (google_id, email, name, avatar_url) VALUES (?, ?, ?, ?) RETURNING *")
    .get(data.google_id, data.email, data.name ?? null, data.avatar_url ?? null) as User;
}

// Sessions
export function createSession(db: DatabaseSync, id: string, userId: number, expiresAt: Date): void {
  db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)")
    .run(id, userId, expiresAt.toISOString());
}

export function getSession(db: DatabaseSync, id: string): (Session & { user: User }) | null {
  const row = db.prepare(`
    SELECT s.id, s.user_id, s.expires_at,
           u.id as u_id, u.google_id, u.email, u.name, u.avatar_url, u.created_at as u_created_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.id = ? AND s.expires_at > datetime('now')
  `).get(id) as any;
  if (!row) return null;
  return {
    id: row.id,
    user_id: row.user_id,
    expires_at: row.expires_at,
    user: { id: row.u_id, google_id: row.google_id, email: row.email, name: row.name, avatar_url: row.avatar_url, created_at: row.u_created_at },
  };
}

export function deleteSession(db: DatabaseSync, id: string): void {
  db.prepare("DELETE FROM sessions WHERE id = ?").run(id);
}

// Accounts
export function getAccounts(db: DatabaseSync, userId: number): Account[] {
  return db.prepare("SELECT * FROM accounts WHERE user_id = ? ORDER BY name").all(userId) as Account[];
}

export function createAccount(db: DatabaseSync, data: Omit<Account, "id" | "created_at">): Account {
  return db.prepare(
    "INSERT INTO accounts (user_id, name, institution, type, currency, current_balance) VALUES (?, ?, ?, ?, ?, ?) RETURNING *"
  ).get(data.user_id, data.name, data.institution, data.type, data.currency, data.current_balance) as Account;
}

// Envelopes
export function getEnvelopes(db: DatabaseSync, userId: number): Envelope[] {
  return db.prepare("SELECT * FROM envelopes WHERE user_id = ? ORDER BY sort_order, name").all(userId) as Envelope[];
}

export function createEnvelope(db: DatabaseSync, data: Omit<Envelope, "id" | "created_at">): Envelope {
  return db.prepare(
    "INSERT INTO envelopes (user_id, name, monthly_budget, color, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?) RETURNING *"
  ).get(data.user_id, data.name, data.monthly_budget, data.color, data.icon, data.sort_order) as Envelope;
}

// Transactions
export function getTransactions(
  db: DatabaseSync,
  userId: number,
  opts?: { from?: string; to?: string; accountId?: number; envelopeId?: number }
): Transaction[] {
  let sql = "SELECT * FROM transactions WHERE user_id = ?";
  const args: (string | number)[] = [userId];
  if (opts?.from) { sql += " AND date >= ?"; args.push(opts.from); }
  if (opts?.to) { sql += " AND date <= ?"; args.push(opts.to); }
  if (opts?.accountId) { sql += " AND account_id = ?"; args.push(opts.accountId); }
  if (opts?.envelopeId) { sql += " AND envelope_id = ?"; args.push(opts.envelopeId); }
  sql += " ORDER BY date DESC, sort_order ASC";
  return db.prepare(sql).all(...args) as Transaction[];
}

export function createTransaction(db: DatabaseSync, data: Omit<Transaction, "id" | "created_at" | "updated_at">): Transaction {
  return db.prepare(`
    INSERT INTO transactions
      (user_id, account_id, envelope_id, recurring_rule_id, amount, description, original_description, date, type, status, is_recurring, sort_order, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *
  `).get(
    data.user_id, data.account_id, data.envelope_id, data.recurring_rule_id,
    data.amount, data.description, data.original_description, data.date,
    data.type, data.status, data.is_recurring, data.sort_order, data.notes
  ) as Transaction;
}

export function updateTransactionDate(db: DatabaseSync, id: number, date: string): Transaction {
  return db.prepare("UPDATE transactions SET date = ?, updated_at = datetime('now') WHERE id = ? RETURNING *")
    .get(date, id) as Transaction;
}

export function updateTransactionEnvelope(db: DatabaseSync, id: number, envelopeId: number | null): Transaction {
  return db.prepare("UPDATE transactions SET envelope_id = ?, updated_at = datetime('now') WHERE id = ? RETURNING *")
    .get(envelopeId, id) as Transaction;
}

export function findDuplicateTransaction(
  db: DatabaseSync, userId: number, date: string, originalDescription: string, amount: number
): Transaction | null {
  return db.prepare(
    "SELECT * FROM transactions WHERE user_id = ? AND date = ? AND original_description = ? AND amount = ? LIMIT 1"
  ).get(userId, date, originalDescription, amount) as Transaction | null;
}

export function bulkInsertTransactions(
  db: DatabaseSync,
  rows: Omit<Transaction, "id" | "created_at" | "updated_at">[]
): number {
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO transactions
      (user_id, account_id, envelope_id, recurring_rule_id, amount, description, original_description, date, type, status, is_recurring, sort_order, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  let count = 0;
  db.exec("BEGIN");
  try {
    for (const r of rows) {
      const result = stmt.run(
        r.user_id, r.account_id, r.envelope_id, r.recurring_rule_id,
        r.amount, r.description, r.original_description, r.date,
        r.type, r.status, r.is_recurring, r.sort_order, r.notes
      );
      if (result.changes > 0) count++;
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  return count;
}
