import type { ChartColumn } from "@/components/bar-chart";
import type { IconName } from "@/components/icon";
import { COLORS, categoryLook, methodLook } from "./catalog";
import { MONTHS, addDays, addMonths, dayMonth, dayOfMonth, endOfMonth, monthName, startOfMonth, weekday, weekdayIndex } from "./dates";
import { formatAmount, sum } from "./format";
import type { GroupBy, MonthTotals, Transaction } from "./types";

export type Group = { key: string; name: string; color: string; icon: IconName; amount: number; count: number };

/** Everything a spending chart and its list need. Amounts are ARS only. */
export type SpendingView = { title: string; note: string; total: number; groups: Group[]; columns: ChartColumn[] };

type ColumnSpec = { tick: string; label: string; has: (t: Transaction) => boolean };
type GroupTotal = { key: string; amount: number; count: number; /** Sets a merchant's icon. */ category?: string };

export const GROUP_COLORS = [COLORS.blue, COLORS.orange, COLORS.green, COLORS.pink, COLORS.purple, COLORS.teal, COLORS.indigo, COLORS.yellow];

/** Adds names, colours and icons, largest first. With more than six categories, only the top five are in colour. */
function rankGroups(totals: GroupTotal[], by: GroupBy): Group[] {
  return [...totals].sort((a, b) => b.amount - a.amount).map(({ key, amount, count, category }, i) => {
    if (by === "category") {
      const look = categoryLook(key);
      return { key, amount, count, ...look, color: totals.length > 6 && i >= 5 ? COLORS.gray : look.color };
    }
    if (by === "method") return { key, amount, count, ...methodLook(key) };
    return { key, amount, count, name: key, color: GROUP_COLORS[i % GROUP_COLORS.length], icon: categoryLook(category ?? "").icon };
  });
}

function groupTransactions(transactions: Transaction[], by: GroupBy) {
  const totals = new Map<string, GroupTotal>();
  for (const t of transactions) {
    const group = totals.get(t[by]) ?? { key: t[by], amount: 0, count: 0, category: t.category };
    totals.set(t[by], { ...group, amount: group.amount + t.amount, count: group.count + 1 });
  }
  return rankGroups([...totals.values()], by);
}

function viewOf(all: Transaction[], from: string, to: string, by: GroupBy, title: string, note: string, specs: ColumnSpec[]): SpendingView {
  const inRange = all.filter((t) => t.date >= from && t.date <= to);
  const transactions = inRange.filter((t) => t.currency === "ARS");
  const usd = sum(inRange.filter((t) => t.currency === "USD"), (t) => t.amount);
  const groups = groupTransactions(transactions, by);
  return {
    title, groups,
    note: usd ? `+ ${formatAmount(usd, "USD")} · ${note}` : note,
    total: sum(transactions, (t) => t.amount),
    columns: specs.map(({ tick, label, has }) => {
      const column = transactions.filter(has);
      return {
        tick, label,
        segments: groups.map(({ key, name, color }) => ({ key, name, color, value: sum(column.filter((t) => t[by] === key), (t) => t.amount) })),
      };
    }),
  };
}

export function dayView(all: Transaction[], by: GroupBy, today: string) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const specs = Array.from({ length: 8 }, (_, i): ColumnSpec => ({
    tick: String(i * 3),
    label: `${dayMonth(today)}, ${pad(i * 3)}–${pad(i * 3 + 3)}`,
    has: (t) => Math.floor(t.hour / 3) === i,
  }));
  return viewOf(all, today, today, by, `Today, ${dayMonth(today)}`, "Bars by 3-hour block", specs);
}

export const startOfWeek = (today: string) => addDays(today, -weekdayIndex(today));

export function weekView(all: Transaction[], by: GroupBy, today: string) {
  const from = startOfWeek(today);
  const to = addDays(from, 6);
  const specs = Array.from({ length: 7 }, (_, i): ColumnSpec => {
    const date = addDays(from, i);
    return { tick: weekday(date)[0], label: `${weekday(date)} ${dayMonth(date)}`, has: (t) => t.date === date };
  });
  return viewOf(all, from, to, by, `${dayMonth(from)} – ${dayMonth(to)}`, "ARS shown", specs);
}

/** The weeks of a month, counted from the 1st. */
export function monthWeeks(iso: string) {
  const last = endOfMonth(iso);
  return [1, 8, 15, 22, 29].filter((day) => day <= dayOfMonth(last)).map((day) => {
    const from = addDays(startOfMonth(iso), day - 1);
    const end = addDays(from, 6);
    const to = end < last ? end : last;
    return { tick: String(day), label: `${day}–${dayMonth(to)}`, from, to };
  });
}

function monthView(all: Transaction[], by: GroupBy, month: string, note: string) {
  const specs = monthWeeks(month).map(({ tick, label, from, to }): ColumnSpec => ({ tick, label, has: (t) => t.date >= from && t.date <= to }));
  return viewOf(all, startOfMonth(month), endOfMonth(month), by, monthName(month), note, specs);
}

export const thisMonthView = (all: Transaction[], by: GroupBy, today: string) => monthView(all, by, today, "Month to date · bars by week");
export const lastMonthView = (all: Transaction[], by: GroupBy, today: string) => monthView(all, by, addMonths(today, -1), "Bars by week");

const change = (current: number, previous: number) => {
  if (!previous) return "New";
  const percent = Math.round(((current - previous) / previous) * 100);
  return `${percent > 0 ? "+" : ""}${percent}%`;
};

/** Whole months from `from` to `to`, against the same number of months before. */
export function comparisonView(history: MonthTotals, from: string, to: string): SpendingView & { changes: Record<string, string> } {
  const count = (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + Number(to.slice(5, 7)) - Number(from.slice(5, 7)) + 1;
  const months = Array.from({ length: count }, (_, i) => addMonths(from, i));
  const totalsOf = (month: string) => history[month.slice(0, 7)] ?? {};
  const name = (month: string) => MONTHS[Number(month.slice(5, 7)) - 1].slice(0, 3);

  const categories = [...new Set(months.flatMap((month) => Object.keys(totalsOf(month))))];
  const current = (category: string) => sum(months, (month) => totalsOf(month)[category] ?? 0);
  const before = months.map((month) => totalsOf(addMonths(month, -count)));
  const previousTotal = sum(before, (totals) => sum(Object.values(totals), (amount) => amount));
  const total = sum(categories, current);
  const groups = rankGroups(categories.map((key) => ({ key, amount: current(key), count: 0 })), "category");

  const [previousFrom, previousTo] = [name(addMonths(from, -count)), name(addMonths(from, -1))];
  const range = previousFrom === previousTo ? previousFrom : `${previousFrom} – ${previousTo}`;

  return {
    title: "Comparison",
    note: previousTotal ? `${change(total, previousTotal)} vs ${range} (${formatAmount(previousTotal)})` : "No earlier data to compare",
    total, groups,
    changes: Object.fromEntries(categories.map((key) => [key, change(current(key), sum(before, (totals) => totals[key] ?? 0))])),
    columns: months.map((month) => ({
      tick: name(month),
      label: count <= 2 ? `${name(month)} ${month.slice(0, 4)}` : name(month),
      segments: groups.map(({ key, name, color }) => ({ key, name, color, value: totalsOf(month)[key] ?? 0 })),
    })),
  };
}
