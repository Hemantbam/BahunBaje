import { lang as rootLang } from "next/root-params";
import type { Metadata } from "next";
import { translator, type Lang, type Text } from "./i18n";

export async function getI18n() {
  const lang = (await rootLang()) as Lang;
  return { lang, t: translator(lang) };
}

/** `more` adds to or overrides the page's metadata, such as PRIVATE. */
export const pageMeta = (title: Text, description: Text, more?: Metadata) =>
  async function generateMetadata(): Promise<Metadata> {
    const { t } = await getI18n();
    return { title: t(title), description: t(description), ...more };
  };

/** For pages search engines should not list: personal ones, and sample people. */
export const PRIVATE: Metadata = { robots: { index: false } };
