import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Kundali } from "@/components/Kundali";
import { Price } from "@/components/Price";
import { Samagri } from "@/components/Samagri";
import { JsonLd, Photo, ProviderCard } from "@/components/ui";
import { WorldClock } from "@/components/WorldClock";
import { consultations, festivals, months, priests, rituals } from "@/lib/data";
import { number } from "@/lib/i18n";
import { getI18n } from "@/lib/server-i18n";
import { SITE } from "@/lib/site";

const lifeStages = ["nwaran", "pasni", "bratabandha", "bibaha", "shraddha"];
const mainFestivals = ["Maha Shivaratri", "Janai Purnima", "Vijaya Dashami", "Lakshmi Puja", "Saraswati Puja"];

export default async function Home() {
  const { t, lang } = await getI18n();
  const life = lifeStages.map((slug) => rituals.find((r) => r.slug === slug)!);
  const pujas = rituals.filter((r) => r.group !== "life");

  return (
    <>
      <JsonLd data={{ "@graph": [
        { "@type": "Organization", "@id": `${SITE}/#org`, name: "BaunBaje", alternateName: "बाउनबाजे", url: SITE, logo: `${SITE}/brand/icon-512.png` },
        { "@type": "WebSite", name: "BaunBaje", alternateName: "बाउनबाजे", url: SITE, inLanguage: ["en", "ne"], publisher: { "@id": `${SITE}/#org` } },
      ] }} />
      <Hero />

      <section className="grid bg-maroon text-cream lg:grid-cols-[1.25fr_1fr]">
        <Photo name="sacred-fire" sizes="(min-width: 64rem) 56vw, 100vw" className="min-h-80 lg:min-h-[38rem]" />
        <div className="flex flex-col justify-center px-5 py-14 sm:px-12 lg:px-16">
          <h2 className="max-w-[14ch] text-title">{t("Someone who knows the mantras, and your family.", "मन्त्र जान्ने, र तपाईंको परिवार चिन्ने।")}</h2>
          <p className="mt-5 max-w-[46ch] text-lg text-cream/90">
            {t(
              "Families used to have one priest for generations. When you move city or country, that thread breaks. BaunBaje helps you find a priest whose training is checked, whose customs match yours, and whose price you know before you ask.",
              "पहिले पुस्तौँसम्म एउटै पुरोहित हुन्थे। सहर वा देश बदल्दा त्यो सम्बन्ध टुट्छ। बाउनबाजेले शिक्षा जाँचिएका, तपाईंकै परम्परा मान्ने र मूल्य पहिल्यै थाहा हुने पण्डित भेटाइदिन्छ।",
            )}
          </p>
        </div>
      </section>

      <section className="overflow-hidden py-20 md:py-28">
        <div className="wrap">
          <h2 className="max-w-[16ch] text-title">{t("The rituals that mark a life", "जीवनका कोसेढुङ्गा, संस्कारसँगै")}</h2>
        </div>
        <div tabIndex={0} role="region" aria-label={t("Rituals through a life", "जीवनका संस्कार")} className="mt-10 overflow-x-auto pb-4">
          <ol className="relative mx-auto grid w-max grid-cols-5 px-5 xl:w-[78rem] xl:px-0">
            {life.map((r, i) => (
              <li key={r.slug} className="relative w-64 pr-8 xl:w-auto">
                <p className="font-display text-xl font-semibold text-maroon">{t(r.stage!)}</p>
                {/* The thread: one line through five knots. */}
                <svg viewBox="0 0 250 40" preserveAspectRatio="none" aria-hidden className="my-3 h-10 w-[calc(100%+2rem)] overflow-visible text-saffron">
                  <path d={i === 4 ? "M0 20C40 6 70 34 110 20" : "M0 20C40 6 70 34 125 20S210 6 250 20"} fill="none" stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                  <ellipse cx="8" cy="19" rx="8" ry="8" fill="var(--color-maroon)" />
                </svg>
                <h3 className="text-2xl"><Link href={`/${lang}/rituals/${r.slug}`} className="after:absolute after:inset-0 hover:text-maroon">{t(r.name)}</Link></h3>
                <p className="mt-2 max-w-[26ch]">{t(r.summary)}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="wrap mt-16 md:mt-20">
          <h2 className="text-head">{t("And the pujas in between", "र बीचबीचका पूजाहरू")}</h2>
          <ul className="mt-5 border-t border-line">
            {pujas.map((r) => (
              <li key={r.slug} className="group relative grid gap-x-8 border-b border-line py-3.5 hover:bg-sand sm:grid-cols-[17rem_1fr_auto] sm:items-baseline">
                <h3 className="text-xl"><Link href={`/${lang}/rituals/${r.slug}`} className="after:absolute after:inset-0">{t(r.name)}</Link></h3>
                <p className="text-soft">{t(r.summary)}</p>
                <p>{t("From", "सुरु")} <Price npr={r.cost[0]} /></p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-line bg-sand py-20 md:py-28">
        <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <h2 className="text-title">{t("Find an experienced priest", "अनुभवी पण्डित खोज्नुहोस्")}</h2>
            <p className="mt-4 text-lg">{t("Before a profile goes live we check identity, check certificates, and have a senior priest hold an interview. Each profile shows which checks are complete.", "प्रोफाइल देखाउनुअघि परिचय, प्रमाणपत्र र वरिष्ठ पण्डितसँगको अन्तर्वार्ता जाँचिन्छ। कुन जाँच पूरा भयो, प्रोफाइलमै देखिन्छ।")}</p>
            <form action={`/${lang}/priests`} className="mt-6 flex flex-wrap items-end gap-3">
              <label className="field min-w-52 grow">
                {t("What do you need a priest for?", "केका लागि पण्डित चाहियो?")}
                <select name="ritual">{rituals.map((r) => <option key={r.slug} value={r.slug}>{t(r.name)}</option>)}</select>
              </label>
              <button className="btn btn-primary">{t("Show priests", "पण्डित देखाउनुहोस्")}</button>
            </form>
          </div>
          <div>
            {priests.slice(0, 3).map((p) => <ProviderCard key={p.slug} provider={p} base="priests" line={p.bio} />)}
            <Link href={`/${lang}/priests`} className="link">{t("See all priests", "सबै पण्डित हेर्नुहोस्")}</Link>
          </div>
        </div>
      </section>

      <section className="wrap py-20 md:py-28">
        <h2 className="text-title">{t("How BaunBaje works", "बाउनबाजे कसरी चल्छ")}</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {[
            [t("Choose the ritual and the priest", "पूजा र पण्डित रोज्नुहोस्"), t("Compare experience, language and price. Pick a date the priest works.", "अनुभव, भाषा र मूल्य तुलना गर्नुहोस्। उपलब्ध मिति रोज्नुहोस्।")],
            [t("Get ready together", "सँगै तयारी गर्नुहोस्"), t("Work through the samagri list yourself, or ask the priest to bring everything.", "सूचीअनुसार सामग्री मिलाउनुहोस्, वा पण्डितजीलाई नै ल्याउन भन्नुहोस्।")],
            [t("Hold the ceremony", "पूजा सम्पन्न गर्नुहोस्"), t("At home or by video. Follow the booking’s status from request to review.", "घरमा वा भिडियोमार्फत। अनुरोधदेखि समीक्षासम्म अवस्था हेर्न सकिन्छ।")],
          ].map(([title, text], i) => (
            <li key={title} className="flex gap-5">
              <span aria-hidden className="font-display text-7xl leading-[0.8] font-semibold text-saffron">{number(i + 1, lang)}</span>
              <div><h3 className="text-2xl">{title}</h3><p className="mt-2 max-w-[36ch]">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid bg-night text-cream lg:grid-cols-2">
        <div className="order-2 flex flex-col justify-center px-5 py-14 sm:px-12 lg:order-1 lg:py-24 lg:pl-[max(1.25rem,calc((100vw-78rem)/2))]">
          <h2 className="max-w-[15ch] text-title">{t("Sit for the same puja, in different time zones", "फरक समयक्षेत्रबाट एउटै पूजामा")}</h2>
          <p className="mt-4 mb-8 max-w-[48ch] text-lg text-cream/90">{t("A priest in Nepal leads by video while family joins from wherever they are. Move the slider to find an hour that suits everyone.", "नेपालका पण्डितले भिडियोमार्फत पूजा गराउनुहुन्छ, परिवार जहाँबाट पनि जोडिन्छ। सबैलाई मिल्ने समय खोज्नुहोस्।")}</p>
          <div className="max-w-md"><WorldClock /></div>
          <Link href={`/${lang}/live-puja`} className="btn btn-primary mt-8 self-start">{t("How online puja works", "अनलाइन पूजा कसरी हुन्छ")}</Link>
        </div>
        <Photo name="pashupatinath" sizes="(min-width: 64rem) 50vw, 100vw" className="order-1 min-h-[26rem] lg:order-2 lg:min-h-[44rem]" />
      </section>

      <section className="wrap py-20 md:py-28">
        <h2 className="max-w-[18ch] text-title">{t("Fill the thali before the priest arrives", "पण्डितजी आउनुअघि थाली भर्नुहोस्")}</h2>
        <p className="mt-4 mb-10 max-w-[56ch] text-lg">{t("Every ritual has its own checklist with quantities and a running cost. This one is for Satyanarayan Puja.", "हरेक पूजाको परिमाण र खर्चसहितको आफ्नै सूची छ। यो सत्यनारायण पूजाको हो।")}</p>
        <Samagri initial="satyanarayan-puja" />
      </section>

      <section className="border-y border-line bg-sand py-20 md:py-28">
        <div className="wrap grid items-center gap-x-20 gap-y-10 md:grid-cols-[1fr_1.4fr]">
          <Kundali className="mx-auto w-full max-w-sm text-maroon" />
          <div>
            <h2 className="text-title">{t("Astrology & Kundali", "ज्योतिष र कुण्डली")}</h2>
            <dl className="mt-6">
              {Object.entries(consultations).map(([id, c]) => (
                <div key={id} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[14rem_1fr]">
                  <dt className="font-display text-xl font-semibold">{t(c.name)}</dt><dd>{t(c.about)}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/${lang}/astrology`} className="btn btn-dark mt-7">{t("Meet the astrologers", "ज्योतिषहरू हेर्नुहोस्")}</Link>
          </div>
        </div>
      </section>

      <section className="wrap py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-[16ch] text-title">{t("Festivals through the year", "वर्षभरिका चाडपर्व")}</h2>
          <Link href={`/${lang}/calendar`} className="link">{t("Open the calendar", "पात्रो खोल्नुहोस्")}</Link>
        </div>
        <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {festivals.filter((f) => mainFestivals.includes(f.name.en)).map((f) => (
            <li key={f.name.en}>
              <p className="border-b-2 border-saffron pb-1 font-display text-lg text-maroon">{t(months[f.month])}</p>
              <h3 className="mt-3 text-xl">{t(f.name)}</h3>
              <p className="mt-1">{t(f.about)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid bg-maroon text-cream lg:grid-cols-2">
        <Photo name="havan" sizes="(min-width: 64rem) 50vw, 100vw" className="min-h-80 lg:min-h-[32rem]" />
        <div className="flex flex-col justify-center px-5 py-14 sm:px-12 lg:px-16">
          <h2 className="max-w-[15ch] text-title">{t("Are you a priest? Let families find you.", "तपाईं पण्डित हुनुहुन्छ? यजमानले तपाईंलाई भेटून्।")}</h2>
          <p className="mt-4 max-w-[46ch] text-lg text-cream/90">{t("Set your own prices, days and areas. Accept only the requests that suit you.", "मूल्य, दिन र क्षेत्र आफैँ तोक्नुहोस्। मिल्ने अनुरोध मात्र स्वीकार्नुहोस्।")}</p>
          <Link href={`/${lang}/become-a-priest`} className="btn btn-primary mt-7 self-start">{t("Become a verified priest", "प्रमाणित पण्डित बन्नुहोस्")}</Link>
        </div>
      </section>

      <section className="wrap py-20 md:py-28">
        <h2 className="text-title">{t("What families will say here", "परिवारका अनुभव")}</h2>
        <p className="mt-3 text-soft">{t("Sample reviews, shown until real customers leave their own.", "वास्तविक ग्राहकको समीक्षा नआएसम्म देखाइएका नमुना।")}</p>
        <div className="mt-8 grid gap-10 md:grid-cols-3">
          {[priests[0], priests[3], priests[1]].map((p) => (
            <figure key={p.slug}>
              <blockquote className="font-display text-2xl leading-snug">{t(p.reviews[0].text)}</blockquote>
              <figcaption className="mt-3 text-soft">{t("About", "विषय:")} <Link className="link" href={`/${lang}/priests/${p.slug}`}>{t(p.name)}</Link></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-sand py-20 md:py-28">
        <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.7fr]">
          <h2 className="text-title">{t("Questions families ask", "धेरै सोधिने प्रश्न")}</h2>
          <div>
            {[
              [t("How are priests verified?", "पण्डितको प्रमाणीकरण कसरी हुन्छ?"), t("In three steps: government ID, education certificates, and an interview with a senior priest. The profile lists which steps are complete, so “partly verified” never hides behind a badge.", "तीन चरणमा: सरकारी परिचयपत्र, शैक्षिक प्रमाणपत्र र वरिष्ठ पण्डितसँग अन्तर्वार्ता। कुन चरण पूरा भयो, प्रोफाइलमै देखिन्छ।")],
              [t("My family’s customs are different. Will the list still work?", "हाम्रो कुलपरम्परा फरक छ। सूची मिल्छ?"), t("Each list says whose practice it follows. You can remove items, add your own, and confirm the final version with your priest.", "हरेक सूचीमा कुन परम्पराको हो भनी लेखिएको छ। हटाउन, थप्न र पण्डितजीसँग मिलाउन सकिन्छ।")],
              [t("Can every ritual be held online?", "सबै पूजा अनलाइन हुन्छ?"), t("No. Weddings, bratabandhas and griha pravesh need the priest beside you. Rituals that work by video say so on their page.", "हुँदैन। विवाह, व्रतबन्ध र गृहप्रवेशमा पण्डित साथमै चाहिन्छ। अनलाइन मिल्नेमा त्यहीँ उल्लेख छ।")],
              [t("Can I pay from outside Nepal?", "विदेशबाट भुक्तानी गर्न मिल्छ?"), t("Payment is not open yet. You can already view prices in USD, AUD, GBP and INR from the bottom of any page.", "भुक्तानी अझै खुलेको छैन। मूल्य भने USD, AUD, GBP र INR मा पृष्ठको तलबाट हेर्न सकिन्छ।")],
              [t("What if I need to change the date?", "मिति बदल्नुपरे?"), t("Open My bookings and choose Change date. You will only be offered days the priest works.", "मेरा बुकिङमा गएर मिति बदल्नुहोस्। पण्डितजी उपलब्ध दिन मात्र स्वीकार हुन्छ।")],
            ].map(([question, answer]) => (
              <details key={question} className="group border-b border-line">
                <summary className="flex list-none items-center justify-between gap-6 py-4 font-display text-xl font-semibold [&::-webkit-details-marker]:hidden">
                  {question}
                  <svg viewBox="0 0 20 20" aria-hidden className="size-5 shrink-0 text-maroon" stroke="currentColor" strokeWidth="2.5"><path d="M2 10h16" /><path d="M10 2v16" className="group-open:hidden" /></svg>
                </summary>
                <p className="max-w-[62ch] pb-5">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
