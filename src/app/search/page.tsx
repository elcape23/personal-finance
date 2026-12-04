import { getTransactions } from "@/lib/data";
import { SearchScreen } from "./search-screen";

export default async function SearchPage() {
  return <SearchScreen transactions={await getTransactions()} />;
}
