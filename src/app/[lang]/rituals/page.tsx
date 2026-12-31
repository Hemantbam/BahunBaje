import Link from "next/link";
import { Price } from "@/components/Price";
import { PageTitle, Rekhi } from "@/components/ui";
import { groups, rituals, type Ritual } from "@/lib/data";
import { number, T } from "@/lib/i18n";
import { getI18n, pageMeta } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("Puja & rituals", "पूजा र संस्कार"), T("What each Hindu ritual means, how long it takes, what it costs and what to prepare.", "हरेक पूजाको अर्थ, समय, खर्च र तयारी।"));

export default async function Rituals() {
  const { t, lang } = await getI18n();
  return (
    <>
      <PageTitle title={t("Puja & rituals", "पूजा र संस्कार")} seed="rituals">{t("What each one means, how long it takes, what it costs, and what to have ready.", "हरेकको अर्थ, लाग्ने समय, खर्च र तयारी।")}</PageTitle>
      <div className="wrap py-14">
        {(Object.keys(groups) as Ritual["group"][]).map((group) => (
          <section key={group} className="mb-16 last:mb-6">
            <h2 className="text-head text-maroon">{t(groups[group])}</h2>
            <ul className="mt-5 grid gap-x-12 md:grid-cols-2">
              {rituals.filter((r) => r.group === group).map((r) => (
                <li key={r.slug} className="relative grid grid-cols-[5rem_1fr] gap-5 border-t border-line py-6">
                  <Rekhi seed={r.slug} tone="dark" className="text-maroon" />
                  <div>
                    <h3 className="text-2xl"><Link href={`/${lang}/rituals/${r.slug}`} className="after:absolute after:inset-0 hover:text-maroon">{t(r.name)}</Link></h3>
                    <p className="mt-1">{t(r.summary)}</p>
                    <p className="mt-2 text-soft">
                      <Price npr={r.cost[0]} to={r.cost[1]} />, {number(r.hours[0], lang)}–{number(r.hours[1], lang)} {t("hours", "घण्टा")}{r.online && <>, {t("also online", "अनलाइन पनि")}</>}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="border-t border-line pt-6 text-lg">{t("Looking for another ceremony? ", "अर्को कुनै अनुष्ठान खोज्दै हुनुहुन्छ? ")}<Link className="link" href={`/${lang}/contact`}>{t("Tell us what you need", "हामीलाई भन्नुहोस्")}</Link></p>
      </div>
    </>
  );
}
