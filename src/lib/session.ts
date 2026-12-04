import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { argentina } from "./dates";

const SESSION_COOKIE = "session";
const MAX_AGE = 180 * 24 * 60 * 60;

/** LOGINS holds "name:email:salt:hash" for each person, separated by commas. `npm run set-login` writes it. */
const logins = () => (process.env.LOGINS ?? "").split(",").filter(Boolean).map((login) => {
  const [name, email, salt, hash] = login.split(":");
  return { name, email, salt, hash };
});

const equal = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Signed with the person's own password hash, so changing the password signs them out everywhere. */
const sign = (name: string, expires: string, hash: string) => createHmac("sha256", hash).update(`${name}:${expires}`).digest("base64url");

/** Returns whether the email and password were right. */
export async function startSession(email: string, password: string) {
  const login = logins().find((l) => l.email === email.trim().toLowerCase());
  // Hashes even for an unknown email, so the answer takes as long either way.
  const hash = scryptSync(password, login?.salt ?? "none", 32).toString("base64url");
  if (!login || !equal(hash, login.hash)) return false;

  const expires = String(Date.now() + MAX_AGE * 1000);
  const value = [login.name, expires, sign(login.name, expires, login.hash)].join(":");
  (await cookies()).set(SESSION_COOKIE, value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: MAX_AGE, path: "/" });
  return true;
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Who is signed in, and today's date for them. Sends anyone else to the sign-in screen. */
export async function getViewer() {
  "use cache: private";
  const [name = "", expires = "", signature = ""] = ((await cookies()).get(SESSION_COOKIE)?.value ?? "").split(":");
  const login = logins().find((l) => l.name === name);
  if (!login || Number(expires) < Date.now() || !equal(signature, sign(login.name, expires, login.hash))) redirect("/login");
  return { name: login.name, today: argentina(new Date()).date };
}
