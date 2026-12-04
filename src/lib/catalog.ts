import type { IconName } from "@/components/icon";
import type { BillGroupId, BillPayment, CardId, CategoryId } from "./types";

/** Defined, with their dark versions, in globals.css. */
export const COLORS = {
  blue: "var(--color-blue)", green: "var(--color-green)", indigo: "var(--color-indigo)", orange: "var(--color-orange)",
  pink: "var(--color-pink)", purple: "var(--color-purple)", red: "var(--color-red)", teal: "var(--color-teal)",
  yellow: "var(--color-yellow)", cyan: "var(--color-cyan)", gray: "var(--color-gray)", faint: "var(--color-faint)",
};

export const CATEGORIES: Record<CategoryId, { name: string; color: string; icon: IconName }> = {
  groceries: { name: "Groceries", color: COLORS.yellow, icon: "groceries" },
  food: { name: "Food & Drink", color: COLORS.orange, icon: "food" },
  transport: { name: "Transport", color: COLORS.blue, icon: "transport" },
  baby: { name: "Baby", color: COLORS.pink, icon: "baby" },
  home: { name: "Home & Services", color: COLORS.green, icon: "home" },
  subs: { name: "Subscriptions", color: COLORS.purple, icon: "subs" },
};
export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[];

export const CARDS: Record<CardId, { name: string; short: string; color: string }> = {
  visa: { name: "VISA Galicia", short: "VISA", color: COLORS.indigo },
  master: { name: "Mastercard Galicia", short: "Master", color: COLORS.red },
  mp: { name: "Mercado Pago", short: "MP", color: COLORS.cyan },
  deel: { name: "Deel (USD)", short: "Deel", color: COLORS.purple },
  debit: { name: "Galicia debit", short: "Debit", color: COLORS.orange },
  cash: { name: "Cash", short: "Cash", color: COLORS.green },
};

/** Accounts that bills can be paid from. */
export const ACCOUNTS: { id: string; name: string; detail: string; color: string; icon: IconName; paysBills: boolean }[] = [
  { id: "galicia", name: "Galicia Account", detail: "Transfer · ARS", color: COLORS.orange, icon: "bank", paysBills: true },
  { id: "mpacc", name: "Mercado Pago", detail: "Transfer · ARS", color: COLORS.cyan, icon: "wallet", paysBills: true },
  { id: "cash", name: "Cash", detail: "Pay at branch or Rapipago", color: COLORS.green, icon: "cash", paysBills: true },
  { id: "wallbit", name: "Wallbit", detail: "USD balance", color: COLORS.purple, icon: "dollar", paysBills: false },
];

export const BILL_GROUPS: Record<BillGroupId, { name: string; color: string }> = {
  cards: { name: "Card Statements", color: COLORS.indigo },
  home: { name: "Home & Services", color: COLORS.green },
  subs: { name: "Subscriptions", color: COLORS.purple },
};

export const BILL_PAYMENT_COLORS: Record<BillPayment, string> = {
  Cash: COLORS.green, Transfer: COLORS.blue, "Auto-debit": COLORS.orange, VISA: COLORS.indigo,
};
