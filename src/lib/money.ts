import { digits, number, type Lang } from "./i18n.ts";

// shortcut: sample rates (NPR per unit), replace with a rates API before taking payments. INR is the official 1.6 peg.
export const rates = { NPR: 1, USD: 140, AUD: 92, GBP: 185, INR: 1.6 } as const;
export type Currency = keyof typeof rates;

export function formatPrice(npr: number, currency: Currency, lang: Lang) {
  if (currency === "NPR") {
    return `${lang === "ne" ? "रु" : "Rs"} ${number(npr, lang)}`;
  }
  const converted = (npr / rates[currency]).toLocaleString("en", { style: "currency", currency, maximumFractionDigits: 0 });
  return `≈ ${digits(converted, lang)}`;
}
