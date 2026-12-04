"use client";

import { useActionState } from "react";
import { signIn } from "@/lib/actions";

const ROW = "flex min-h-13 items-center gap-3 border-b border-separator pr-4 last:border-0";
const INPUT = "min-w-0 flex-1 text-bar outline-none";

export function SignInForm() {
  const [{ email, error }, action, pending] = useActionState(signIn, { email: "", error: "" });
  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="rounded-card bg-card pl-4">
        <label className={ROW}>
          <span className="w-21 shrink-0">Email</span>
          <input name="email" type="email" autoComplete="username" autoCapitalize="none" placeholder="name@example.com" defaultValue={email} className={INPUT} />
        </label>
        <label className={ROW}>
          <span className="w-21 shrink-0">Password</span>
          <input name="password" type="password" autoComplete="current-password" placeholder="Required" className={INPUT} />
        </label>
      </div>
      {error && <p role="alert" className="-mt-2 px-4 text-subhead text-red">{error}</p>}
      <button disabled={pending} className="min-h-13 rounded-card bg-action font-semibold text-white disabled:opacity-60">Sign In</button>
    </form>
  );
}
