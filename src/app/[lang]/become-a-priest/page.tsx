import { PreviewForm } from "@/components/PreviewForm";
import { PageTitle } from "@/components/ui";
import { cities } from "@/lib/data";
import { number, T } from "@/lib/i18n";
import { getI18n, pageMeta } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("Become a verified priest", "प्रमाणित पण्डित बन्नुहोस्"), T("Join BaunBaje as a priest and set your own prices, days and areas.", "पण्डितका रूपमा जोडिनुहोस्, मूल्य र समय आफैँ तोक्नुहोस्।"));

export default async function BecomeAPriest() {
  const { t, lang } = await getI18n();
  const steps = [
    [t("Apply", "आवेदन दिनुहोस्"), t("Tell us your training, experience and where you serve.", "शिक्षा, अनुभव र सेवा क्षेत्र बताउनुहोस्।")],
    [t("Show your documents", "कागजात देखाउनुहोस्"), t("Government ID and education certificates. They are used for checking only and never shown on your profile.", "सरकारी परिचयपत्र र शैक्षिक प्रमाणपत्र। जाँचका लागि मात्र, प्रोफाइलमा देखाइँदैन।")],
    [t("Meet a senior priest", "वरिष्ठ पण्डितसँग भेट"), t("A short interview about the rituals you perform. Gurukul training counts, with or without certificates.", "तपाईंले गराउने कर्मबारे छोटो अन्तर्वार्ता। प्रमाणपत्र नभए पनि गुरुकुल शिक्षा मान्य छ।")],
    [t("Open your calendar", "समय खोल्नुहोस्"), t("Set prices, days and areas, then accept the requests that suit you.", "मूल्य, दिन र क्षेत्र तोकेर मिल्ने अनुरोध स्वीकार्नुहोस्।")],
  ];
  return (
    <>
      <PageTitle title={t("Become a verified priest", "प्रमाणित पण्डित बन्नुहोस्")} seed="join">{t("Families in Nepal and abroad are looking for a priest they can trust.", "नेपाल र विदेशका परिवार भरपर्दा पण्डित खोजिरहेका छन्।")}</PageTitle>
      <div className="wrap grid gap-x-20 gap-y-14 py-14 lg:grid-cols-2">
        <ol>
          {steps.map(([title, text], i) => (
            <li key={title} className="flex gap-6 border-b border-line py-5"><span aria-hidden className="w-10 shrink-0 font-display text-5xl leading-none font-semibold text-saffron">{number(i + 1, lang)}</span><div><h2 className="text-xl">{title}</h2><p className="mt-1">{text}</p></div></li>
          ))}
        </ol>
        <div className="rounded-lg border border-line bg-white p-5 sm:p-8">
          <h2 className="mb-5 text-head">{t("Application", "आवेदन")}</h2>
          <PreviewForm
            action={t("Send application", "आवेदन पठाउनुहोस्")}
            fields={[
              { name: "name", label: t("Full name", "पूरा नाम"), autoComplete: "name" },
              { name: "phone", label: t("Phone", "फोन"), type: "tel", autoComplete: "tel" },
              { name: "city", label: t("Where you serve", "सेवा क्षेत्र"), options: Object.values(cities).map((c) => t(c)) },
              { name: "years", label: t("Years of practice", "अनुभव (वर्ष)"), type: "number" },
              { name: "education", label: t("Religious education", "धार्मिक शिक्षा"), hint: t("For example Shastri, Acharya, or gurukul training", "जस्तै शास्त्री, आचार्य वा गुरुकुल शिक्षा") },
            ]}
          />
        </div>
      </div>
    </>
  );
}
