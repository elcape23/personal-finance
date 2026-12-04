import { PaymentMethods } from "@/components/payment-methods";
import { signOut } from "@/lib/actions";

export default function AccountPage() {
  return (
    <div className="flex flex-col gap-5 pt-[calc(env(safe-area-inset-top)+20px)]">
      <h1 className="px-1 text-large-title">Account</h1>
      <PaymentMethods />
      <form action={signOut}>
        <button className="min-h-13 w-full rounded-card bg-card px-4 text-left text-red">Sign Out</button>
      </form>
    </div>
  );
}
