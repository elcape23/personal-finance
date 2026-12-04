/** The date and hour in Argentina, which is always three hours behind UTC. */
export function argentina(time: Date) {
  const local = new Date(time.getTime() - 3 * 3_600_000).toISOString();
  return { date: local.slice(0, 10), hour: Number(local.slice(11, 13)) };
}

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
/** The first day of the month `months` away. */
export function addMonths(iso: string, months: number) {
  const [year, month] = iso.split("-").map(Number);
  return toIso(new Date(Date.UTC(year, month - 1 + months, 1)));
}
export const endOfMonth = (iso: string) => addDays(addMonths(iso, 1), -1);

export function relativeDate(iso: string, today: string) {
  const age = daysBetween(iso, today);
  const day = age === 0 ? "Today" : age === 1 ? "Yesterday" : weekday(iso);
  return `${day} · ${dayOfMonth(iso)}/${Number(iso.slice(5, 7))}/${iso.slice(2, 4)}`;
}

/** "Dec 7", used for bill due dates. */
export const monthDay = (date: string) => dayMonth(date).split(" ").reverse().join(" ");
