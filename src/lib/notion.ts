import "server-only";
import type { ExpenseOptions, NewExpense, Transaction } from "./types";
import { isDollars } from "./catalog";
import { argentina } from "./dates";

/** The Gastos database. */
const DATA_SOURCE = "aee9bfd1-1d18-4d62-ab3a-85a7f5b36105";

type Select = { select: { name: string } | null };
type Page = {
  id: string;
  properties: {
    Nombre: { title: { plain_text: string }[] };
    Monto: { number: number | null };
    "Monto USD": { number: number | null };
    "Fecha de pago": { date: { start: string } | null };
    "Categoría": Select;
    "Forma de pago": Select;
    Parte: Select;
    Estado: Select;
    Tipo: Select;
  };
};

async function notion<T>(method: "GET" | "POST" | "PATCH", path: string, body?: object, retries = 4): Promise<T> {
  const response = await fetch(`https://api.notion.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN}`, "Notion-Version": "2025-09-03", "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (response.status === 429 && retries) {
    await new Promise((resolve) => setTimeout(resolve, Number(response.headers.get("Retry-After") ?? 1) * 1000));
    return notion(method, path, body, retries - 1);
  }
  if (!response.ok) throw new Error(`Notion answered ${response.status}: ${(await response.json()).message}`);
  return response.json();
}

/** An expense can have an amount in pesos, in dollars, or one of each. Those at zero are placeholders. */
function toTransactions({ id, properties: p }: Page): Transaction[] {
  const start = p["Fecha de pago"].date?.start;
  if (!start) return [];
  const status = p.Estado.select?.name;
  const expense = {
    merchant: p.Nombre.title.map((text) => text.plain_text).join("") || "Untitled",
    category: p["Categoría"].select?.name ?? "Uncategorized",
    method: p["Forma de pago"].select?.name ?? "Unknown",
    person: p.Parte.select?.name ?? "—",
    paid: status !== "Impago" && status !== "Preparado",
    fixed: p.Tipo.select?.name === "Fijo",
    // Most expenses have no time; those count as midday.
    ...(start.includes("T") ? argentina(new Date(start)) : { date: start, hour: 12 }),
  };
  const pesos = p.Monto.number;
  const dollars = p["Monto USD"].number;
  return [
    ...(pesos ? [{ ...expense, id, amount: pesos, currency: "ARS" as const }] : []),
    ...(dollars ? [{ ...expense, id: pesos ? `${id}-usd` : id, amount: dollars, currency: "USD" as const }] : []),
  ];
}

/** Expenses from `from` up to, but not including, `to`. Newest first. */
export async function queryExpenses(from: string, to?: string) {
  const property = "Fecha de pago";
  const filter = { and: [{ property, date: { on_or_after: from } }, ...(to ? [{ property, date: { before: to } }] : [])] };
  const pages: Page[] = [];
  let cursor: string | null | undefined;
  do {
    const result: { results: Page[]; next_cursor: string | null } = await notion("POST", `data_sources/${DATA_SOURCE}/query`, {
      filter, sorts: [{ property, direction: "descending" }], page_size: 100, start_cursor: cursor,
    });
    pages.push(...result.results);
    cursor = result.next_cursor ?? undefined;
  } while (cursor);
  return pages.flatMap(toTransactions);
}

export async function queryOptions(): Promise<ExpenseOptions> {
  type Property = { select: { options: { name: string }[] } };
  const { properties } = await notion<{ properties: Record<string, Property> }>("GET", `data_sources/${DATA_SOURCE}`);
  const names = (property: string) => properties[property].select.options.map((option) => option.name);
  return { categories: names("Categoría"), methods: names("Forma de pago"), people: names("Parte") };
}

const select = (name: string) => ({ select: { name } });

export async function createExpense({ merchant, amount, category, method, person, date }: NewExpense, start = date) {
  await notion("POST", "pages", {
    parent: { type: "data_source_id", data_source_id: DATA_SOURCE },
    properties: {
      Nombre: { title: [{ text: { content: merchant } }] },
      [isDollars(method) ? "Monto USD" : "Monto"]: { number: amount },
      "Fecha de pago": { date: { start } },
      "Categoría": select(category),
      "Forma de pago": select(method),
      Parte: select(person),
      Estado: select("Pagado"),
      Tipo: select("Variable"),
    },
  });
}

export async function markExpensePaid(id: string, method: string) {
  await notion("PATCH", `pages/${id}`, { properties: { Estado: select("Pagado"), "Forma de pago": select(method) } });
}
