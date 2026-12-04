"use client";

import { createContext, use, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import { payBill } from "@/lib/actions";
import { ACCOUNTS } from "@/lib/catalog";
import { monthDay } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { Sheet } from "./sheet";

type Wallet = {
  defaultAccount: string;
  setDefaultAccount: (id: string) => void;
  openPaySheet: (bill: Transaction) => void;
};

const WalletContext = createContext<Wallet | null>(null);

export function useWallet() {
  const wallet = use(WalletContext);
  if (!wallet) throw new Error("useWallet must be used inside WalletProvider");
  return wallet;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [defaultAccount, setDefaultAccount] = useDefaultAccount();
  const [paying, setPaying] = useState<Transaction | null>(null);

  return (
    <WalletContext value={{ defaultAccount, setDefaultAccount, openPaySheet: setPaying }}>
      {children}
      {paying && <PaySheet bill={paying} defaultAccount={defaultAccount} onClose={() => setPaying(null)} />}
    </WalletContext>
  );
}

const ACCOUNT_KEY = "default-account";

/** Remembered on this device. */
function useDefaultAccount() {
  const account = useSyncExternalStore(
    (onChange) => {
      window.addEventListener("storage", onChange);
      return () => window.removeEventListener("storage", onChange);
    },
    () => localStorage.getItem(ACCOUNT_KEY) ?? ACCOUNTS[0].id,
    () => ACCOUNTS[0].id,
  );
  const save = (id: string) => {
    localStorage.setItem(ACCOUNT_KEY, id);
    // The browser only announces changes made in other tabs.
    window.dispatchEvent(new Event("storage"));
  };
  return [account, save] as const;
}

const BILL_ACCOUNTS = ACCOUNTS.filter((a) => a.paysBills);

function PaySheet({ bill, defaultAccount, onClose }: { bill: Transaction; defaultAccount: string; onClose: () => void }) {
  const [accountId, setAccountId] = useState(bill.method === "Efectivo" ? "cash" : defaultAccount);
  const [failed, setFailed] = useState(false);
  const [saving, startSaving] = useTransition();
  const account = ACCOUNTS.find((a) => a.id === accountId) ?? ACCOUNTS[0];

  return (
    <Sheet label={`Pay ${bill.merchant}`} onClose={onClose}>
      {(close) => (
        <>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-subhead text-secondary">Pay {bill.merchant}</span>
            <span className="text-large-title">{formatAmount(bill.amount, bill.currency)}</span>
            <span className="text-subhead text-secondary">Due {monthDay(bill.date)}</span>
          </div>
          <fieldset className="rounded-card bg-card pl-4">
            <legend className="sr-only">Pay from</legend>
            {BILL_ACCOUNTS.map((a) => (
              <label key={a.id} className="flex min-h-13 items-center justify-between border-b border-separator pr-4 last:border-0">
                {a.name}
                <input type="radio" name="account" checked={accountId === a.id} onChange={() => setAccountId(a.id)} className="size-[22px] appearance-none rounded-full border-2 border-faint checked:border-7 checked:border-tint" />
              </label>
            ))}
          </fieldset>
          {failed && <SaveError />}
          <button
            type="button"
            disabled={saving}
            onClick={() => startSaving(async () => {
              const saved = await payBill(bill.id, account.method).catch(() => false);
              setFailed(!saved);
              if (saved) close();
            })}
            className="min-h-13 rounded-card bg-action font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Mark as Paid"}
          </button>
        </>
      )}
    </Sheet>
  );
}

export function SaveError() {
  return <p role="alert" className="text-center text-subhead text-red">Couldn’t save to Notion. Try again.</p>;
}
