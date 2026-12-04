"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getBills, getOptions, periods } from "./data";
import { argentina } from "./dates";
import { createExpense, markExpensePaid } from "./notion";
import { endSession, getViewer, startSession } from "./session";
import type { NewExpense } from "./types";

export type SignInState = { email: string; error: string };

export async function signIn(_: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { email, error: "Enter your email and password." };
  if (!(await startSession(email, password))) return { email, error: "Wrong email or password." };
  redirect("/");
}

export async function signOut() {
  await endSession();
  redirect("/login");
}

function reload(date: string, today: string) {
  const period = periods(today).find(({ from }) => date >= from);
  if (period) updateTag(`expenses-${period.from}`);
}

/** Adds an expense to Notion. Returns whether it was saved. */
export async function addExpense(expense: NewExpense) {
  const { today } = await getViewer();
  const options = await getOptions();
  const merchant = expense.merchant.trim().slice(0, 200);
  const valid = merchant && expense.amount > 0 && Number.isFinite(expense.amount) && /^\d{4}-\d\d-\d\d$/.test(expense.date)
    && options.categories.includes(expense.category) && options.methods.includes(expense.method) && options.people.includes(expense.person);
  if (!valid) return false;

  const now = new Date();
  try {
    // Today's expenses keep their time, for the chart by hour.
    await createExpense({ ...expense, merchant }, expense.date === argentina(now).date ? now.toISOString() : expense.date);
  } catch (error) {
    console.error(error);
    return false;
  }
  reload(expense.date, today);
  return true;
}

/** Marks a bill as paid in Notion. Returns whether it was saved. */
export async function payBill(id: string, method: string) {
  const { today } = await getViewer();
  const [bills, options] = await Promise.all([getBills(), getOptions()]);
  const bill = bills.find((b) => b.id === id && !b.paid);
  if (!bill || !options.methods.includes(method)) return false;
  try {
    await markExpensePaid(id.replace(/-usd$/, ""), method);
  } catch (error) {
    console.error(error);
    return false;
  }
  reload(bill.date, today);
  return true;
}
