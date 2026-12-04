import type { IconName } from "@/components/icon";
import { COLORS, categoryLook, methodLook } from "./catalog";
import type { Transaction } from "./types";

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
  if (f.category) return categoryLook(f.category);
  if (f.method) return methodLook(f.method);
  if (f.merchant) return { ...categoryLook(matches[0]?.category ?? ""), name: f.merchant };
  if (f.show === "large") return { name: "Large Purchases", color: COLORS.gray, icon: "receipt" };
  if (f.show === "usd") return { name: "Paid in USD", color: COLORS.green, icon: "dollar" };
  return { name: "Transactions", color: COLORS.gray, icon: "receipt" };
}
