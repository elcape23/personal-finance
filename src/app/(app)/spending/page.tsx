import { getMonthTotals, getTransactions } from "@/lib/data";
import { addMonths } from "@/lib/dates";
import { getViewer } from "@/lib/session";
import { SpendingScreen } from "./spending-screen";

export default async function SpendingPage() {
  const [{ today }, transactions, history] = await Promise.all([getViewer(), getTransactions(), getMonthTotals()]);
  return <SpendingScreen today={today} transactions={transactions.filter((t) => t.date >= addMonths(today, -1))} history={history} />;
}
