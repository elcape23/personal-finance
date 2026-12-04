// Creates or changes a login, saves it in .env.local and, if you want, in Vercel.
// Only a scrambled (hashed) password is saved. Run with: npm run set-login
import { spawnSync } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

const FILE = ".env.local";
const prompt = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
const ask = (question) => new Promise((resolve) => prompt.question(question, (answer) => resolve(answer.trim())));

async function askHidden(question) {
  const write = prompt._writeToOutput;
  // Shows the question but not what is typed.
  prompt._writeToOutput = (text) => { if (text.startsWith(question)) write.call(prompt, question); };
  const answer = await new Promise((resolve) => prompt.question(question, resolve));
  prompt._writeToOutput = write;
  process.stdout.write("\n");
  return answer;
}

function stop(message) {
  console.error(message);
  process.exit(1);
}

const name = await ask("Name, as in Notion’s “Parte”: ");
const email = (await ask("Email: ")).toLowerCase();
if (!name || !email.includes("@") || /[:,]/.test(name + email)) stop("Enter a name and an email, without : or ,");
const password = await askHidden("Password (12 characters or more): ");
if (password.length < 12) stop("That password is too short.");
if (password !== (await askHidden("Password again: "))) stop("The passwords don’t match.");

// Must match startSession in src/lib/session.ts.
const salt = randomBytes(16).toString("base64url");
const login = [name, email, salt, scryptSync(password, salt, 32).toString("base64url")].join(":");

const lines = (existsSync(FILE) ? readFileSync(FILE, "utf8") : "").split("\n").filter(Boolean);
const others = (lines.find((line) => line.startsWith("LOGINS="))?.slice(7) ?? "").split(",").filter((l) => l && l.split(":")[0] !== name);
const saved = [...lines.filter((line) => !line.startsWith("LOGINS=")), `LOGINS=${[...others, login].join(",")}`];
writeFileSync(FILE, saved.join("\n") + "\n", { mode: 0o600 });
console.log(`Saved ${name}’s login in ${FILE}.`);

if ((await ask("Save everything in .env.local to Vercel too? (y/n) ")).toLowerCase() === "y") {
  for (const line of saved) {
    const [key, ...value] = line.split("=");
    const { status } = spawnSync("vercel", ["env", "add", key, "production", "--force"], { input: value.join("="), stdio: ["pipe", "ignore", "inherit"] });
    console.log(status === 0 ? `Saved ${key} to Vercel.` : `Couldn’t save ${key} to Vercel.`);
  }
}
prompt.close();
