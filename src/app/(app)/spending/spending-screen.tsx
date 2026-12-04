"use client";

import { useState } from "react";
import { BarChart, ChartSummary } from "@/components/bar-chart";
import { Icon, Tile } from "@/components/icon";
import { useTabs } from "@/components/tabs";
import { List, MoreMenu, Row, RowText, ScreenHeader, Segmented } from "@/components/ui";
import { addDays, addMonths, dayMonth, startOfMonth } from "@/lib/dates";
import { transactionsHref } from "@/lib/filters";
import { formatAmount, plural } from "@/lib/format";
import { comparisonView, lastMonthView, thisMonthView, type Group } from "@/lib/spending";
import type { GroupBy, MonthTotals, Transaction } from "@/lib/types";

/** `transactions` covers this month and the last one. */
export function SpendingScreen({ today, transactions, history }: { today: string; transactions: Transaction[]; history: MonthTotals }) {
  const [mode, setMode] = useState<"this" | "last" | "compare">("this");
  const [groupBy, setGroupBy] = useState<GroupBy>("category");
  const [from, setFrom] = useState(addMonths(today, -2));
  const [to, setTo] = useState(addDays(startOfMonth(today), -1));

  // Tapping a tab starts the screen over on the current month.
  const { tabOf, taps } = useTabs();
  const [lastTaps, setLastTaps] = useState(taps);
  if (taps !== lastTaps) {
    setLastTaps(taps);
    setMode("this");
  }

  const comparison = mode === "compare" ? comparisonView(history, from, to) : null;
  const view = comparison ?? (mode === "last" ? lastMonthView(transactions, groupBy, today) : thisMonthView(transactions, groupBy, today));
  const by = comparison ? "category" : groupBy;

  function describe({ key, amount, count }: Group) {
    const share = `${Math.round((amount / view.total) * 100)}%`;
    return comparison ? `${comparison.changes[key]} vs previous · ${share} of total` : `${plural(count, "Transaction")} · ${share}`;
  }

  return (
    <>
      <ScreenHeader scrolledTitle={view.title} hasBack={tabOf("/spending") !== "/spending"} onBack={() => setMode("this")}>
        <MoreMenu
          items={[
            { label: "This Month", checked: mode === "this", onSelect: () => setMode("this") },
            { label: "Last Month", checked: mode === "last", endsSection: true, onSelect: () => setMode("last") },
            { label: "Comparison", checked: mode === "compare", icon: "chart", onSelect: () => setMode("compare") },
          ]}
        />
      </ScreenHeader>
      <div className="flex flex-col gap-4">
        <h1 className="px-1 text-large-title">{view.title}</h1>
        {comparison ? (
          <div className="flex h-14 items-center gap-1 rounded-full bg-card px-3.5">
            <Icon name="calendar" size={22} className="text-tint" />
            <DateField label="From" value={from} min={addMonths(today, -11)} max={to} onChange={setFrom} />
            <span aria-hidden="true" className="text-faint">–</span>
            <DateField label="To" value={to} min={from} max={today} onChange={setTo} />
          </div>
        ) : (
          <Segmented options={{ category: "Category", merchant: "Merchant", method: "Payment" }} value={groupBy} onChange={setGroupBy} />
        )}
        <div className="rounded-card bg-card p-4">
          <BarChart key={`${mode}-${by}`} kicker="Total" columns={view.columns} showTotals={!!comparison}>
            <ChartSummary label="Total Spending" total={view.total} note={view.note} />
          </BarChart>
        </div>
        <List>
          {view.groups.map((group) => (
            <Row key={group.key} href={transactionsHref({ [by]: group.key })} tile={<Tile icon={group.icon} color={group.color} />}>
              <RowText title={group.name} lines={[describe(group)]} />
              {formatAmount(group.amount)}
              <Icon name="chevron" size={16} weight={2.4} className="-mr-1 text-chevron" />
            </Row>
          ))}
        </List>
      </div>
    </>
  );
}

/** A styled date with the native picker laid invisibly over it. */
function DateField({ label, value, min, max, onChange }: { label: string; value: string; min: string; max: string; onChange: (date: string) => void }) {
  return (
    <label className="relative flex flex-1 flex-col rounded-lg px-2 focus-within:outline-2 focus-within:outline-tint">
      <span className="text-caption text-secondary">{label}</span>
      <span className="text-bar font-semibold">{dayMonth(value)} {value.slice(0, 4)}</span>
      <input
        type="date"
        value={value}
        min={min}
        max={max}
        onClick={(event) => event.currentTarget.showPicker()}
        onChange={(event) => { if (event.target.value && event.target.validity.valid) onChange(event.target.value); }}
        className="absolute inset-0 size-full opacity-0"
      />
    </label>
  );
}
