import { COLORS } from "./catalog";
import type { Bill, SpendingHistory, Transaction } from "./types";

/** Newest first. */
export const transactions: Transaction[] = [
  { id: "t1", merchant: "Carrefour", category: "groceries", amount: 48230, currency: "ARS", method: "visa", location: "Yerba Buena, TUC", date: "2026-12-03", hour: 10 },
  { id: "t2", merchant: "Uber", category: "transport", amount: 6120, currency: "ARS", method: "mp", location: "San Miguel de Tucumán", date: "2026-12-03", hour: 8 },
  { id: "t3", merchant: "Café del Parque", category: "food", amount: 9800, currency: "ARS", method: "debit", location: "Yerba Buena, TUC", date: "2026-12-02", hour: 17 },
  { id: "t4", merchant: "Figma", category: "subs", amount: 15, currency: "USD", method: "deel", location: "Online", date: "2026-12-02", hour: 9 },
  { id: "t5", merchant: "Pañalera Norte", category: "baby", amount: 35600, currency: "ARS", method: "master", location: "Yerba Buena, TUC", date: "2026-12-01", hour: 18 },
  { id: "t6", merchant: "YPF", category: "transport", amount: 42000, currency: "ARS", method: "master", location: "Av. Aconquija, TUC", date: "2026-12-01", hour: 12 },
  { id: "t7", merchant: "Rappi", category: "food", amount: 18400, currency: "ARS", method: "mp", location: "Online", date: "2026-11-30", hour: 21 },
  { id: "t8", merchant: "Supermercado Vea", category: "groceries", amount: 61200, currency: "ARS", method: "master", location: "San Miguel de Tucumán", date: "2026-11-30", hour: 19 },
  { id: "t9", merchant: "Netflix", category: "subs", amount: 11999, currency: "ARS", method: "visa", location: "Online", date: "2026-11-30", hour: 9 },
  { id: "t10", merchant: "Spotify", category: "subs", amount: 4.99, currency: "USD", method: "deel", location: "Online", date: "2026-11-29", hour: 9 },
];

const TYPICAL_MONTH = { groceries: 300000, food: 115000, transport: 135000, baby: 90000, home: 70000, subs: 40000 };
const MONTH_FACTORS = [0.82, 0.8, 0.88, 0.9, 0.94, 0.97, 0.93, 0.99, 0.97, 1.04, 1.08];

export const spendingHistory: SpendingHistory = {
  lastMonth: {
    weeks: [178000, 193000, 239000, 206000, 44000],
    groups: {
      category: [
        { key: "groceries", amount: 348000, count: 24 },
        { key: "food", amount: 141000, count: 16 },
        { key: "transport", amount: 139000, count: 16 },
        { key: "baby", amount: 110000, count: 16 },
        { key: "home", amount: 78000, count: 16 },
        { key: "subs", amount: 44000, count: 12 },
      ],
      merchant: [
        { key: "Supermercado Vea", amount: 198000, count: 5, category: "groceries" },
        { key: "Carrefour", amount: 133000, count: 3, category: "groceries" },
        { key: "YPF", amount: 96000, count: 4, category: "transport" },
        { key: "Pañalera Norte", amount: 89000, count: 3, category: "baby" },
        { key: "Rappi", amount: 71000, count: 6, category: "food" },
        { key: "EDET", amount: 60000, count: 1, category: "home" },
        { key: "Other merchants", amount: 213000, count: 14 },
      ],
      method: [
        { key: "master", amount: 309600, count: 11 },
        { key: "visa", amount: 258000, count: 9 },
        { key: "mp", amount: 137600, count: 14 },
        { key: "debit", amount: 86000, count: 6 },
        { key: "cash", amount: 68800, count: 5 },
      ],
    },
  },
  months: MONTH_FACTORS.map((factor) =>
    Object.fromEntries(Object.entries(TYPICAL_MONTH).map(([category, amount]) => [category, Math.round(amount * factor)]))),
};

/** This month's bills, soonest first. */
export const bills: Bill[] = [
  { id: "visa", name: "VISA statement", amount: 412380, due: "2026-12-07", payWith: "Cash", group: "cards", icon: "receipt", color: COLORS.indigo },
  { id: "master", name: "Mastercard statement", amount: 268910, due: "2026-12-09", payWith: "Cash", group: "cards", icon: "receipt", color: COLORS.red },
  { id: "mp", name: "Mercado Pago", amount: 96450, due: "2026-12-10", payWith: "Transfer", group: "cards", icon: "receipt", color: COLORS.cyan },
  { id: "edet", name: "Electricity", amount: 38700, due: "2026-12-12", payWith: "Transfer", group: "home", icon: "bolt", color: COLORS.yellow },
  { id: "net", name: "Internet", amount: 24999, due: "2026-12-15", payWith: "Auto-debit", group: "home", icon: "wifi", color: COLORS.teal },
  { id: "gas", name: "Gas", amount: 18500, due: "2026-12-20", payWith: "Transfer", group: "home", icon: "flame", color: COLORS.orange },
  { id: "nflx", name: "Netflix", amount: 11999, due: "2026-12-28", payWith: "VISA", group: "subs", icon: "subs", color: COLORS.pink },
];

/** Bills paid per month, January to November. */
export const billHistory = [720000, 690000, 760000, 740000, 780000, 810000, 770000, 800000, 830000, 850000, 880000];
