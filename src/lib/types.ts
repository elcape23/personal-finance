import type { IconName } from "@/components/icon";

export type Currency = "ARS" | "USD";
export type CategoryId = "groceries" | "food" | "transport" | "baby" | "home" | "subs";
export type CardId = "visa" | "master" | "mp" | "deel" | "debit" | "cash";

export type Transaction = {
  id: string;
  merchant: string;
  category: CategoryId;
  amount: number;
  currency: Currency;
  /** What it was paid with. */
  method: CardId;
  location: string;
  date: string;
  hour: number;
};

export type GroupBy = "category" | "merchant" | "method";
export type GroupTotal = { key: string; amount: number; count: number; /** Sets a merchant's icon. */ category?: CategoryId };
export type CategoryTotals = Partial<Record<CategoryId, number>>;

/** Totals for past months, which have no individual transactions. */
export type SpendingHistory = {
  lastMonth: { weeks: number[]; groups: Record<GroupBy, GroupTotal[]> };
  /** January up to last month. */
  months: CategoryTotals[];
};

export type BillGroupId = "cards" | "home" | "subs";
export type BillPayment = "Cash" | "Transfer" | "Auto-debit" | "VISA";

export type Bill = {
  id: string;
  name: string;
  amount: number;
  due: string;
  payWith: BillPayment;
  group: BillGroupId;
  icon: IconName;
  color: string;
};
