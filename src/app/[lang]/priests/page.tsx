import { Suspense } from "react";
import { PriestFilter } from "@/components/PriestFilter";
import { PageTitle, ProviderCard } from "@/components/ui";
import { priests } from "@/lib/data";
import { T } from "@/lib/i18n";
import { getI18n, pageMeta } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("Find a priest", "पण्डित खोज्नुहोस्"), T("Compare verified Hindu priests by ritual, location, language and experience.", "पूजा, स्थान, भाषा र अनुभवअनुसार प्रमाणित पण्डित खोज्नुहोस्।"));

export default async function Priests() {
  const { t } = await getI18n();
  const entries = priests.map((priest) => ({ priest, card: <ProviderCard provider={priest} base="priests" line={priest.bio} /> }));
  return (
    <>
      <PageTitle title={t("Find a priest", "पण्डित खोज्नुहोस्")} seed="priests">{t("Each profile shows training, languages, prices and which checks are complete.", "हरेक प्रोफाइलमा शिक्षा, भाषा, मूल्य र पूरा भएका जाँच देखिन्छन्।")}</PageTitle>
      <div className="wrap py-12">
        <Suspense fallback={entries.map((e) => <div key={e.priest.slug}>{e.card}</div>)}><PriestFilter entries={entries} /></Suspense>
      </div>
    </>
  );
}
