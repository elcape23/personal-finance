"use client";

import { useState } from "react";
import { BarChart, ChartSummary } from "@/components/bar-chart";
import { Tile } from "@/components/icon";
import { List, MoreMenu, Row, RowText, ScreenHeader, Segmented } from "@/components/ui";
import { useWallet } from "@/components/wallet";
import { COLORS, categoryLook, methodLook } from "@/lib/catalog";
import { daysBetween, monthDay, monthName } from "@/lib/dates";
import { formatAmount, plural, sum } from "@/lib/format";
import { GROUP_COLORS, monthWeeks } from "@/lib/spending";
import type { Transaction } from "@/lib/types";

const GROUPINGS = { bill: "Bill", category: "Category", payment: "Payment" };
type Grouping = keyof typeof GROUPINGS;

export function BillsScreen({ today, bills }: { today: string; bills: Transaction[] }) {
  const { openPaySheet } = useWallet();
  const [by, setBy] = useState<Grouping>("bill");
  const inPesos = bills.filter((b) => b.currency === "ARS");
  const unpaid = inPesos.filter((b) => !b.paid);
  const total = sum(inPesos, (b) => b.amount);
  const left = sum(unpaid, (b) => b.amount);

  function groupOf(bill: Transaction) {
    if (by === "category") return { key: bill.category, ...categoryLook(bill.category) };
    if (by === "payment") return { key: bill.method, ...methodLook(bill.method) };
    return { key: bill.id, name: bill.merchant, color: GROUP_COLORS[bills.indexOf(bill) % GROUP_COLORS.length] };
  }
  const groups = [...new Map(unpaid.map((b) => [groupOf(b).key, groupOf(b)])).values()];
  const columns = monthWeeks(today).map(({ tick, label, from, to }) => ({
    tick, label,
    segments: groups.map((group) => ({
      ...group,
      value: sum(unpaid.filter((b) => b.date >= from && b.date <= to && groupOf(b).key === group.key), (b) => b.amount),
    })),
  }));

  return (
    <>
      <ScreenHeader title="Left This Month" scrolledTitle={monthName(today)}>
        {/* The POC shows this option here without an action. */}
        <MoreMenu items={[{ label: "Comparison", checked: false, icon: "chart", onSelect: () => {} }]} />
      </ScreenHeader>
      <div className="flex flex-col gap-4">
        <div className="px-1">
          <h1 className="text-large-title">{monthName(today)}</h1>
          <p className="text-subhead text-secondary">Upcoming payments</p>
        </div>
        <div className="flex flex-col gap-3.5 rounded-card bg-card p-4">
          <Segmented options={GROUPINGS} value={by} onChange={setBy} />
          <BarChart key={by} kicker="To Pay" columns={columns}>
            <ChartSummary label="Left to Pay" total={left} note={`${formatAmount(total - left)} of ${formatAmount(total)} paid`} />
          </BarChart>
        </div>
        <h2 className="mt-1 -mb-2 ml-1 text-title2">Upcoming</h2>
        {!bills.length && <p className="rounded-card bg-card px-4 py-5 text-center text-secondary">No Bills</p>}
        <List>
          {bills.map((bill) => (
            <Row key={bill.id} onClick={() => openPaySheet(bill)} disabled={bill.paid} tile={<Tile icon={categoryLook(bill.category).icon} color={bill.paid ? COLORS.faint : groupOf(bill).color} />}>
              <RowText title={bill.merchant} lines={[<BillStatus key="status" bill={bill} today={today} />]} />
              <span className={bill.paid ? "text-disabled line-through" : ""}>{formatAmount(bill.amount, bill.currency)}</span>
            </Row>
          ))}
        </List>
      </div>
    </>
  );
}

function BillStatus({ bill, today }: { bill: Transaction; today: string }) {
  if (bill.paid) return <span className="text-paid">Paid</span>;
  const days = daysBetween(today, bill.date);
  if (days < 0) return <span className="text-soon">Overdue · {bill.method}</span>;
  if (days <= 5) return <span className="text-soon">Due in {plural(days, "day")} · {bill.method}</span>;
  return <>Due {monthDay(bill.date)} · {bill.method}</>;
}
