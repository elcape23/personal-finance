"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ComponentProps } from "react";
import { useTabs } from "./tabs";

/** Longest the old screen is held while the next one renders. Past this, it changes without sliding. */
const MAX_WAIT = 400;

let onScreenChange: (() => void) | undefined;

/** Reports when a new screen is on the page. Rendered once, in the root layout. */
export function ScreenChangeListener() {
  const pathname = usePathname();
  useEffect(() => onScreenChange?.(), [pathname]);
  return null;
}

/**
 * Runs a navigation with the iOS slide. React's own view transitions skip
 * `router.back()`, so both directions use the browser API directly.
 */
export function slide(direction: "push" | "pop", navigate: () => void) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return navigate();

  document.documentElement.dataset.slide = direction;
  const transition = document.startViewTransition(() => new Promise<void>((resolve) => {
    const timeout = setTimeout(() => { transition.skipTransition(); resolve(); }, MAX_WAIT);
    onScreenChange = () => { clearTimeout(timeout); resolve(); };
    navigate();
  }));
  // Rejects when the slide is skipped; the navigation itself still happens.
  transition.ready.catch(() => {});
}

/** A link that slides to the next screen. */
export function ScreenLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string }) {
  const router = useRouter();
  const { openFrom } = useTabs();
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        openFrom(href.split("?")[0], window.location.pathname);
        slide("push", () => router.push(href));
      }}
      {...props}
    />
  );
}
