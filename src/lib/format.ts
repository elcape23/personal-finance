import type { Currency } from "./types";

export function formatAmount(value: number, currency: Currency = "ARS") {
  if (currency === "USD") return `US$ ${value.toFixed(2)}`;
  return `$ ${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function formatCompact(value: number) {
  if (value >= 1_000_000) return `$ ${(value / 1_000_000).toFixed(value % 1_000_000 ? 1 : 0)}M`;
  return `$ ${Math.round(value / 1_000)}k`;
}

export const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

export const sum = <T>(items: T[], value: (item: T) => number) => items.reduce((total, item) => total + value(item), 0);
