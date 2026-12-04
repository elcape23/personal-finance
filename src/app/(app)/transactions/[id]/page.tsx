import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon, Tile } from "@/components/icon";
import { ScreenLink } from "@/components/screen-transition";
import { ScreenHeader } from "@/components/ui";
import { categoryLook } from "@/lib/catalog";
import { getTransactions } from "@/lib/data";
import { relativeDate } from "@/lib/dates";
import { transactionsHref } from "@/lib/filters";
import { formatAmount } from "@/lib/format";
import { getViewer } from "@/lib/session";

export default function TransactionPage({ params }: PageProps<"/transactions/[id]">) {
  return (
    <Suspense fallback={<ScreenHeader title="Transaction" />}>
      <TransactionDetail params={params} />
    </Suspense>
  );
}

async function TransactionDetail({ params }: Pick<PageProps<"/transactions/[id]">, "params">) {
  const { id } = await params;
  const [{ today }, transactions] = await Promise.all([getViewer(), getTransactions()]);
  const transaction = transactions.find((t) => t.id === id);
  if (!transaction) notFound();
  const category = categoryLook(transaction.category);
  const row = "flex min-h-13 items-center justify-between gap-2 border-b border-separator pr-4 last:border-0";

  return (
    <>
      <ScreenHeader title="Transaction" scrolledTitle={transaction.merchant} />
      <div className="flex flex-col gap-5">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <Tile icon={category.icon} color={category.color} size="large" />
          <h1 className="mt-2 text-title3">{transaction.merchant}</h1>
          <p className="text-display">{formatAmount(transaction.amount, transaction.currency)}</p>
          <p className="text-subhead text-secondary">{relativeDate(transaction.date, today)}</p>
        </div>
        <div className="rounded-card bg-card pl-4">
          <div className={row}>Status<span className="text-secondary">Completed</span></div>
          <ScreenLink href={transactionsHref({ category: transaction.category })} className={row}>
            <span className="flex-1">Category</span>
            <span className="text-secondary">{category.name}</span>
            <Icon name="chevron" size={16} weight={2.4} className="-mr-1 text-chevron" />
          </ScreenLink>
          <div className={row}>Payment Method<span className="text-secondary">{transaction.method}</span></div>
          <div className={row}>For<span className="text-secondary">{transaction.person}</span></div>
        </div>
        {/* TODO: no action yet, as in the prototype. */}
        <button type="button" className="min-h-13 rounded-card bg-card px-4 text-left text-red">Report an Issue</button>
      </div>
    </>
  );
}
