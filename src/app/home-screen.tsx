"use client";

import { useState } from "react";
import { BarChart, ChartSummary } from "@/components/bar-chart";
import { Icon } from "@/components/icon";
import { ScreenLink } from "@/components/screen-transition";
import { HEADER, TransactionList, useTitleHidden } from "@/components/ui";
import { useWallet } from "@/components/wallet";
import { dayMonth } from "@/lib/dates";
import { formatAmount, formatCompact, sum } from "@/lib/format";
import { dayView, inCategoryOrder, thisMonthView, weekView } from "@/lib/spending";
import type { Bill, Transaction } from "@/lib/types";

const PERIODS = { Day: dayView, Week: weekView, Month: thisMonthView };
const PERIOD_NAMES = Object.keys(PERIODS) as (keyof typeof PERIODS)[];

export function HomeScreen({ transactions, bills, billHistory }: { transactions: Transaction[]; bills: Bill[]; billHistory: number[] }) {
  const [periodName, setPeriodName] = useState<keyof typeof PERIODS>("Week");
  const titleHidden = useTitleHidden();
  const period = PERIODS[periodName](transactions, "category");

  return (
    <div className="flex flex-col gap-5">
      <header className={`${HEADER} -mb-2.5`}>
        <div className="flex rounded-full p-1 glass">
          {PERIOD_NAMES.map((name) => (
            <button key={name} type="button" aria-pressed={name === periodName} onClick={() => setPeriodName(name)} className={`h-10 rounded-full px-4 text-bar ${name === periodName ? "bg-fill font-semibold" : ""}`}>
              {name}
            </button>
          ))}
        </div>
        <nav className="flex rounded-full glass">
          <ScreenLink href="/search" aria-label="Search" className="flex size-12 items-center justify-center"><Icon name="search" size={21} weight={2.2} /></ScreenLink>
          <ScreenLink href="/payment-methods" aria-label="Payment methods" className="flex size-12 items-center justify-center"><Icon name="more" size={21} weight={4} /></ScreenLink>
        </nav>
        {titleHidden && <span className="pointer-events-none absolute inset-x-0 top-full -mt-2.5 bg-linear-to-b from-ground from-70% to-transparent pt-0.5 pb-3 text-center text-bar font-semibold">{period.title}</span>}
      </header>

      <div className="mt-0.5 ml-1 flex items-baseline justify-between gap-3">
        <h1 className="text-large-title">{period.title}</h1>
        <ScreenLink href="/spending" className="shrink-0 px-1 py-2.5 text-tint">Show All</ScreenLink>
      </div>

      <div className="rounded-card bg-card p-4">
        <BarChart key={periodName} kicker="Total" columns={inCategoryOrder(period.columns)}>
          <ChartSummary label="Total Spending" total={period.total} note={period.note} />
        </BarChart>
      </div>

      <BillsOverview bills={bills} billHistory={billHistory} />

      <section className="flex flex-col gap-2">
        <h2 className="mt-2 ml-1 text-title2">Latest Transactions</h2>
        <TransactionList transactions={transactions} showMethod />
      </section>

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+24px)] mx-auto flex max-w-column justify-end px-5">
        {/* TODO: open the "add transaction" flow. The prototype leaves this as a placeholder. */}
        <button type="button" aria-label="Add" className="pointer-events-auto flex size-15 items-center justify-center rounded-full glass">
          <Icon name="plus" size={26} weight={2.6} />
        </button>
      </div>
    </div>
  );
}

function BillsOverview({ bills, billHistory }: { bills: Bill[]; billHistory: number[] }) {
  const { paid, openPaySheet } = useWallet();
  const next = bills.find((b) => !paid.includes(b.id));
  const total = sum(bills, (b) => b.amount);
  const left = sum(bills.filter((b) => !paid.includes(b.id)), (b) => b.amount);
  const months = [...billHistory, total - left];
  const max = Math.max(...billHistory, total);

  return (
    <section className="flex flex-col gap-2">
      <h2 className="ml-1 text-title2">To Pay</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3">
          <ScreenLink href="/bills" className="flex flex-col rounded-card bg-card px-4 py-3.5">
            <span className="text-subhead">Left This Month</span>
            <span className="text-figure">{formatAmount(left)}</span>
            <span className="text-footnote text-secondary">{formatAmount(total - left)} of {formatAmount(total)} paid</span>
          </ScreenLink>
          <ScreenLink href="/bills" className="flex flex-col rounded-card bg-card px-4 py-3.5">
            <span className="text-subhead">Yearly Bills</span>
            <span className="text-footnote text-secondary">Avg {formatCompact(sum(billHistory, (v) => v) / billHistory.length)} per month</span>
            <span className="mt-2.5 flex h-14 gap-[5px]" aria-hidden="true">
              {months.map((value, i) => (
                <span key={i} className="flex flex-1 items-end overflow-hidden rounded-[4px] bg-track">
                  <span className={`w-full rounded-[4px] ${i === months.length - 1 ? "bg-tint" : "bg-faint"}`} style={{ height: `${(value / max) * 100}%` }} />
                </span>
              ))}
            </span>
          </ScreenLink>
        </div>
        <div className="flex flex-col justify-between gap-4 rounded-card bg-card px-4 pt-3.5 pb-4">
          <div className="flex flex-col">
            <span className="text-subhead">{next ? "Payment Due" : "Nothing Due"}</span>
            <span className="text-figure">{next ? dayMonth(next.due) : "—"}</span>
            <span className="mt-1.5 text-footnote text-secondary">{next?.name ?? "All bills paid"}</span>
            <span className="text-subhead font-semibold">{formatAmount(next?.amount ?? 0)}</span>
          </div>
          <button type="button" disabled={!next} onClick={() => next && openPaySheet(next)} className="min-h-11 rounded-full bg-fill font-semibold disabled:text-disabled">
            {next ? "Pay" : "All Paid"}
          </button>
        </div>
      </div>
    </section>
  );
}
