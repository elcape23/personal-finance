"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, use, useState, type ReactNode } from "react";
import type { ExpenseOptions } from "@/lib/types";
import { AddSheet } from "./add-sheet";
import { Icon, type IconName } from "./icon";

const TABS: { href: string; name: string; icon: IconName }[] = [
  { href: "/", name: "Home", icon: "tabHome" },
  { href: "/spending", name: "Spending", icon: "tabSpending" },
  { href: "/account", name: "Account", icon: "tabAccount" },
];

type Tabs = {
  /** The tab a screen belongs to: the one it was last opened from. */
  tabOf: (pathname: string) => string;
  /** Records that a screen was opened from another one, so it stays in that screen's tab. */
  openFrom: (pathname: string, opener: string) => void;
  /** Goes up each time a tab is tapped. */
  taps: number;
  tapTab: (href: string) => void;
};

const TabsContext = createContext<Tabs | null>(null);

export function useTabs() {
  const tabs = use(TabsContext);
  if (!tabs) throw new Error("useTabs must be used inside TabsProvider");
  return tabs;
}

export function TabsProvider({ children }: { children: ReactNode }) {
  const [openedIn, setOpenedIn] = useState<Record<string, string>>({});
  const [taps, setTaps] = useState(0);
  const tabOf = (pathname: string) => openedIn[pathname] ?? TABS.find((tab) => tab.href === pathname)?.href ?? "/";

  return (
    <TabsContext
      value={{
        tabOf,
        openFrom: (pathname, opener) => setOpenedIn({ ...openedIn, [pathname]: tabOf(opener) }),
        taps,
        tapTab: (href) => { setOpenedIn({ ...openedIn, [href]: href }); setTaps(taps + 1); },
      }}
    >
      {children}
    </TabsContext>
  );
}

/** The floating tab bar and the add button. Search has its own bar instead. */
export function TabBar({ person, options }: { /** Who is signed in. */ person: string; options: ExpenseOptions }) {
  const [adding, setAdding] = useState(false);
  const pathname = usePathname();
  const { tabOf, tapTab } = useTabs();
  if (pathname === "/search") return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 mx-auto flex max-w-column items-center justify-between gap-3 px-5 *:pointer-events-auto">
      <nav aria-label="Main" className="flex min-w-0 rounded-full p-1 glass [view-transition-name:tab-bar]">
        {TABS.map(({ href, name, icon }) => {
          const active = tabOf(pathname) === href;
          return (
            <Link key={href} href={href} onNavigate={() => tapTab(href)} aria-current={active ? "page" : undefined} className={`flex h-13.5 w-21 min-w-0 flex-col items-center justify-center gap-px rounded-full ${active ? "bg-fill text-tint" : ""}`}>
              <Icon name={icon} size={26} weight={1.5} filled />
              <span className="text-tab">{name}</span>
            </Link>
          );
        })}
      </nav>
      <button type="button" aria-label="Add Transaction" onClick={() => setAdding(true)} className="flex size-15.5 shrink-0 items-center justify-center rounded-full bg-action text-white shadow-float [view-transition-name:add-button]">
        <Icon name="plus" size={26} weight={2.6} />
      </button>
      {adding && <AddSheet person={person} options={options} onClose={() => setAdding(false)} />}
    </div>
  );
}
