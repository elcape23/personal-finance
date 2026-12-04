"use client";

import { createContext, use, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { ACCOUNTS } from "@/lib/catalog";
import { monthDay } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { Bill } from "@/lib/types";

type Wallet = {
  /** Ids of paid bills. */
  paid: string[];
  defaultAccount: string;
  setDefaultAccount: (id: string) => void;
  openPaySheet: (bill: Bill) => void;
};

const WalletContext = createContext<Wallet | null>(null);

export function useWallet() {
  const wallet = use(WalletContext);
  if (!wallet) throw new Error("useWallet must be used inside WalletProvider");
  return wallet;
}

/** State shared between screens. Kept in memory, so a reload resets it. */
export function WalletProvider({ children }: { children: ReactNode }) {
  const [paid, setPaid] = useState<string[]>([]);
  const [defaultAccount, setDefaultAccount] = useState("galicia");
  const [paying, setPaying] = useState<Bill | null>(null);

  return (
    <WalletContext value={{ paid, defaultAccount, setDefaultAccount, openPaySheet: setPaying }}>
      {children}
      {paying && (
        <PaySheet
          bill={paying}
          defaultAccount={defaultAccount}
          onClose={() => setPaying(null)}
          onPay={() => setPaid([...paid, paying.id])}
        />
      )}
    </WalletContext>
  );
}

const BILL_ACCOUNTS = ACCOUNTS.filter((a) => a.paysBills);

function PaySheet({ bill, defaultAccount, onClose, onPay }: { bill: Bill; defaultAccount: string; onClose: () => void; onPay: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [account, setAccount] = useState(bill.payWith === "Cash" ? "cash" : defaultAccount);
  const [closing, setClosing] = useState(false);
  const { offset, dragged, handlers } = useDragDown(() => setClosing(true));

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    if (!closing) return;
    const timeout = setTimeout(onClose, 300); // Matches the .sheet transition.
    return () => clearTimeout(timeout);
  }, [closing, onClose]);

  return (
    <dialog
      ref={dialog}
      aria-label={`Pay ${bill.name}`}
      data-closing={closing || undefined}
      onCancel={(event) => { event.preventDefault(); setClosing(true); }}
      onClick={(event) => { if (event.target === event.currentTarget && !dragged()) setClosing(true); }}
      {...handlers}
      style={offset !== null && !closing ? { transform: `translateY(${offset}px)`, transition: "none" } : undefined}
      className="sheet mx-auto mt-auto mb-0 w-full max-w-column touch-none rounded-t-[34px] bg-sheet text-label select-none [--color-card:var(--color-sheet-card)] [--color-separator:var(--color-sheet-separator)] [@media(max-height:500px)]:touch-auto"
    >
      <div className="flex flex-col gap-[18px] px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <span className="h-[5px] w-9 self-center rounded-full bg-faint" />
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-subhead text-secondary">Pay {bill.name}</span>
          <span className="text-large-title">{formatAmount(bill.amount)}</span>
          <span className="text-subhead text-secondary">Due {monthDay(bill.due)}</span>
        </div>
        <fieldset className="rounded-card bg-card pl-4">
          <legend className="sr-only">Pay from</legend>
          {BILL_ACCOUNTS.map((a) => (
            <label key={a.id} className="flex min-h-13 items-center justify-between border-b border-separator pr-4 last:border-0">
              {a.name}
              <input type="radio" name="account" checked={account === a.id} onChange={() => setAccount(a.id)} className="size-[22px] appearance-none rounded-full border-2 border-faint checked:border-7 checked:border-tint" />
            </label>
          ))}
        </fieldset>
        <button type="button" disabled={closing} onClick={() => { onPay(); setClosing(true); }} className="min-h-13 rounded-card bg-action font-semibold text-white">Mark as Paid</button>
      </div>
    </dialog>
  );
}

/** Follows a downward drag. A long or fast one calls `onRelease`; otherwise the element returns to its place. */
function useDragDown(onRelease: () => void) {
  const drag = useRef({ down: false, moved: false, startY: 0, startTime: 0, distance: 0 });
  const [offset, setOffset] = useState<number | null>(null);

  function end(event: PointerEvent<HTMLElement>) {
    const { down, moved, distance, startTime } = drag.current;
    drag.current.down = false;
    if (!down || !moved) return;
    setOffset(null);
    const speed = distance / Math.max(1, event.timeStamp - startTime);
    if (event.type !== "pointercancel" && (distance > 120 || speed > 0.6)) onRelease();
  }

  return {
    offset,
    /** Whether the last press was a drag, so the click that follows it can be ignored. */
    dragged: () => drag.current.moved,
    handlers: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        drag.current = { down: event.target !== event.currentTarget, moved: false, startY: event.clientY, startTime: event.timeStamp, distance: 0 };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const current = drag.current;
        if (!current.down) return;
        current.distance = Math.max(0, event.clientY - current.startY);
        if (!current.moved && current.distance > 6) {
          current.moved = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        if (current.moved) setOffset(current.distance);
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}
