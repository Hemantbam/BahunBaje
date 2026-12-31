export const langs = ["en", "ne"] as const;
export type Lang = (typeof langs)[number];
export type Text = Record<Lang, string>;

export const T = (en: string, ne: string): Text => ({ en, ne });

/** t("English", "नेपाली") for interface copy, t(text) for data. */
export function translator(lang: Lang) {
  return (en: string | Text, ne?: string) =>
    typeof en === "string" ? (lang === "ne" ? (ne ?? en) : en) : en[lang];
}
export type Translate = ReturnType<typeof translator>;

// Browsers often ship without ne-NP data and fall back to English, which breaks hydration. So digits are mapped here.
export const digits = (text: string, lang: Lang) =>
  lang === "ne" ? text.replace(/\d/g, (d) => "०१२३४५६७८९"[+d]) : text;

export const number = (n: number, lang: Lang) => digits(n.toLocaleString("en-IN"), lang);
