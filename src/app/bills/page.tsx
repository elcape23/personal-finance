import { getBills } from "@/lib/data";
import { BillsScreen } from "./bills-screen";

export default async function BillsPage() {
  return <BillsScreen bills={await getBills()} />;
}
