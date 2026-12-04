export type Currency = "ARS" | "USD";

/** An expense from the Gastos database. Categories, methods and people are named as they are in Notion. */
export type Transaction = {
  id: string;
  merchant: string;
  category: string;
  amount: number;
  currency: Currency;
  /** What it was paid with. */
  method: string;
  /** Who it was for. */
  person: string;
  date: string;
  hour: number;
  paid: boolean;
  /** Repeats every month, like rent. */
  fixed: boolean;
};

export type GroupBy = "category" | "merchant" | "method";

/** Pesos spent per category, by month ("2026-12"). */
export type MonthTotals = Record<string, Record<string, number>>;

/** The choices Notion offers for an expense. */
export type ExpenseOptions = { categories: string[]; methods: string[]; people: string[] };

export type NewExpense = Pick<Transaction, "merchant" | "category" | "amount" | "method" | "person" | "date">;
