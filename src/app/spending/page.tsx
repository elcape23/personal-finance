import { getSpendingHistory, getTransactions } from "@/lib/data";
import { SpendingScreen } from "./spending-screen";

export default async function SpendingPage() {
  const [transactions, history] = await Promise.all([getTransactions(), getSpendingHistory()]);
  return <SpendingScreen transactions={transactions} history={history} />;
}
