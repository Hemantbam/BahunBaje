import Link from "next/link";
import { checks, cities, languages, type City, type Provider } from "@/lib/data";
import { weekday } from "@/lib/dates";
import { number } from "@/lib/i18n";
import { getI18n } from "@/lib/server-i18n";
import { BookingForm, type Service } from "./BookingForm";
import { SavePriest } from "./SavePriest";
import { Rating, Seal } from "./ui";
import { Price } from "./Price";

/** Shared by priest and astrologer pages. */
export async function Profile({ provider: p, base, areas, services, children }: { provider: Provider; base: "priests" | "astrology"; areas: City[]; services: Service[]; children?: React.ReactNode }) {
  const { t, lang } = await getI18n();
  const facts: [string, string][] = [
    [t("Education", "शिक्षा"), t(p.education)],
    [t("Experience", "अनुभव"), `${number(p.years, lang)} ${t("years", "वर्ष")}`],
    [t("Languages", "भाषा"), p.languages.map((l) => t(languages[l])).join(", ")],
    [t("Serves", "सेवा क्षेत्र"), [...areas.map((a) => t(cities[a])), ...(p.online ? [t("online", "अनलाइन")] : [])].join(", ")],
    [t("Works on", "उपलब्ध दिन"), p.days.map((d) => weekday(d, lang)).join(", ")],
  ];
  return (
    <>
      <header className="bg-maroon text-cream">
        <div className="wrap flex flex-col gap-x-10 gap-y-6 py-12 sm:flex-row sm:items-center md:py-16">
          <Seal provider={p} className="w-36 shrink-0 text-3xl ring-2 ring-gold md:w-48 md:text-4xl" />
          <div>
            <h1 className="text-title">{t(p.name)}</h1>
            <p className="mt-3 max-w-[52ch] text-lg text-cream/90">{t(p.bio)}</p>
          </div>
        </div>
      </header>
      <div className="wrap grid items-start gap-x-16 gap-y-12 py-12 lg:grid-cols-[1fr_27rem]">
        <div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Rating value={p.rating} count={p.reviewCount} />
            {base === "priests" && <SavePriest slug={p.slug} />}
          </div>
          <dl className="mt-6 border-t border-line">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-3"><dt className="text-soft">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <h2 className="mt-10 text-head">{t("Verification", "प्रमाणीकरण")}</h2>
          <ul className="mt-3 grid gap-1.5">
            {(Object.keys(checks) as (keyof typeof checks)[]).map((c) => {
              const ok = p.verified.includes(c);
              return <li key={c} className={ok ? "" : "text-soft"}><span aria-hidden className={`mr-2 font-bold ${ok ? "text-maroon" : ""}`}>{ok ? "✓" : "–"}</span>{t(checks[c])}{!ok && ` (${t("not yet", "बाँकी")})`}</li>;
            })}
          </ul>
          <h2 className="mt-10 text-head">{t("Services and starting prices", "सेवा र सुरु मूल्य")}</h2>
          <ul className="mt-3 border-t border-line">
            {services.map((s) => (
              <li key={s.id} className="flex flex-wrap justify-between gap-x-6 border-b border-line py-3">
                {base === "priests" ? <Link className="link" href={`/${lang}/rituals/${s.id}`}>{t(s.name)}</Link> : <span>{t(s.name)}</span>}
                <Price npr={s.price} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-soft">{t("Need something larger or different? ", "ठूलो वा फरक अनुष्ठान चाहियो? ")}<Link className="link" href={`/${lang}/contact`}>{t("Ask for a quotation", "मूल्य सोध्नुहोस्")}</Link></p>
          {children}
          <h2 className="mt-10 text-head">{t("Reviews", "समीक्षा")}</h2>
          {p.reviews.map((r, i) => (
            <figure key={i} className="border-b border-line py-4">
              <blockquote className="font-display text-xl">{t(r.text)}</blockquote>
              <figcaption className="mt-1 text-sm text-soft">{t("Sample review", "नमुना समीक्षा")}, {number(r.rating, lang)}/{number(5, lang)}</figcaption>
            </figure>
          ))}
        </div>
        <div id="book" className="lg:sticky lg:top-24"><BookingForm provider={{ slug: p.slug, name: p.name, days: p.days, online: p.online }} base={base} services={services} /></div>
      </div>
    </>
  );
}
