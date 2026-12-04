import type { IconName } from "@/components/icon";

/** Defined, with their dark versions, in globals.css. */
export const COLORS = {
  blue: "var(--color-blue)", green: "var(--color-green)", indigo: "var(--color-indigo)", orange: "var(--color-orange)",
  pink: "var(--color-pink)", purple: "var(--color-purple)", red: "var(--color-red)", teal: "var(--color-teal)",
  yellow: "var(--color-yellow)", cyan: "var(--color-cyan)", gray: "var(--color-gray)", faint: "var(--color-faint)",
};

/** Looks for the categories in Notion. One that isn't here gets a gray receipt. */
const CATEGORIES: Record<string, [IconName, keyof typeof COLORS]> = {
  Supermercado: ["groceries", "yellow"], Salidas: ["food", "orange"], Transporte: ["transport", "blue"], "Bebé": ["baby", "pink"],
  Hogar: ["home", "green"], "Membresías": ["subs", "purple"], Delivery: ["food", "red"], Impuestos: ["bank", "indigo"],
  Comida: ["food", "teal"], Abogado: ["receipt", "indigo"], Ahorros: ["wallet", "green"], Alarma: ["bolt", "red"],
  Alquiler: ["home", "indigo"], Aprendizaje: ["receipt", "cyan"], "Cañas": ["food", "yellow"], Celular: ["wifi", "green"],
  "Ciudadanía": ["bank", "blue"], "Cuidado personal": ["baby", "purple"], "Electrónica": ["bolt", "blue"], Entretenimiento: ["subs", "pink"],
  Eventos: ["receipt", "orange"], Expensas: ["home", "teal"], Extras: ["dollar", "cyan"], Farmacia: ["baby", "teal"],
  "Fútbol": ["bolt", "green"], Gimnasio: ["flame", "orange"], "Inglés": ["receipt", "blue"], Inversiones: ["dollar", "green"],
  Kiosco: ["groceries", "pink"], "Obra Social": ["baby", "red"], Regalos: ["receipt", "pink"], Ropa: ["groceries", "purple"],
  Salud: ["baby", "red"], Tarjeta: ["card", "indigo"], Trabajo: ["wallet", "blue"], Viajes: ["transport", "cyan"], WiFi: ["wifi", "teal"],
};

export function categoryLook(name: string): { name: string; icon: IconName; color: string } {
  const [icon, color] = CATEGORIES[name] ?? ["receipt", "gray"];
  return { name, icon, color: COLORS[color] };
}

/** The first one whose text is in the method's name applies. */
const METHODS: [text: string, short: string, color: keyof typeof COLORS][] = [
  ["VISA Galicia", "VISA", "pink"], ["VISA", "VISA", "indigo"], ["Mastercard", "Master", "red"], ["AMEX", "AMEX", "yellow"], ["Macro", "Macro", "teal"],
  ["Crédito MercadoPago", "MP", "cyan"], ["MercadoPago", "MP", "blue"], ["Débito", "Debit", "orange"], ["Efectivo", "Cash", "green"],
  ["Deel", "Deel", "purple"], ["Wallbit", "Wallbit", "purple"], ["Astropay", "Astropay", "green"], ["PersonalPay", "Personal", "cyan"],
  ["Transferencia", "Transfer", "blue"], ["Crédito", "Credit", "indigo"],
];

export function methodLook(name: string) {
  const [, short, color] = METHODS.find(([text]) => name.includes(text)) ?? [, name, "gray" as const];
  return { name, short, color: COLORS[color], icon: "card" as const };
}

/** Whether a payment method is a dollar account. */
export const isDollars = (method: string) => method === "Deel" || method === "Wallbit";

/** Accounts that bills can be paid from. `method` is what paying from it is called in Notion. */
export const ACCOUNTS: { id: string; name: string; method: string; detail: string; color: string; icon: IconName; paysBills: boolean }[] = [
  { id: "galicia", name: "Galicia Account", method: "Transferencia", detail: "Transfer · ARS", color: COLORS.orange, icon: "bank", paysBills: true },
  { id: "mpacc", name: "Mercado Pago", method: "MercadoPago", detail: "Transfer · ARS", color: COLORS.cyan, icon: "wallet", paysBills: true },
  { id: "cash", name: "Cash", method: "Efectivo", detail: "Pay at branch or Rapipago", color: COLORS.green, icon: "cash", paysBills: true },
  { id: "wallbit", name: "Wallbit", method: "Wallbit", detail: "USD balance", color: COLORS.purple, icon: "dollar", paysBills: false },
];
