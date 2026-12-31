import Link from "next/link";
import { Photo, ProviderCard } from "@/components/ui";
import { WorldClock } from "@/components/WorldClock";
import { priests, rituals } from "@/lib/data";
import { number, T } from "@/lib/i18n";
import { getI18n, pageMeta } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("Online live puja", "अनलाइन पूजा"), T("Hold a puja by video with a priest in Nepal, and invite family from anywhere.", "नेपालका पण्डितसँग भिडियोमार्फत पूजा, परिवार जहाँबाट पनि सहभागी।"));

export default async function LivePuja() {
  const { t, lang } = await getI18n();
  const steps = [
    [t("Pick the ritual and priest", "पूजा र पण्डित रोज्नुहोस्"), t("Choose from rituals that work by video and priests who offer them.", "भिडियोबाट हुने पूजा र त्यो गराउने पण्डित रोज्नुहोस्।")],
    [t("Agree the time", "समय मिलाउनुहोस्"), t("The priest confirms, and the meeting link appears in your booking.", "पण्डितजीले स्वीकृत गरेपछि बुकिङमै भिडियो लिङ्क आउँछ।")],
    [t("Set up your altar", "पूजास्थल तयार गर्नुहोस्"), t("Lay out the samagri at home. Place the phone where the priest can see your hands.", "घरमा सामग्री मिलाउनुहोस्। पण्डितजीले तपाईंको हात देख्ने ठाउँमा फोन राख्नुहोस्।")],
    [t("Share the link with family", "परिवारलाई लिङ्क पठाउनुहोस्"), t("Everyone joins the same call and takes part in the sankalpa together.", "सबै एउटै कलमा जोडिएर सङ्कल्पमा सहभागी हुन्छन्।")],
  ];
  return (
    <>
      <header className="grid bg-night text-cream lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-14 sm:px-12 lg:pl-[max(1.25rem,calc((100vw-78rem)/2))]">
          <h1 className="text-hero">{t("Online live puja", "अनलाइन पूजा")}</h1>
          <p className="mt-4 max-w-[44ch] text-xl text-cream/90">{t("A priest in Nepal leads. You make the offerings at home. Family joins from anywhere.", "नेपालबाट पण्डितजीको अगुवाइ, घरबाट तपाईंको अर्पण, जहाँबाट पनि परिवारको साथ।")}</p>
          <Link href={`/${lang}/priests?online=1`} className="btn btn-primary mt-7 self-start">{t("Find a priest who offers this", "अनलाइन पूजा गराउने पण्डित")}</Link>
        </div>
        <Photo name="aarti" sizes="(min-width: 64rem) 50vw, 100vw" className="min-h-96 lg:min-h-[36rem]" />
      </header>
      <div className="wrap grid gap-x-20 gap-y-14 py-16 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <h2 className="text-title">{t("How it works", "कसरी हुन्छ")}</h2>
          <ol className="mt-6">
            {steps.map(([title, text], i) => (
              <li key={title} className="flex gap-6 border-b border-line py-5">
                <span aria-hidden className="w-10 shrink-0 font-display text-5xl leading-none font-semibold text-saffron">{number(i + 1, lang)}</span>
                <div><h3 className="text-xl">{title}</h3><p className="mt-1">{text}</p></div>
              </li>
            ))}
          </ol>
        </section>
        <section><h2 className="mb-6 text-title">{t("Find a shared hour", "सबैलाई मिल्ने समय")}</h2><WorldClock /></section>
      </div>
      <section className="border-y border-line bg-sand py-16">
        <div className="wrap">
          <h2 className="text-title">{t("Rituals that work by video", "भिडियोबाट हुने पूजा")}</h2>
          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-lg">
            {rituals.filter((r) => r.online).map((r) => <li key={r.slug}><Link className="link" href={`/${lang}/rituals/${r.slug}`}>{t(r.name)}</Link></li>)}
          </ul>
        </div>
      </section>
      <section className="wrap py-16">
        <h2 className="mb-6 text-title">{t("Priests with online experience", "अनलाइन अनुभव भएका पण्डित")}</h2>
        {priests.filter((p) => p.online).slice(0, 4).map((p) => <ProviderCard key={p.slug} provider={p} base="priests" line={p.bio} />)}
      </section>
    </>
  );
}
