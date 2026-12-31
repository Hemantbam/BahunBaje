import { PreviewForm } from "@/components/PreviewForm";
import { PageTitle } from "@/components/ui";
import { T } from "@/lib/i18n";
import { getI18n, pageMeta } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("Contact us", "सम्पर्क"), T("Ask a question, request a quotation, or report a problem.", "प्रश्न, मूल्य अनुरोध वा समस्या।"));

export default async function Contact() {
  const { t } = await getI18n();
  return (
    <>
      <PageTitle title={t("Contact us", "सम्पर्क गर्नुहोस्")} seed="contact">{t("Ask about a ceremony, request a quotation, or tell us about a problem with a booking.", "अनुष्ठानबारे सोध्नुहोस्, मूल्य माग्नुहोस् वा बुकिङको समस्या बताउनुहोस्।")}</PageTitle>
      <div className="wrap max-w-2xl! py-12">
        <PreviewForm
          action={t("Send message", "सन्देश पठाउनुहोस्")}
          fields={[
            { name: "topic", label: t("What is it about?", "विषय"), options: [t("A ceremony or quotation", "अनुष्ठान वा मूल्य"), t("A problem with a booking", "बुकिङको समस्या"), t("Something else", "अन्य")] },
            { name: "name", label: t("Your name", "तपाईंको नाम"), autoComplete: "name" },
            { name: "email", label: t("Email", "इमेल"), type: "email", autoComplete: "email" },
            { name: "message", label: t("Message", "सन्देश"), type: "textarea" },
          ]}
        />
      </div>
    </>
  );
}
