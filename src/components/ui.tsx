"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { categoryLook, methodLook } from "@/lib/catalog";
import { relativeDate } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { Icon, Tile, type IconName } from "./icon";
import { ScreenLink, slide } from "./screen-transition";

export function Segmented<T extends string>({ options, value, onChange }: { options: Record<T, string>; value: T; onChange: (value: T) => void }) {
  return (
    <div className="flex rounded-[20px] bg-fill p-0.5">
      {(Object.keys(options) as T[]).map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`h-9 flex-1 rounded-[18px] text-control ${value === key ? "bg-selected font-semibold shadow-[0_3px_8px_rgb(0_0_0/0.12)]" : "font-medium"}`}
        >
          {options[key]}
        </button>
      ))}
    </div>
  );
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** True once the page's large title has scrolled under the header. */
export const useTitleHidden = () => useSyncExternalStore(subscribeToScroll, () => window.scrollY > 56, () => false);

export const HEADER = "sticky top-0 z-10 -mx-4 flex items-center justify-between bg-linear-to-b from-ground from-86% to-transparent px-4 pt-[calc(env(safe-area-inset-top)+16px)] pb-2.5";

/** `title` shows in the bar, replaced by `scrolledTitle` once the large title is out of view. */
export function ScreenHeader({ title, scrolledTitle, hasBack = true, onBack, children }: { title?: string; scrolledTitle?: string; hasBack?: boolean; onBack?: () => void; children?: ReactNode }) {
  const goBack = useGoBack();
  const titleHidden = useTitleHidden();
  return (
    <>
      {/* Next.js opens a new screen at the top only if its first element has scrolled away, which a sticky one never does. */}
      <div />
      <header className={`${HEADER} mb-2.5`}>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {hasBack && (
            <button type="button" aria-label="Back" onClick={() => { onBack?.(); goBack(); }} className="flex size-12 shrink-0 items-center justify-center rounded-full glass">
              <Icon name="back" weight={2.5} />
            </button>
          )}
          <span className="truncate text-bar font-semibold">{(titleHidden && scrolledTitle) || title}</span>
        </div>
        {children}
      </header>
    </>
  );
}

export function useGoBack() {
  const router = useRouter();
  // Opened from a direct link, there is nothing to go back to.
  return () => slide("pop", () => (window.history.length > 1 ? router.back() : router.push("/")));
}

type MenuItem = { label: string; checked: boolean; icon?: IconName; /** Thick line below. */ endsSection?: boolean; onSelect: () => void };

/** The ••• button in a screen's header. */
export function MoreMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative shrink-0" onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
      <button type="button" aria-label="More options" aria-expanded={open} onClick={() => setOpen(!open)} className="flex size-12 items-center justify-center rounded-full glass">
        <Icon name="more" size={21} weight={4} />
      </button>
      {open && (
        <>
          <button type="button" aria-label="Close menu" tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0" />
          <div className="absolute top-14 right-0 w-55 overflow-hidden rounded-[14px] glass-menu">
            {items.map(({ label, checked, icon, endsSection, onSelect }) => (
              <button key={label} type="button" aria-pressed={checked} onClick={() => { onSelect(); setOpen(false); }} className={`flex min-h-12 w-full items-center gap-2.5 px-4 last:border-0 ${endsSection ? "border-b-6 border-fill" : "border-b border-separator"}`}>
                <Icon name="check" size={16} weight={3} className={checked ? "" : "invisible"} />
                {label}
                {icon && <Icon name={icon} size={20} className="ml-auto" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** White rounded card of rows; each row should be a `Row`. */
export function List({ children }: { children: ReactNode }) {
  return <ul className="overflow-hidden rounded-card bg-card">{children}</ul>;
}

/** Icon and content with an inset separator, left off the last row. */
export function Row({ tile, children, ...action }: { tile: ReactNode; children: ReactNode } & ({ href: string } | { onClick: () => void; disabled?: boolean; pressed?: boolean })) {
  const className = "flex w-full items-center gap-3 pl-4 text-left";
  const content = (
    <>
      {tile}
      <span className="flex min-w-0 flex-1 items-center gap-2 self-stretch border-b border-separator py-[11px] pr-4 group-last:border-0">{children}</span>
    </>
  );
  return (
    <li className="group">
      {"href" in action
        ? <ScreenLink href={action.href} className={className}>{content}</ScreenLink>
        : <button type="button" onClick={action.onClick} disabled={action.disabled} aria-pressed={action.pressed} className={className}>{content}</button>}
    </li>
  );
}

export function RowText({ title, lines }: { title: string; lines: ReactNode[] }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="font-semibold">{title}</span>
      {lines.map((line, i) => <span key={i} className="text-subhead text-secondary">{line}</span>)}
    </span>
  );
}

export function TransactionList({ transactions, today, showMethod = false }: { transactions: Transaction[]; today: string; showMethod?: boolean }) {
  if (!transactions.length) return <p className="rounded-card bg-card px-4 py-5 text-center text-secondary">No Transactions</p>;
  return (
    <List>
      {transactions.map((t) => (
        <Row key={t.id} href={`/transactions/${t.id}`} tile={<span className="mt-[11px] self-start"><Tile {...categoryLook(t.category)} /></span>}>
          <RowText title={t.merchant} lines={[relativeDate(t.date, today)]} />
          <span className="flex flex-col items-end gap-1 self-start">
            {formatAmount(t.amount, t.currency)}
            {showMethod && <span className="rounded-md bg-fill px-1.5 py-px text-badge font-semibold text-secondary">{methodLook(t.method).short}</span>}
          </span>
        </Row>
      ))}
    </List>
  );
}
