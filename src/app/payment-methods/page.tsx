"use client";

import { Icon, Tile } from "@/components/icon";
import { List, Row, RowText, ScreenHeader } from "@/components/ui";
import { useWallet } from "@/components/wallet";
import { ACCOUNTS } from "@/lib/catalog";

export default function PaymentMethodsPage() {
  const { defaultAccount, setDefaultAccount } = useWallet();
  return (
    <>
      <ScreenHeader title="Payment Methods" />
      <h1 className="mb-1.5 px-4 text-footnote text-secondary uppercase">Default for paying bills</h1>
      <List>
        {ACCOUNTS.map((account) => (
          <Row key={account.id} onClick={() => setDefaultAccount(account.id)} pressed={account.id === defaultAccount} tile={<Tile icon={account.icon} color={account.color} />}>
            <RowText title={account.name} lines={[account.detail]} />
            {account.id === defaultAccount && <Icon name="check" size={20} weight={3} className="text-tint" />}
          </Row>
        ))}
      </List>
    </>
  );
}
