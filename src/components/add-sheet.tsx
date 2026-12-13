"use client";

import { useLayoutEffect, useRef, useState, useTransition, type ComponentProps, type ReactNode } from "react";
import { addExpense } from "@/lib/actions";
import { categoryLook, isDollars, methodLook } from "@/lib/catalog";
import { argentina } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { ExpenseOptions } from "@/lib/types";
import { Icon, Tile } from "./icon";
import { focusInPlace, Sheet } from "./sheet";
import { SaveError } from "./wallet";

const STEPS = ["Amount", "Merchant", "Category", "Payment Method", "Review"] as const;
type Step = (typeof STEPS)[number];

const FIELD = "min-w-0 flex-1 bg-transparent text-right text-bar select-text";
const BUTTON = "min-h-13 shrink-0 rounded-card bg-action font-semibold text-white disabled:bg-fill disabled:text-disabled";
/** A list that scrolls inside the sheet. */
const SCROLLER = "max-h-[min(52dvh,440px)] touch-pan-y overflow-y-auto overscroll-contain rounded-card";

/** Keeps what can be an amount: whole pesos, or dollars with up to two decimals. */
function cleanAmount(text: string, dollars: boolean) {
  if (!dollars) return text.replace(/\D/g, "").replace(/^0+/, "").slice(0, 10);
  return text.replace(/[^\d.,]/g, "").replace(",", ".").match(/^\d{0,8}(\.\d{0,2})?/)?.[0] ?? "";
}

/** New Transaction, one question at a time: amount, merchant, category, payment method, then a review. */
export function AddSheet({ person: signedIn, options, onClose }: { person: string; options: ExpenseOptions; onClose: () => void }) {
  const [today] = useState(() => argentina(new Date()).date);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [category, setCategory] = useState(options.categories.includes("Supermercado") ? "Supermercado" : options.categories[0]);
  const [method, setMethod] = useState(options.methods.includes("Crédito VISA") ? "Crédito VISA" : options.methods[0]);
  const [person, setPerson] = useState(options.people.includes(signedIn) ? signedIn : options.people[0]);
  const [date, setDate] = useState(today);
  const [failed, setFailed] = useState(false);
  const [saving, startSaving] = useTransition();

  const dollars = isDollars(method);
  const amountText = !amount ? "" : dollars ? `US$ ${amount}` : formatAmount(Number(amount));

  function goTo(next: Step) {
    const index = STEPS.indexOf(next);
    setDirection(index > step ? "forward" : "back");
    // Steps without a text field put the keyboard away.
    if (next !== "Amount" && next !== "Merchant") (document.activeElement as HTMLElement | null)?.blur();
    setStep(index);
  }
  const goNext = () => goTo(STEPS[step + 1]);

  function changeMethod(next: string) {
    setMethod(next);
    if (amount && !isDollars(next)) setAmount(String(Math.round(Number(amount))));
  }

  const current = STEPS[step];

  return (
    <Sheet label="New Transaction" onClose={onClose}>
      {(close) => (
        <>
          <header className="-mb-1 grid grid-cols-[48px_1fr_48px] items-center">
            {step > 0 ? (
              <button type="button" aria-label="Back" onClick={() => goTo(STEPS[step - 1])} className="flex size-11 items-center justify-center rounded-full bg-fill">
                <Icon name="back" size={20} weight={2.5} />
              </button>
            ) : <span />}
            <span className="text-center text-subhead text-secondary">New Transaction</span>
          </header>
          <ol aria-label={`Step ${step + 1} of ${STEPS.length}: ${current}`} className="flex gap-1.5 px-1">
            {STEPS.map((name, i) => <li key={name} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? "bg-tint" : "bg-fill"}`} />)}
          </ol>

          <div key={current} data-direction={direction} className="sheet-step flex flex-col gap-[18px]">
            {current === "Amount" && (
              <StepForm title="How much was it?" ready={Number(amount) > 0} onNext={goNext}>
                <StepField
                  data-autofocus
                  aria-label="Amount"
                  inputMode="decimal"
                  enterKeyHint="next"
                  placeholder={dollars ? "US$ 0" : "$ 0"}
                  value={amountText}
                  onChange={(event) => setAmount(cleanAmount(event.target.value, dollars))}
                  className="w-full bg-transparent py-3 text-center text-display outline-none select-text"
                />
              </StepForm>
            )}

            {current === "Merchant" && (
              <StepForm title="Where did you spend it?" ready={merchant.trim() !== ""} onNext={goNext}>
                <StepField
                  aria-label="Merchant"
                  enterKeyHint="next"
                  autoCapitalize="words"
                  placeholder="Merchant"
                  value={merchant}
                  onChange={(event) => setMerchant(event.target.value)}
                  className="min-h-13 w-full rounded-card bg-card px-4 text-bar outline-none select-text"
                />
              </StepForm>
            )}

            {current === "Category" && (
              <>
                <StepTitle>What was it for?</StepTitle>
                <div role="radiogroup" aria-label="Category" className={`${SCROLLER} grid grid-cols-4 content-start gap-x-2 gap-y-4 bg-card px-2 py-4`}>
                  {options.categories.map((name) => (
                    <button
                      key={name}
                      type="button"
                      role="radio"
                      aria-checked={category === name}
                      onClick={() => { setCategory(name); goNext(); }}
                      className="flex min-w-0 flex-col items-center gap-1.5"
                    >
                      <span className={`rounded-[14px] p-0.5 ring-2 ${category === name ? "ring-tint" : "ring-transparent"}`}>
                        <Tile {...categoryLook(name)} />
                      </span>
                      <span className="w-full truncate text-center text-caption">{name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {current === "Payment Method" && (
              <>
                <StepTitle>How did you pay?</StepTitle>
                <ul role="radiogroup" aria-label="Payment Method" className={`${SCROLLER} bg-card pl-4`}>
                  {options.methods.map((name) => {
                    const look = methodLook(name);
                    return (
                      <li key={name} className="border-b border-separator last:border-0">
                        <button type="button" role="radio" aria-checked={method === name} onClick={() => { changeMethod(name); goNext(); }} className="flex min-h-13 w-full items-center gap-3 pr-4 text-left">
                          <span className="min-w-14 rounded-md px-1.5 py-px text-center text-badge font-semibold text-white" style={{ background: look.color }}>{look.short}</span>
                          <span className="flex-1">{name}</span>
                          {isDollars(name) && <span className="text-subhead text-secondary">USD</span>}
                          <Icon name="check" size={18} weight={3} className={method === name ? "text-tint" : "invisible"} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            {current === "Review" && (
              <>
                <button type="button" aria-label={`Amount: ${amountText}. Change`} onClick={() => goTo("Amount")} className="self-center text-large-title">
                  {amountText}
                </button>
                <div className="rounded-card bg-card pl-4">
                  <ReviewRow label="Merchant" value={merchant.trim()} onEdit={() => goTo("Merchant")} />
                  <ReviewRow label="Category" value={category} onEdit={() => goTo("Category")} />
                  <ReviewRow label="Payment Method" value={method} onEdit={() => goTo("Payment Method")} />
                  <FormRow label="For">
                    <select value={person} onChange={(event) => setPerson(event.target.value)} className={`${FIELD} appearance-none text-secondary [text-align-last:right]`}>
                      {options.people.map((option) => <option key={option}>{option}</option>)}
                    </select>
                    <Icon name="upDown" size={16} className="-ml-2 text-chevron" />
                  </FormRow>
                  <FormRow label="Date">
                    <input type="date" value={date} max={today} onChange={(event) => { if (event.target.value) setDate(event.target.value); }} className={`${FIELD} ml-auto max-w-fit text-secondary`} />
                  </FormRow>
                </div>
                {failed && <SaveError />}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => startSaving(async () => {
                    const saved = await addExpense({ merchant: merchant.trim(), category, method, person, date, amount: Number(amount) }).catch(() => false);
                    setFailed(!saved);
                    if (saved) close();
                  })}
                  className={BUTTON}
                >
                  {saving ? "Saving…" : "Add Transaction"}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </Sheet>
  );
}

function StepTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-title2">{children}</h2>;
}

/** A step with one text field. Return on the keyboard goes on, like the Next button. */
function StepForm({ title, ready, onNext, children }: { title: string; ready: boolean; onNext: () => void; children: ReactNode }) {
  return (
    <form
      noValidate
      onSubmit={(event) => { event.preventDefault(); if (ready) onNext(); }}
      className="flex flex-col gap-[18px]"
    >
      <StepTitle>{title}</StepTitle>
      {children}
      <button type="submit" disabled={!ready} className={BUTTON}>Next</button>
    </form>
  );
}

/**
 * Focuses its field when the step appears, keeping the keyboard up between steps.
 * The first step's field is focused by the sheet instead, once it is open.
 */
function StepField(props: ComponentProps<"input">) {
  const ref = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    const field = ref.current;
    if (field?.closest("dialog[open]")) focusInPlace(field);
  }, []);
  return <input ref={ref} {...props} />;
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <button type="button" onClick={onEdit} className="flex min-h-13 w-full items-center gap-3 border-b border-separator pr-4 text-left">
      <span className="shrink-0">{label}</span>
      <span className="min-w-0 flex-1 truncate text-right text-secondary">{value}</span>
      <Icon name="chevron" size={16} weight={2.5} className="text-chevron" />
    </button>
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
