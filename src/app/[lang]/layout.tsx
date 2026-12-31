import type { Metadata } from "next";
import { Eczar, Martel, Mukta } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { langs } from "@/lib/i18n";
import { getI18n } from "@/lib/server-i18n";
import { SITE } from "@/lib/site";
import "./globals.css";

const eczar = Eczar({ variable: "--font-eczar", subsets: ["latin"] });
// Eczar splits conjuncts such as र्न and क्ष, so Nepali headings use Martel.
const martel = Martel({ variable: "--font-martel", subsets: ["devanagari"], weight: ["600", "800"] });
const mukta = Mukta({ variable: "--font-mukta", subsets: ["latin", "devanagari"], weight: ["400", "600", "700"] });

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return {
    metadataBase: new URL(SITE),
    // "./" is the page being shown, without its query. The other language is listed in the sitemap.
    alternates: { canonical: "./" },
    openGraph: { siteName: "BaunBaje", type: "website", locale: lang === "ne" ? "ne_NP" : "en_US", url: "./" },
    twitter: { card: "summary_large_image" },
    title: { default: t("BaunBaje: Book a Hindu Priest for Puja and Rituals in Nepal", "बाउनबाजे: पूजा र संस्कारका लागि पण्डित बुक गर्नुहोस्"), template: t("%s | BaunBaje", "%s | बाउनबाजे") },
    description: t("Find experienced Hindu priests, book rituals, and prepare your puja samagri, at home or online.", "अनुभवी पण्डित खोज्नुहोस्, पूजा बुक गर्नुहोस् र सामग्री मिलाउनुहोस्, घरमै वा अनलाइन।"),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const { lang } = await getI18n();
  return (
    <html lang={lang} className={`${eczar.variable} ${martel.variable} ${mukta.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        <Header />
        <main id="main" className="grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
