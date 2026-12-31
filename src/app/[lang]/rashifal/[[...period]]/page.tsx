import type { Metadata } from "next";
import Link from "next/link";
import { Rashifal } from "@/components/Rashifal";
import { PageTitle } from "@/components/ui";
import { months } from "@/lib/data";
import { longDate } from "@/lib/dates";
import { digits, T } from "@/lib/i18n";
import { addDays, toBs } from "@/lib/patro";
import { fetchPositions, PERIODS, RASHIS, reading, readingDay, sky } from "@/lib/rashifal";
import { getI18n } from "@/lib/server-i18n";

// Rendered again each hour so the page arrives showing today.
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PERIODS).map((p) => ({ period: p === "daily" ? [] : [p] }));

type Props = PageProps<"/[lang]/rashifal/[[...period]]">;
const find = async ({ params }: Props) => (await params).period?.[0] ?? "daily";
const title = (period: string) => T(`${PERIODS[period].name.en} rashifal`, `${PERIODS[period].name.ne} राशिफल`);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t(title(await find(props))), description: t("Daily, weekly, monthly and yearly rashifal for all twelve rashis.", "बाह्रै राशिको दैनिक, साप्ताहिक, मासिक र वार्षिक राशिफल।") };
}

export default async function RashifalPage(props: Props) {
  const { t, lang } = await getI18n();
  const period = await find(props);
  const day = readingDay(period);
  const positions = await fetchPositions(day).catch((error) => {
    // Once built, throwing keeps the last good page up. During the build there is none, and an outage must not stop a release.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error(error);
    return null;
  });
  const { y, m, d } = toBs(day);
  const month = `${t(months[m])} ${digits(String(y), lang)}`;
  const when = {
    daily: `${longDate(day, lang)} (${t(months[m])} ${digits(`${d}, ${y}`, lang)})`,
    weekly: `${longDate(addDays(day, -3), lang)} – ${longDate(addDays(day, 3), lang)}`,
    monthly: month,
    yearly: t(`${y} BS`, `वि.सं. ${digits(String(y), lang)}`),
  }[period];

  const heading = t(title(period));
  const periods = Object.entries(PERIODS).map(([id, { name }]) => ({ href: `/${lang}/rashifal${id === "daily" ? "" : `/${id}`}`, name: t(name), current: id === period }));
  const readings = positions && RASHIS.map(({ id, name, sign, syllables, glyph }, i) => {
    const { good, summary, paragraphs, areas, lord } = reading(i, period, positions);
    return {
      id, syllables, glyph, good,
      name: t(name),
      sign: lang === "en" ? sign : "",
      summary: t(summary),
      paragraphs: paragraphs.map((p) => ({ text: t(p.text), from: `${p.planets.map((x) => t(x)).join(", ")}: ${t("house", "भाव")} ${digits(String(p.house), lang)} ${t("from your rashi", "(तपाईंको राशिबाट)")}` })),
      areas: areas.map((a) => ({ name: t(a.name), text: t(a.text) })),
      facts: [[t("Ruling planet", "राशि स्वामी"), t(lord.name)], [t("Good day", "शुभ बार"), t(lord.day)], [t("Good colour", "शुभ रङ"), t(lord.colour)]] as [string, string][],
    };
  });

  return (
    <>
      {readings ? (
        <Rashifal title={heading} when={when!} periods={periods} readings={readings} planets={sky(period, positions).map((p) => ({ ...p, name: t(p.name) }))} />
      ) : (
        <>
          <PageTitle seed="rashifal" title={heading} />
          <p role="status" className="wrap py-10">{t("The rashifal could not be loaded. Please come back in an hour.", "राशिफल लोड हुन सकेन। कृपया एक घण्टापछि फेरि हेर्नुहोस्।")}</p>
        </>
      )}
      <div className="wrap pb-14">
        <p>
          {t("This is a general reading for everyone of a rashi.", "यो एउटै राशिका सबैका लागि सामान्य फल हो।")}{" "}
          <Link href={`/${lang}/astrology`} className="link">{t("Ask an astrologer about your own kundali", "आफ्नै कुण्डलीबारे ज्योतिषसँग सोध्नुहोस्")}</Link>
        </p>
        <p className="mt-2 text-sm text-soft">{t("Planet positions:", "ग्रह स्थिति:")} <a href="https://freehoroscopeapi.com" className="link">Powered by FreeHoroscopeAPI</a></p>
      </div>
    </>
  );
}
