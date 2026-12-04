import { getBills } from "@/lib/data";
import { getViewer } from "@/lib/session";
import { BillsScreen } from "./bills-screen";

export default async function BillsPage() {
  const [{ today }, bills] = await Promise.all([getViewer(), getBills()]);
  return <BillsScreen today={today} bills={bills} />;
}
