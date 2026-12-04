import { PaymentMethods } from "@/components/payment-methods";
import { ScreenHeader } from "@/components/ui";

export default function PaymentMethodsPage() {
  return (
    <>
      <ScreenHeader title="Payment Methods" />
      <h1 className="sr-only">Payment Methods</h1>
      <PaymentMethods />
    </>
  );
}
