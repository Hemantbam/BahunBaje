import type { Metadata } from "next";
import { Profile } from "@/components/Profile";
import { astrologers, consultations, type Consultation } from "@/lib/data";
import { number } from "@/lib/i18n";
import { getI18n, PRIVATE } from "@/lib/server-i18n";

export const dynamicParams = false;
export const generateStaticParams = () => astrologers.map(({ slug }) => ({ slug }));

type Props = PageProps<"/[lang]/astrology/[slug]">;
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return astrologers.find((a) => a.slug === slug)!;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { t } = await getI18n();
  const astrologer = await find(props);
  return { title: t(astrologer.name), description: t(astrologer.bio), ...PRIVATE };
}

export default async function AstrologerPage(props: Props) {
  const { t, lang } = await getI18n();
  const astrologer = await find(props);
  const services = (Object.entries(astrologer.offers) as [Consultation, number][]).map(([id, price]) => ({ id, name: consultations[id].name, price, online: true }));
  return (
    <Profile provider={astrologer} base="astrology" areas={[astrologer.city]} services={services}>
      <p className="mt-3">{t(`A consultation lasts about ${astrologer.minutes} minutes.`, `परामर्श करिब ${number(astrologer.minutes, lang)} मिनेटको हुन्छ।`)}</p>
    </Profile>
  );
}
