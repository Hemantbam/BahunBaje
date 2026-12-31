"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useI18n } from "@/lib/client";

export function Header() {
  const { t, lang } = useI18n();
  const path = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const rest = path.replace(/^\/(en|ne)/, "");
  const other = lang === "en" ? "ne" : "en";
  const links: [string, string][] = [
    ["/priests", t("Find a priest", "पण्डित खोज्नुहोस्")],
    ["/rituals", t("Puja & rituals", "पूजा र संस्कार")],
    ["/samagri", t("Samagri", "सामग्री")],
    ["/live-puja", t("Live puja", "अनलाइन पूजा")],
    ["/astrology", t("Astrology", "ज्योतिष")],
    ["/calendar", t("Calendar", "पात्रो")],
    ["/rashifal", t("Rashifal", "राशिफल")],
  ];
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [path]);

  const nav = (className: string) =>
    links.map(([href, label]) => (
      <Link key={href} href={`/${lang}${href}`} aria-current={rest.startsWith(href) ? "page" : undefined} className={`${className} decoration-saffron decoration-2 underline-offset-8 hover:underline aria-[current]:underline`}>
        {label}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-40 bg-night text-cream">
      <a href="#main" className="absolute top-2 left-2 z-50 -translate-y-20 rounded bg-saffron px-4 py-2 font-semibold text-night focus:translate-y-0">
        {t("Skip to content", "मुख्य सामग्रीमा जानुहोस्")}
      </a>
      <div className="wrap flex h-[4.25rem] items-center gap-6">
        <Link href={`/${lang}`} className="mr-auto flex items-center gap-2 font-display text-2xl leading-none font-semibold">
          <Image src="/brand/logo.svg" alt="" width={44} height={44} loading="eager" />
          {t("BaunBaje", "बाउनबाजे")}
        </Link>
        <nav aria-label={t("Main", "मुख्य")} className="hidden gap-5 lg:flex">{nav("whitespace-nowrap")}</nav>
        <Link href={`/${other}${rest}`} hrefLang={other} lang={other} className="rounded px-1 py-2 whitespace-nowrap hover:underline">
          {other === "ne" ? "नेपाली" : "English"}
        </Link>
        <Link href={`/${lang}/login`} className="hidden whitespace-nowrap hover:underline xl:block">{t("Log in", "लग इन")}</Link>
        <Link href={`/${lang}/become-a-priest`} className="btn btn-line hidden !min-h-10 whitespace-nowrap xl:inline-flex">
          {t("Become a priest", "पण्डितका रूपमा जोडिनुहोस्")}
        </Link>
        <details ref={menu} className="group lg:hidden">
          <summary className="grid size-11 list-none place-items-center [&::-webkit-details-marker]:hidden" aria-label={t("Menu", "मेनु")}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path className="group-open:hidden" d="M3 7h18M3 13h18M3 19h12" />
              <path className="hidden group-open:block" d="M5 5l14 14M19 5L5 19" />
            </svg>
          </summary>
          <nav aria-label={t("Main", "मुख्य")} className="absolute inset-x-0 top-full grid max-h-[calc(100svh-4.25rem)] overflow-auto border-t border-cream/20 bg-night px-5 pb-6">
            {nav("border-b border-cream/15 py-3.5 text-lg")}
            <Link href={`/${lang}/dashboard`} className="border-b border-cream/15 py-3.5 text-lg">{t("My bookings", "मेरा बुकिङ")}</Link>
            <Link href={`/${lang}/login`} className="py-3.5 text-lg">{t("Log in", "लग इन")}</Link>
            <Link href={`/${lang}/become-a-priest`} className="btn btn-primary mt-2">{t("Become a priest", "पण्डितका रूपमा जोडिनुहोस्")}</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
