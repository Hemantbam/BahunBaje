import { LogoMotion } from "@/components/LogoMotion";
import { PageTitle, Photo } from "@/components/ui";
import { T } from "@/lib/i18n";
import { photos } from "@/lib/photos";
import { getI18n, pageMeta } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("About us", "हाम्रो बारेमा"), T("Why BaunBaje exists and how it works with priests and families.", "बाउनबाजे किन र कसरी।"));

export default async function About() {
  const { t, lang } = await getI18n();
  const promises = [
    [t("To families", "परिवारलाई"), t("You see a priest’s training, checks and price before you book.", "बुक गर्नुअघि नै शिक्षा, जाँच र मूल्य देख्नुहुन्छ।")],
    [t("To priests", "पण्डितलाई"), t("You set your own prices, days and areas. You can decline any request.", "मूल्य, दिन र क्षेत्र आफैँ तोक्नुहुन्छ। जुनसुकै अनुरोध अस्वीकार गर्न सक्नुहुन्छ।")],
    [t("To the tradition", "परम्परालाई"), t("We do not publish one version as the only correct one. Customs differ, and our lists say whose they are.", "एउटै विधिलाई मात्र सही भन्दैनौँ। परम्परा फरक हुन्छ, र सूचीमा कसको हो भनी लेखिन्छ।")],
  ];
  return (
    <>
      <PageTitle title={t("Your Rituals, Our Tradition.", "तपाईंको संस्कार, हाम्रो परम्परा।")} seed="about">{t("BaunBaje connects families with priests and astrologers, starting in Nepal and reaching wherever Nepali families live.", "बाउनबाजेले परिवारलाई पण्डित र ज्योतिषसँग जोड्छ, नेपालबाट सुरु गरी जहाँ नेपाली परिवार छन् त्यहाँसम्म।")}</PageTitle>
      <div className="wrap grid gap-x-16 gap-y-10 py-16 lg:grid-cols-2">
        <Photo name="tika" sizes="(min-width: 64rem) 50vw, 100vw" className="aspect-[3/2] self-start" />
        <div>
          <h2 className="text-title">{t("What we promise", "हाम्रो प्रतिबद्धता")}</h2>
          <dl className="mt-4">{promises.map(([k, v]) => <div key={k} className="border-b border-line py-4"><dt className="font-display text-xl font-semibold">{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </div>
      <section className="border-y border-line bg-sand">
        <div className="wrap grid items-center gap-x-16 gap-y-8 py-16 md:grid-cols-[20rem_1fr]">
          <LogoMotion className="w-full max-w-80" />
          <div>
            <h2 className="text-title">{t("Who is a Bahun Baje?", "बाहुन बाजे को हुन्?")}</h2>
            <p className="mt-4 max-w-[52ch] text-lg">{t("In Nepal, Bahun Baje is what families call the Hindu priest who comes home to perform their puja. Our name comes from him. In our logo he is also the lamp: his tupi is the flame, and his shawl is the bowl of the diyo.", "नेपालमा घरमै आएर पूजा गराउने पुरोहितलाई परिवारले बाहुन बाजे भन्छन्। हाम्रो नाम उहाँबाटै आएको हो। हाम्रो लोगोमा उहाँ नै दियो हुनुहुन्छ: उहाँको टुपी ज्योति हो, र उहाँको खास्टो दियोको पाला।")}</p>
          </div>
        </div>
      </section>
      <section className="wrap py-16">
        <h2 className="text-head">{t("Photo credits", "तस्बिर श्रेय")}</h2>
        <p className="mt-2 max-w-[60ch] text-soft">{t("The people in these photographs are not affiliated with BaunBaje. Images are cropped to fit.", "तस्बिरमा देखिएका व्यक्ति बाउनबाजेसँग सम्बद्ध छैनन्। तस्बिर काटछाँट गरिएका छन्।")}</p>
        <ul className="mt-3 grid gap-1.5">
          {Object.values(photos).map((p) => <li key={p.page}><a className="link" href={p.page}>{p.alt[lang]}</a> {p.by}, <a className="link" href={p.deed}>{p.license}</a></li>)}
        </ul>
      </section>
    </>
  );
}
