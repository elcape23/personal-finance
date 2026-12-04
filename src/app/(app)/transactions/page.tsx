import { Suspense } from "react";
import { Tile } from "@/components/icon";
import { ScreenHeader, TransactionList } from "@/components/ui";
import { getTransactions } from "@/lib/data";
import { describeFilter, filterTransactions, type TransactionFilter } from "@/lib/filters";
import { formatAmount, plural, sum } from "@/lib/format";
import { getViewer } from "@/lib/session";

export default function TransactionsPage({ searchParams }: PageProps<"/transactions">) {
  return (
    <Suspense fallback={<ScreenHeader />}>
      <FilteredTransactions searchParams={searchParams} />
    </Suspense>
  );
}

async function FilteredTransactions({ searchParams }: Pick<PageProps<"/transactions">, "searchParams">) {
  const filter = (await searchParams) as TransactionFilter;
  const { today } = await getViewer();
  const transactions = filterTransactions(await getTransactions(), filter);
  const { name, icon, color } = describeFilter(filter, transactions);

  const ars = sum(transactions.filter((t) => t.currency === "ARS"), (t) => t.amount);
  const usd = sum(transactions.filter((t) => t.currency === "USD"), (t) => t.amount);
  const totals = [(ars > 0 || !usd) && formatAmount(ars), usd > 0 && formatAmount(usd, "USD")].filter(Boolean).join(" + ");

  return (
    <>
      <ScreenHeader scrolledTitle={name} />
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3.5 px-1">
          <Tile icon={icon} color={color} size="title" />
          <div>
            <h1 className="text-title1">{name}</h1>
            <p className="text-subhead text-secondary">{plural(transactions.length, "Transaction")} · {totals}</p>
          </div>
        </div>
        <TransactionList transactions={transactions} today={today} />
      </div>
    </>
  );
}
