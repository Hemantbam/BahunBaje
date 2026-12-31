import { digits, type Lang } from "./i18n.ts";

const pad = (n: number) => String(n).padStart(2, "0");
/** Local calendar date as YYYY-MM-DD. toISOString would give yesterday in Nepal before 05:45. */
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => isoDay(new Date());

const DAYS = { en: "Sun Mon Tue Wed Thu Fri Sat".split(" "), ne: "आइत सोम मङ्गल बुध बिही शुक्र शनि".split(" ") };
/** Gregorian months. Bikram Sambat dates are in patro.ts. */
export const MONTHS = {
  en: "January February March April May June July August September October November December".split(" "),
  ne: "जनवरी फेब्रुअरी मार्च अप्रिल मे जुन जुलाई अगस्ट सेप्टेम्बर अक्टोबर नोभेम्बर डिसेम्बर".split(" "),
};
export const weekday = (day: number, lang: Lang) => DAYS[lang][day];
export const longDate = (iso: string, lang: Lang) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return digits(`${weekday(d.getUTCDay(), lang)} ${d.getUTCDate()} ${MONTHS[lang][d.getUTCMonth()]} ${d.getUTCFullYear()}`, lang);
};

/** Empty string when the date can be booked, otherwise what to tell the visitor. */
export function bookingDate(iso: string, days: number[], lang: Lang, now = today()) {
  if (iso < now) return lang === "ne" ? "आज वा पछिको मिति रोज्नुहोस्।" : "Choose today or a later date.";
  if (days.includes(new Date(`${iso}T00:00:00Z`).getUTCDay())) return "";
  const open = days.map((d) => weekday(d, lang)).join(", ");
  return lang === "ne" ? `उपलब्ध दिन: ${open}।` : `Not available that day. Works on ${open}.`;
}
