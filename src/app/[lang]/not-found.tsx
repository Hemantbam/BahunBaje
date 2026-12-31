import Link from "next/link";
import { LogoMotion } from "@/components/LogoMotion";
import { getI18n } from "@/lib/server-i18n";

export default async function NotFound() {
  const { t, lang } = await getI18n();
  return (
    <div className="wrap py-20">
      <LogoMotion className="mb-8 w-40" />
      <h1 className="text-title">{t("This page does not exist.", "यो पृष्ठ छैन।")}</h1>
      <p className="mt-4 text-lg">{t("The link may be old. Try one of these.", "लिङ्क पुरानो हुन सक्छ। यीमध्ये हेर्नुहोस्।")}</p>
      <div className="mt-6 flex gap-6">
        <Link className="link" href={`/${lang}/rituals`}>{t("Puja & rituals", "पूजा र संस्कार")}</Link>
        <Link className="link" href={`/${lang}/priests`}>{t("Find a priest", "पण्डित खोज्नुहोस्")}</Link>
      </div>
    </div>
  );
}
