import { PaymentMethods } from "@/components/payment-methods";

export default function AccountPage() {
  return (
    <div className="flex flex-col gap-5 pt-[calc(env(safe-area-inset-top)+20px)]">
      <h1 className="px-1 text-large-title">Account</h1>
      <PaymentMethods />
    </div>
  );
}
