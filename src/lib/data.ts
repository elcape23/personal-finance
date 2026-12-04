import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { addMonths, startOfMonth } from "./dates";
import { queryExpenses, queryOptions } from "./notion";
import { getViewer } from "./session";
import type { MonthTotals } from "./types";

/**
 * Two years of expenses, split so that a change only reloads its own part:
 * this month onwards, then three months at a time.
 */
export function periods(today: string) {
  const thisMonth = startOfMonth(today);
  const past = Array.from({ length: 8 }, (_, i) => ({ from: addMonths(thisMonth, -3 * (i + 1)), to: addMonths(thisMonth, -3 * i) }));
  return [{ from: thisMonth, to: undefined }, ...past];
}

async function getPeriod(from: string, to?: string) {
  "use cache: remote";
  cacheTag(`expenses-${from}`);
  if (to) cacheLife("hours");
  else cacheLife("minutes");
  return queryExpenses(from, to);
}

async function getExpenses() {
  const { today } = await getViewer();
  return (await Promise.all(periods(today).map(({ from, to }) => getPeriod(from, to)))).flat();
}

/** Paid expenses, newest first. */
export const getTransactions = async () => (await getExpenses()).filter((t) => t.paid);

/** This month's unpaid and fixed expenses, soonest first. */
export async function getBills() {
  const { today } = await getViewer();
  const month = today.slice(0, 7);
  return (await getExpenses()).filter((t) => t.date.startsWith(month) && (!t.paid || t.fixed)).reverse();
}

/** Pesos spent on fixed expenses in each of the 11 months before this one. */
export async function getBillHistory() {
  const { today } = await getViewer();
  const fixed = (await getTransactions()).filter((t) => t.fixed && t.currency === "ARS");
  return Array.from({ length: 11 }, (_, i) => {
    const month = addMonths(today, i - 11).slice(0, 7);
    return fixed.reduce((total, t) => total + (t.date.startsWith(month) ? t.amount : 0), 0);
  });
}

export async function getMonthTotals() {
  const months: MonthTotals = {};
  for (const { date, category, amount, currency } of await getTransactions()) {
    if (currency !== "ARS") continue;
    const month = (months[date.slice(0, 7)] ??= {});
    month[category] = (month[category] ?? 0) + amount;
  }
  return months;
}

async function loadOptions() {
  "use cache: remote";
  cacheLife("hours");
  return queryOptions();
}

export async function getOptions() {
  await getViewer();
  return loadOptions();
}
