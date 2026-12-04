import { getTransactions } from "@/lib/data";
import { getViewer } from "@/lib/session";
import { SearchScreen } from "./search-screen";

export default async function SearchPage() {
  const [{ today }, transactions] = await Promise.all([getViewer(), getTransactions()]);
  return <SearchScreen today={today} transactions={transactions} />;
}
