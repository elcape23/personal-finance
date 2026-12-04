import type { IconName } from "@/components/icon";
import { CARDS, CATEGORIES, COLORS } from "./catalog";
import type { CardId, CategoryId, Transaction } from "./types";

/** Filters carried in the /transactions URL. */
export type TransactionFilter = Partial<Record<"category" | "merchant" | "method" | "show", string>>;

export const transactionsHref = (filter: TransactionFilter) => `/transactions?${new URLSearchParams(filter)}`;

const LARGE_PURCHASE = 30_000;

export function filterTransactions(all: Transaction[], f: TransactionFilter) {
  return all.filter((t) =>
    (!f.category || t.category === f.category) &&
    (!f.merchant || t.merchant === f.merchant) &&
    (!f.method || t.method === f.method) &&
    (f.show !== "large" || (t.currency === "ARS" && t.amount >= LARGE_PURCHASE)) &&
    (f.show !== "usd" || t.currency === "USD"));
}

export function describeFilter(f: TransactionFilter, matches: Transaction[]): { name: string; color: string; icon: IconName } {
  const category = CATEGORIES[f.category as CategoryId];
  const card = CARDS[f.method as CardId];
  if (category) return category;
  if (card) return { name: card.name, color: card.color, icon: "card" };
  if (f.merchant) return { ...CATEGORIES[matches[0]?.category ?? "groceries"], name: f.merchant };
  if (f.show === "large") return { name: "Large Purchases", color: COLORS.gray, icon: "receipt" };
  if (f.show === "usd") return { name: "Paid in USD", color: COLORS.green, icon: "dollar" };
  return { name: "Transactions", color: COLORS.gray, icon: "receipt" };
}
