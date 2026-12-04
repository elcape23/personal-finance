"use client";

import { useState } from "react";
import { Icon, Tile, type IconName } from "@/components/icon";
import { ScreenLink } from "@/components/screen-transition";
import { List, Row, RowText, useGoBack } from "@/components/ui";
import { categoryLook } from "@/lib/catalog";
import { transactionsHref } from "@/lib/filters";
import { relativeDate } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { Transaction } from "@/lib/types";

const SUGGESTIONS = [
  { label: "Recurring Bills", href: transactionsHref({ category: "Membresías" }) },
  { label: "Large Purchases", href: transactionsHref({ show: "large" }) },
  { label: "Paid in USD", href: transactionsHref({ show: "usd" }) },
];

/** Shelves show this many categories and merchants, the most used first. */
const SHELF_SIZE = 15;
const MAX_RESULTS = 50;

export function SearchScreen({ today, transactions }: { today: string; transactions: Transaction[] }) {
  const [query, setQuery] = useState("");
  const goBack = useGoBack();
  const text = query.trim().toLowerCase();

  return (
    <>
      <h1 className="sr-only">Search</h1>
      <div className="flex flex-col gap-7 pt-[calc(env(safe-area-inset-top)+16px)]">
        {text ? <Results today={today} transactions={transactions} text={text} /> : <Browse transactions={transactions} />}
      </div>
      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+20px)] mx-auto flex max-w-column gap-2.5 px-3">
        <label className="flex h-13 min-w-0 flex-1 items-center gap-2 rounded-full px-4 glass">
          <Icon name="search" size={19} weight={2.2} className="text-secondary" />
          <input type="search" aria-label="Search transactions" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 text-bar outline-none" />
        </label>
        <button type="button" aria-label="Close search" onClick={() => { setQuery(""); goBack(); }} className="flex size-13 shrink-0 items-center justify-center rounded-full glass">
          <Icon name="close" size={17} weight={2.6} />
        </button>
      </div>
    </>
  );
}

function Results({ today, transactions, text }: { today: string; transactions: Transaction[]; text: string }) {
  const results = transactions.filter((t) => [t.merchant, t.category].some((field) => field.toLowerCase().includes(text)));
  return (
    <section className="flex flex-col gap-2">
      <h2 className="ml-2 text-title2">{results.length ? `${results.length} Results` : "No Results"}</h2>
      <List>
        {results.slice(0, MAX_RESULTS).map((t) => (
          <Row key={t.id} href={`/transactions/${t.id}`} tile={<Tile {...categoryLook(t.category)} />}>
            <RowText title={t.merchant} lines={[relativeDate(t.date, today)]} />
            {formatAmount(t.amount, t.currency)}
          </Row>
        ))}
      </List>
    </section>
  );
}

/** One transaction for each of the most common categories or merchants. */
function mostUsed(transactions: Transaction[], by: "category" | "merchant") {
  const groups = Map.groupBy(transactions, (t) => t[by]);
  return [...groups.values()].sort((a, b) => b.length - a.length).slice(0, SHELF_SIZE).map(([first]) => first);
}

function Browse({ transactions }: { transactions: Transaction[] }) {
  const categories = mostUsed(transactions, "category");
  const merchants = mostUsed(transactions, "merchant");
  return (
    <>
      <section>
        <h2 className="mb-1.5 ml-2 text-title2">Suggestions</h2>
        {SUGGESTIONS.map(({ label, href }) => (
          <ScreenLink key={label} href={href} className="flex min-h-12 items-center gap-3 border-b border-separator px-2">
            <Icon name="search" size={19} weight={2.2} />
            {label}
          </ScreenLink>
        ))}
      </section>
      <TileShelf title="Categories" items={categories.map(({ category }) => ({ ...categoryLook(category), href: transactionsHref({ category }) }))} />
      <TileShelf title="Merchants" items={merchants.map(({ merchant, category }) => ({ ...categoryLook(category), name: merchant, href: transactionsHref({ merchant }) }))} />
    </>
  );
}

function TileShelf({ title, items }: { title: string; items: { name: string; icon: IconName; color: string; href: string }[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="ml-2 text-title2">{title}</h2>
      <div className="-mx-4 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none]">
        {items.map((item) => (
          <ScreenLink key={item.name} href={item.href} className="flex w-22 shrink-0 flex-col items-center gap-2 text-center text-footnote">
            <Tile icon={item.icon} color={item.color} size="shelf" />
            {item.name}
          </ScreenLink>
        ))}
      </div>
    </section>
  );
}
