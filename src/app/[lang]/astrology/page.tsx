import { Kundali } from "@/components/Kundali";
import { ProviderCard } from "@/components/ui";
import { astrologers, consultations } from "@/lib/data";
import { T } from "@/lib/i18n";
import { getI18n, pageMeta } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("Astrology & Kundali", "ज्योतिष र कुण्डली"), T("Consult verified Vedic astrologers for kundali reading, matching and muhurat.", "कुण्डली, मिलान र मुहूर्तका लागि प्रमाणित ज्योतिष।"));

export default async function Astrology() {
  const { t } = await getI18n();
  return (
    <>
      <header className="bg-maroon text-cream">
        <div className="wrap grid items-center gap-12 py-14 md:grid-cols-[1.5fr_1fr] md:py-20">
          <div>
            <h1 className="text-hero">{t("Astrology & Kundali", "ज्योतिष र कुण्डली")}</h1>
            <p className="mt-4 max-w-[46ch] text-xl text-cream/90">{t("Talk to a trained jyotishi. Have the date, exact time and place of birth ready.", "प्रशिक्षित ज्योतिषसँग कुरा गर्नुहोस्। जन्ममिति, ठीक समय र स्थान तयार राख्नुहोस्।")}</p>
          </div>
          <Kundali className="w-full max-w-xs justify-self-center text-gold" />
        </div>
      </header>
      <div className="wrap py-14">
        <h2 className="text-title">{t("What you can ask for", "के–के परामर्श पाइन्छ")}</h2>
        <dl className="mt-6 grid gap-x-12 md:grid-cols-2">
          {Object.entries(consultations).map(([id, c]) => <div key={id} className="border-t border-line py-4"><dt className="font-display text-xl font-semibold">{t(c.name)}</dt><dd>{t(c.about)}</dd></div>)}
        </dl>
        <h2 className="mt-14 mb-6 text-title">{t("Astrologers", "ज्योतिषहरू")}</h2>
        {astrologers.map((a) => <ProviderCard key={a.slug} provider={a} base="astrology" line={a.bio} />)}
      </div>
    </>
  );
}
