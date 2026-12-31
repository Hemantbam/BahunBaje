import Link from "next/link";
import { PreviewForm } from "@/components/PreviewForm";
import { LogoMotion } from "@/components/LogoMotion";
import { T } from "@/lib/i18n";
import { getI18n, pageMeta, PRIVATE } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("Log in or create an account", "लग इन वा नयाँ खाता"), T("Log in to manage bookings and saved priests.", "बुकिङ र सुरक्षित पण्डित हेर्न लग इन गर्नुहोस्।"), PRIVATE);

export default async function Login() {
  const { t, lang } = await getI18n();
  const email = { name: "email", label: t("Email", "इमेल"), type: "email", autoComplete: "email" };
  return (
    <div className="grid lg:grid-cols-[1fr_1.2fr]">
      <div className="grid place-items-center overflow-hidden bg-maroon p-12 text-cream max-lg:hidden"><LogoMotion className="w-full max-w-sm" /></div>
      <div className="mx-auto w-full max-w-xl px-5 py-14">
        <h1 className="text-title">{t("Log in", "लग इन")}</h1>
        <div className="mt-6">
          <PreviewForm action={t("Log in", "लग इन गर्नुहोस्")} fields={[email, { name: "password", label: t("Password", "पासवर्ड"), type: "password", autoComplete: "current-password" }]} />
        </div>
        <details className="mt-8 border-t border-line pt-6">
          <summary className="font-display text-2xl font-semibold">{t("Create an account", "नयाँ खाता खोल्नुहोस्")}</summary>
          <div className="mt-5">
            <PreviewForm
              action={t("Create account", "खाता खोल्नुहोस्")}
              fields={[{ name: "name", label: t("Full name", "पूरा नाम"), autoComplete: "name" }, email, { name: "new-password", label: t("Password", "पासवर्ड"), type: "password", autoComplete: "new-password", minLength: 8, hint: t("At least 8 characters", "कम्तीमा ८ अक्षर") }]}
            />
          </div>
        </details>
        <p className="mt-8">{t("Are you a priest? ", "पण्डित हुनुहुन्छ? ")}<Link className="link" href={`/${lang}/become-a-priest`}>{t("Apply here instead", "यहाँ आवेदन दिनुहोस्")}</Link></p>
      </div>
    </div>
  );
}
