"use client";

import { ACCOUNTS } from "@/lib/catalog";
import { Icon, Tile } from "./icon";
import { List, Row, RowText } from "./ui";
import { useWallet } from "./wallet";

/** Picks the default account for paying bills. */
export function PaymentMethods() {
  const { defaultAccount, setDefaultAccount } = useWallet();
  return (
    <section>
      <h2 className="mb-1.5 px-4 text-footnote text-secondary uppercase">Default for paying bills</h2>
      <List>
        {ACCOUNTS.map((account) => (
          <Row key={account.id} onClick={() => setDefaultAccount(account.id)} pressed={account.id === defaultAccount} tile={<Tile icon={account.icon} color={account.color} />}>
            <RowText title={account.name} lines={[account.detail]} />
            {account.id === defaultAccount && <Icon name="check" size={20} weight={3} className="text-tint" />}
          </Row>
        ))}
      </List>
    </section>
  );
}
