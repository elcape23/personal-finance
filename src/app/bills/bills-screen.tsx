"use client";

import { useState } from "react";
import { BarChart, ChartSummary } from "@/components/bar-chart";
import { Tile } from "@/components/icon";
import { List, MoreMenu, Row, RowText, ScreenHeader, Segmented } from "@/components/ui";
import { useWallet } from "@/components/wallet";
import { BILL_GROUPS, BILL_PAYMENT_COLORS, COLORS } from "@/lib/catalog";
import { TODAY, daysBetween, monthDay, monthName } from "@/lib/dates";
import { formatAmount, plural, sum } from "@/lib/format";
import { monthWeeks } from "@/lib/spending";
import type { Bill } from "@/lib/types";

const GROUPINGS = { bill: "Bill", category: "Category", payment: "Payment" };
type Grouping = keyof typeof GROUPINGS;

function groupOf(bill: Bill, by: Grouping) {
  if (by === "bill") return { key: bill.id, name: bill.name, color: bill.color };
  if (by === "category") return { key: bill.group, ...BILL_GROUPS[bill.group] };
  return { key: bill.payWith, name: bill.payWith, color: BILL_PAYMENT_COLORS[bill.payWith] };
}

export function BillsScreen({ bills }: { bills: Bill[] }) {
  const { paid, openPaySheet } = useWallet();
  const [by, setBy] = useState<Grouping>("bill");
  const unpaid = bills.filter((b) => !paid.includes(b.id));
  const total = sum(bills, (b) => b.amount);
  const left = sum(unpaid, (b) => b.amount);

  const groups = [...new Map(bills.map((b) => [groupOf(b, by).key, groupOf(b, by)])).values()];
  const columns = monthWeeks(TODAY).map(({ tick, label, from, to }) => ({
    tick, label,
    segments: groups.map((group) => ({
      ...group,
      value: sum(unpaid.filter((b) => b.due >= from && b.due <= to && groupOf(b, by).key === group.key), (b) => b.amount),
    })),
  }));

  return (
    <>
      <ScreenHeader title="Left This Month" scrolledTitle={monthName(TODAY)}>
        {/* The POC shows this option here without an action. */}
        <MoreMenu items={[{ label: "Comparison", checked: false, icon: "chart", onSelect: () => {} }]} />
      </ScreenHeader>
      <div className="flex flex-col gap-4">
        <div className="px-1">
          <h1 className="text-large-title">{monthName(TODAY)}</h1>
          <p className="text-subhead text-secondary">Upcoming payments</p>
        </div>
        <div className="flex flex-col gap-3.5 rounded-card bg-card p-4">
          <Segmented options={GROUPINGS} value={by} onChange={setBy} />
          <BarChart key={by} kicker="To Pay" columns={columns}>
            <ChartSummary label="Left to Pay" total={left} note={`${formatAmount(total - left)} of ${formatAmount(total)} paid`} />
          </BarChart>
        </div>
        <h2 className="mt-1 -mb-2 ml-1 text-title2">Upcoming</h2>
        <List>
          {bills.map((bill) => {
            const isPaid = paid.includes(bill.id);
            return (
              <Row key={bill.id} onClick={() => openPaySheet(bill)} disabled={isPaid} tile={<Tile icon={bill.icon} color={isPaid ? COLORS.faint : groupOf(bill, by).color} />}>
                <RowText title={bill.name} lines={[<BillStatus key="status" bill={bill} isPaid={isPaid} />]} />
                <span className={isPaid ? "text-disabled line-through" : ""}>{formatAmount(bill.amount)}</span>
              </Row>
            );
          })}
        </List>
      </div>
    </>
  );
}

function BillStatus({ bill, isPaid }: { bill: Bill; isPaid: boolean }) {
  if (isPaid) return <span className="text-paid">Paid</span>;
  const days = daysBetween(TODAY, bill.due);
  if (days <= 5) return <span className="text-soon">Due in {plural(days, "day")} · {bill.payWith}</span>;
  return <>Due {monthDay(bill.due)} · {bill.payWith}</>;
}
