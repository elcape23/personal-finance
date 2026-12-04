import type { ChartColumn } from "@/components/bar-chart";
import type { IconName } from "@/components/icon";
import { CARDS, CATEGORIES, CATEGORY_IDS, COLORS } from "./catalog";
import { MONTHS, TODAY, addDays, dayMonth, dayOfMonth, endOfMonth, monthName, startOfMonth, weekday, weekdayIndex } from "./dates";
import { formatAmount, sum } from "./format";
import type { CardId, CategoryId, CategoryTotals, GroupBy, GroupTotal, SpendingHistory, Transaction } from "./types";

export type Group = { key: string; name: string; color: string; icon: IconName; amount: number; count: number };

/** Everything a spending chart and its list need. Amounts are ARS only. */
export type SpendingView = { title: string; note: string; total: number; groups: Group[]; columns: ChartColumn[] };

type ColumnSpec = { tick: string; label: string; has: (t: Transaction) => boolean };

const MERCHANT_COLORS = [COLORS.blue, COLORS.orange, COLORS.green, COLORS.pink, COLORS.purple, COLORS.teal, COLORS.indigo, COLORS.yellow];

/** Adds names, colours and icons, largest first. */
function rankGroups(totals: GroupTotal[], by: GroupBy): Group[] {
  return [...totals].sort((a, b) => b.amount - a.amount).map(({ key, amount, count, category }, i) => {
    if (by === "category") return { key, amount, count, ...CATEGORIES[key as CategoryId] };
    if (by === "method") return { key, amount, count, name: CARDS[key as CardId].name, color: CARDS[key as CardId].color, icon: "card" };
    return {
      key, amount, count, name: key,
      color: category ? MERCHANT_COLORS[i % MERCHANT_COLORS.length] : COLORS.gray,
      icon: category ? CATEGORIES[category].icon : "receipt",
    };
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
  const transactions = all.filter((t) => t.currency === "ARS" && t.date >= from && t.date <= to);
  const groups = groupTransactions(transactions, by);
  return {
    title, note, groups,
    total: sum(transactions, (t) => t.amount),
    columns: specs.map(({ tick, label, has }) => ({
      tick, label,
      segments: groups.map(({ key, name, color }) => ({
        key, name, color, value: sum(transactions.filter((t) => has(t) && t[by] === key), (t) => t.amount),
      })),
    })),
  };
}

export function dayView(all: Transaction[], by: GroupBy) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const specs = Array.from({ length: 8 }, (_, i): ColumnSpec => ({
    tick: String(i * 3),
    label: `${dayMonth(TODAY)}, ${pad(i * 3)}–${pad(i * 3 + 3)}`,
    has: (t) => Math.floor(t.hour / 3) === i,
  }));
  return viewOf(all, TODAY, TODAY, by, `Today, ${dayMonth(TODAY)}`, "Bars by 3-hour block", specs);
}

export function weekView(all: Transaction[], by: GroupBy) {
  const from = addDays(TODAY, -weekdayIndex(TODAY));
  const to = addDays(from, 6);
  const specs = Array.from({ length: 7 }, (_, i): ColumnSpec => {
    const date = addDays(from, i);
    return { tick: weekday(date)[0], label: `${weekday(date)} ${dayMonth(date)}`, has: (t) => t.date === date };
  });
  // As in the POC, this counts every USD charge listed, not just this week's.
  const usd = sum(all.filter((t) => t.currency === "USD"), (t) => t.amount);
  return viewOf(all, from, to, by, `${dayMonth(from)} – ${dayMonth(to)}`, `+ ${formatAmount(usd, "USD")} on Deel · ARS shown`, specs);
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

export function thisMonthView(all: Transaction[], by: GroupBy) {
  const specs = monthWeeks(TODAY).map(({ tick, label, from, to }): ColumnSpec => ({ tick, label, has: (t) => t.date >= from && t.date <= to }));
  return viewOf(all, startOfMonth(TODAY), endOfMonth(TODAY), by, monthName(TODAY), "Month to date · bars by week", specs);
}

/** Last month is only known as totals, so each bar is split in the month's overall proportions. */
export function lastMonthView({ lastMonth }: SpendingHistory, by: GroupBy): SpendingView {
  const month = addDays(startOfMonth(TODAY), -1);
  const total = sum(lastMonth.weeks, (amount) => amount);
  const groups = rankGroups(lastMonth.groups[by], by);
  return {
    title: monthName(month), note: "Bars by week", total, groups,
    columns: monthWeeks(month).map(({ tick, label }, i) => ({
      tick, label,
      segments: groups.map(({ key, name, color, amount }) => ({ key, name, color, value: (lastMonth.weeks[i] * amount) / total })),
    })),
  };
}

const change = (current: number, previous: number) => {
  if (!previous) return "New";
  const percent = Math.round(((current - previous) / previous) * 100);
  return `${percent > 0 ? "+" : ""}${percent}%`;
};

const addUp = (months: CategoryTotals[]) =>
  Object.fromEntries(CATEGORY_IDS.map((id) => [id, sum(months, (m) => m[id] ?? 0)])) as Record<CategoryId, number>;

/** Whole months of this year from `from` to `to`, against the same number of months before. */
export function comparisonView(all: Transaction[], history: SpendingHistory, from: string, to: string): SpendingView & { changes: Record<string, string> } {
  const thisMonth = Object.fromEntries(thisMonthView(all, "category").groups.map((g) => [g.key, g.amount])) as CategoryTotals;
  const months = [...history.months, thisMonth];
  const first = Number(from.slice(5, 7)) - 1;
  const selected = months.slice(first, Number(to.slice(5, 7)));
  const current = addUp(selected);
  const previous = addUp(months.slice(Math.max(0, first - selected.length), first));
  const total = sum(CATEGORY_IDS, (id) => current[id]);
  const previousTotal = sum(CATEGORY_IDS, (id) => previous[id]);

  const name = (month: number) => MONTHS[(month + 12) % 12].slice(0, 3);
  const [previousFrom, previousTo] = [name(first - selected.length), name(first - 1)];
  const range = previousFrom === previousTo ? previousFrom : `${previousFrom} – ${previousTo}`;

  return {
    title: "Comparison",
    note: previousTotal ? `${change(total, previousTotal)} vs ${range} (${formatAmount(previousTotal)})` : "No earlier data to compare",
    total,
    groups: rankGroups(CATEGORY_IDS.filter((id) => current[id]).map((id) => ({ key: id, amount: current[id], count: 0 })), "category"),
    changes: Object.fromEntries(CATEGORY_IDS.map((id) => [id, change(current[id], previous[id])])),
    columns: selected.map((month, i) => ({
      tick: name(first + i),
      label: selected.length <= 2 ? `${name(first + i)} ${TODAY.slice(0, 4)}` : name(first + i),
      segments: CATEGORY_IDS.map((id) => ({ key: id, name: CATEGORIES[id].name, color: CATEGORIES[id].color, value: month[id] ?? 0 })),
    })),
  };
}

/** Stacks categories in their fixed order instead of by size. */
export const inCategoryOrder = (columns: ChartColumn[]) =>
  columns.map((column) => ({ ...column, segments: CATEGORY_IDS.flatMap((id) => column.segments.filter((s) => s.key === id)) }));
