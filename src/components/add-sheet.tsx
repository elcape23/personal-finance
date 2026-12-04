"use client";

import { useState, useTransition, type ReactNode } from "react";
import { addExpense } from "@/lib/actions";
import { isDollars } from "@/lib/catalog";
import { argentina } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { ExpenseOptions } from "@/lib/types";
import { Icon } from "./icon";
import { Sheet } from "./sheet";
import { SaveError } from "./wallet";

const FIELD = "min-w-0 flex-1 bg-transparent text-right text-bar select-text";

/** Keeps what can be an amount: whole pesos, or dollars with up to two decimals. */
function cleanAmount(text: string, dollars: boolean) {
  if (!dollars) return text.replace(/\D/g, "").replace(/^0+/, "").slice(0, 10);
  return text.replace(/[^\d.,]/g, "").replace(",", ".").match(/^\d{0,8}(\.\d{0,2})?/)?.[0] ?? "";
}

export function AddSheet({ person: signedIn, options, onClose }: { person: string; options: ExpenseOptions; onClose: () => void }) {
  const [today] = useState(() => argentina(new Date()).date);
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [category, setCategory] = useState(options.categories.includes("Supermercado") ? "Supermercado" : options.categories[0]);
  const [method, setMethod] = useState(options.methods.includes("Crédito VISA") ? "Crédito VISA" : options.methods[0]);
  const [person, setPerson] = useState(options.people.includes(signedIn) ? signedIn : options.people[0]);
  const [date, setDate] = useState(today);
  const [failed, setFailed] = useState(false);
  const [saving, startSaving] = useTransition();

  const dollars = isDollars(method);
  const ready = Number(amount) > 0 && merchant.trim() !== "";

  function changeMethod(next: string) {
    setMethod(next);
    if (amount && !isDollars(next)) setAmount(String(Math.round(Number(amount))));
  }

  return (
    <Sheet label="New Transaction" onClose={onClose}>
      {(close) => (
        <>
          <span className="self-center text-subhead text-secondary">New Transaction</span>
          <input
            aria-label="Amount"
            inputMode="decimal"
            placeholder={dollars ? "US$ 0" : "$ 0"}
            value={!amount ? "" : dollars ? `US$ ${amount}` : formatAmount(Number(amount))}
            onChange={(event) => setAmount(cleanAmount(event.target.value, dollars))}
            className="-mt-4 w-full bg-transparent text-center text-large-title outline-none select-text"
          />
          <div className="min-h-26 touch-none overflow-y-auto overscroll-contain rounded-card bg-card pl-4 in-data-keyboard:touch-pan-y">
            <FormRow label="Merchant">
              <input value={merchant} onChange={(event) => setMerchant(event.target.value)} placeholder="Required" className={`${FIELD} outline-none`} />
            </FormRow>
            <SelectRow label="Category" options={options.categories} value={category} onChange={setCategory} />
            <SelectRow label="Payment Method" options={options.methods} value={method} onChange={changeMethod} />
            <SelectRow label="For" options={options.people} value={person} onChange={setPerson} />
            <FormRow label="Date">
              <input type="date" value={date} max={today} onChange={(event) => { if (event.target.value) setDate(event.target.value); }} className={`${FIELD} ml-auto max-w-fit text-secondary`} />
            </FormRow>
          </div>
          {failed && <SaveError />}
          <button
            type="button"
            disabled={!ready || saving}
            onClick={() => startSaving(async () => {
              const saved = await addExpense({ merchant, category, method, person, date, amount: Number(amount) }).catch(() => false);
              setFailed(!saved);
              if (saved) close();
            })}
            className="min-h-13 rounded-card bg-action font-semibold text-white disabled:bg-fill disabled:text-disabled"
          >
            {saving ? "Saving…" : "Add Transaction"}
          </button>
        </>
      )}
    </Sheet>
  );
}

function FormRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-h-13 items-center gap-3 border-b border-separator pr-4 last:border-0">
      <span className="shrink-0">{label}</span>
      {children}
    </label>
  );
}

function SelectRow({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <FormRow label={label}>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={`${FIELD} appearance-none text-secondary [text-align-last:right]`}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
      <Icon name="upDown" size={16} className="-ml-2 text-chevron" />
    </FormRow>
  );
}
