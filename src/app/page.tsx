import { getBillHistory, getBills, getTransactions } from "@/lib/data";
import { HomeScreen } from "./home-screen";

export default async function HomePage() {
  const [transactions, bills, billHistory] = await Promise.all([getTransactions(), getBills(), getBillHistory()]);
  return <HomeScreen transactions={transactions} bills={bills} billHistory={billHistory} />;
}
