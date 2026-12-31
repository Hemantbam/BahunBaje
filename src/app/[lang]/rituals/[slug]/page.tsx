import type { Metadata } from "next";
import Link from "next/link";
import { Price } from "@/components/Price";
import { Samagri } from "@/components/Samagri";
import { JsonLd, Photo, ProviderCard, Rekhi } from "@/components/ui";
import { priests, ritualBySlug, rituals } from "@/lib/data";
import { number } from "@/lib/i18n";
import { getI18n } from "@/lib/server-i18n";
import { SITE } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => rituals.map(({ slug }) => ({ slug }));

type Props = PageProps<"/[lang]/rituals/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getI18n();
  const ritual = ritualBySlug((await params).slug)!;
  return { title: t(ritual.name), description: t(ritual.summary) };
}

export default async function RitualPage({ params }: Props) {
  const { t, lang } = await getI18n();
  const r = ritualBySlug((await params).slug)!;
  const range = ([a, b]: [number, number]) => (a === b ? number(a, lang) : `${number(a, lang)}–${number(b, lang)}`);
  const facts = [
    [t("Duration", "समय"), `${range(r.hours)} ${t("hours", "घण्टा")}`],
    [t("Priests", "पण्डित"), range(r.priests)],
    [t("Estimated cost", "अनुमानित खर्च"), <Price key="cost" npr={r.cost[0]} to={r.cost[1]} />],
    [t("Online", "अनलाइन"), r.online ? t("Yes, by video", "मिल्छ, भिडियोमार्फत") : t("In person only", "प्रत्यक्ष मात्र")],
  ] as const;
  return (
    <>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: t("Puja & rituals", "पूजा र संस्कार"), item: `${SITE}/${lang}/rituals` },
        { "@type": "ListItem", position: 2, name: t(r.name), item: `${SITE}/${lang}/rituals/${r.slug}` },
      ] }} />
      <header className="overflow-hidden bg-maroon text-cream">
        <div className="wrap grid items-center gap-10 py-14 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <h1 className="text-hero">{t(r.name)}</h1>
            <p className="mt-4 max-w-[40ch] text-xl text-cream/90">{t(r.summary)}</p>
            <Link href={`/${lang}/priests?ritual=${r.slug}`} className="btn btn-primary mt-7">{t("Find a priest for this", "यसका लागि पण्डित खोज्नुहोस्")}</Link>
          </div>
          {r.photo ? (
            <Photo name={r.photo} sizes="(min-width: 48rem) 45vw, 100vw" className="aspect-[4/3] w-full rounded-lg" />
          ) : (
            <Rekhi seed={r.slug} className="w-full max-w-md justify-self-center max-md:hidden" />
          )}
        </div>
      </header>
      <div className="wrap py-14">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-5 lg:grid-cols-4">
          {facts.map(([k, v]) => <div key={k} className="border-t-2 border-saffron pt-2"><dt className="text-soft">{k}</dt><dd className="font-display text-xl font-semibold">{v}</dd></div>)}
        </dl>
        <div className="mt-14 grid gap-x-16 gap-y-10 lg:grid-cols-2">
          <section>
            <h2 className="text-head">{t("What it means", "यसको महत्त्व")}</h2>
            <p className="mt-3 text-lg">{t(r.meaning)}</p>
            <h2 className="mt-9 text-head">{t("When it is performed", "कहिले गरिन्छ")}</h2>
            <p className="mt-3 text-lg">{t(r.when)}</p>
          </section>
          <section>
            <h2 className="text-head">{t("How to prepare", "तयारी कसरी गर्ने")}</h2>
            <ol className="mt-3">
              {r.steps.map((s, i) => <li key={i} className="flex gap-4 border-b border-line py-3"><span aria-hidden className="w-6 shrink-0 font-display text-2xl leading-tight font-semibold text-saffron">{number(i + 1, lang)}</span>{t(s)}</li>)}
            </ol>
          </section>
        </div>
      </div>
      <section id="samagri" className="border-y border-line bg-sand/50 py-16">
        <div className="wrap"><h2 className="mb-8 text-title">{t("Puja samagri", "पूजा सामग्री")}</h2><Samagri initial={r.slug} /></div>
      </section>
      <section className="wrap py-16">
        <h2 className="mb-6 text-title">{t("Priests who perform it", "यो पूजा गराउने पण्डित")}</h2>
        {priests.filter((p) => p.rituals.includes(r.slug)).slice(0, 3).map((p) => <ProviderCard key={p.slug} provider={p} base="priests" line={p.bio} />)}
        <Link href={`/${lang}/priests?ritual=${r.slug}`} className="link">{t("Compare all priests for this ritual", "यसका सबै पण्डित तुलना गर्नुहोस्")}</Link>
      </section>
    </>
  );
}
