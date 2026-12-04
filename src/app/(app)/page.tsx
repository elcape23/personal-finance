import { getBillHistory, getBills, getTransactions } from "@/lib/data";
import { startOfMonth } from "@/lib/dates";
import { getViewer } from "@/lib/session";
import { startOfWeek } from "@/lib/spending";
import { HomeScreen } from "./home-screen";

export default async function HomePage() {
  const [{ today }, transactions, bills, billHistory] = await Promise.all([getViewer(), getTransactions(), getBills(), getBillHistory()]);
  const since = [startOfWeek(today), startOfMonth(today)].sort()[0];
  return <HomeScreen today={today} transactions={transactions.filter((t) => t.date >= since)} latest={transactions.slice(0, 10)} bills={bills} billHistory={billHistory} />;
}
