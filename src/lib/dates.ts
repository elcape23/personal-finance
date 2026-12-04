// Pinned to match the sample data. Replace with the real current date once real data is connected.
export const TODAY = "2026-12-03";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Dates are plain "YYYY-MM-DD" strings, so they compare correctly with < and >.
const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);
const DAY_MS = 86_400_000;

export const dayOfMonth = (iso: string) => Number(iso.slice(8));
export const monthName = (iso: string) => MONTHS[Number(iso.slice(5, 7)) - 1];
export const dayMonth = (iso: string) => `${dayOfMonth(iso)} ${monthName(iso).slice(0, 3)}`;
export const weekdayIndex = (iso: string) => (parse(iso).getUTCDay() + 6) % 7;
export const weekday = (iso: string) => WEEKDAYS[weekdayIndex(iso)];

export const addDays = (iso: string, days: number) => toIso(new Date(parse(iso).getTime() + days * DAY_MS));
export const daysBetween = (from: string, to: string) => Math.round((parse(to).getTime() - parse(from).getTime()) / DAY_MS);
export const startOfMonth = (iso: string) => `${iso.slice(0, 7)}-01`;
export const endOfMonth = (iso: string) => addDays(startOfMonth(addDays(startOfMonth(iso), 31)), -1);

export function relativeDate(iso: string) {
  const age = daysBetween(iso, TODAY);
  const day = age === 0 ? "Today" : age === 1 ? "Yesterday" : weekday(iso);
  return `${day} · ${dayOfMonth(iso)}/${Number(iso.slice(5, 7))}/${iso.slice(2, 4)}`;
}

/** "Dec 7", used for bill due dates. */
export const monthDay = (date: string) => dayMonth(date).split(" ").reverse().join(" ");
