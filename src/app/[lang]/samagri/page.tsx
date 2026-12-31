import { Samagri } from "@/components/Samagri";
import { PageTitle } from "@/components/ui";
import { T } from "@/lib/i18n";
import { getI18n, pageMeta } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("Puja samagri guide", "पूजा सामग्री सूची"), T("Checklists with quantities and costs for every Hindu ritual.", "हरेक पूजाका लागि परिमाण र खर्चसहितको सूची।"));

export default async function SamagriPage() {
  const { t } = await getI18n();
  return (
    <>
      <PageTitle title={t("Puja samagri guide", "पूजा सामग्री सूची")} seed="samagri" photo="plate">{t("Choose a ritual and tick things off as you buy them. Your list stays on this device.", "पूजा रोज्नुहोस् र किन्दै चिन्ह लगाउनुहोस्। सूची यही यन्त्रमा रहन्छ।")}</PageTitle>
      <div className="wrap py-12"><Samagri initial="satyanarayan-puja" pick /></div>
    </>
  );
}
