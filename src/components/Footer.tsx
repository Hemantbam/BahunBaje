import Image from "next/image";
import Link from "next/link";
import { getI18n } from "@/lib/server-i18n";
import { CurrencySelect } from "./Price";

export async function Footer() {
  const { t, lang } = await getI18n();
  const columns: [string, [string, string][]][] = [
    [t("Book", "बुक गर्नुहोस्"), [["priests", t("Find a priest", "पण्डित खोज्नुहोस्")], ["rituals", t("Puja & rituals", "पूजा र संस्कार")], ["live-puja", t("Live puja", "अनलाइन पूजा")], ["astrology", t("Astrology", "ज्योतिष")]]],
    [t("Prepare", "तयारी"), [["samagri", t("Samagri lists", "सामग्री सूची")], ["calendar", t("Calendar", "पात्रो")], ["rashifal", t("Rashifal", "राशिफल")], ["dashboard", t("My bookings", "मेरा बुकिङ")]]],
    [t("BaunBaje", "बाउनबाजे"), [["about", t("About us", "हाम्रो बारेमा")], ["contact", t("Contact", "सम्पर्क")], ["become-a-priest", t("Become a priest", "पण्डितका रूपमा जोडिनुहोस्")]]],
  ];
  return (
    <footer className="bg-night text-cream">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Image src="/brand/logo.svg" alt="" width={88} height={88} className="mb-5" />
          <p className="font-display text-3xl font-semibold">{t("Your Rituals, Our Tradition.", "तपाईंको संस्कार, हाम्रो परम्परा।")}</p>
          <div className="mt-6"><CurrencySelect /></div>
          <p className="mt-2 max-w-[34ch] text-sm text-cream/75">{t("Prices outside NPR are approximate and use sample exchange rates.", "नेपाली रुपैयाँबाहेकका मूल्य नमुना विनिमय दरमा आधारित अनुमान हुन्।")}</p>
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-lg text-gold">{title}</h2>
            <ul className="mt-2">
              {links.map(([href, label]) => (
                <li key={href}><Link href={`/${lang}/${href}`} className="inline-block py-1 hover:underline">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="border-t border-cream/15 py-5 text-center text-sm text-cream/75">
        <span className="wrap block">{t("Preview build. The priests, prices and reviews shown are samples, and no booking is sent to anyone.", "यो पूर्वावलोकन हो। देखाइएका पण्डित, मूल्य र समीक्षा नमुना हुन्, र कुनै बुकिङ पठाइँदैन।")}</span>
      </p>
    </footer>
  );
}
