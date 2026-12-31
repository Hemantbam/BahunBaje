import type { Metadata } from "next";
import { Profile } from "@/components/Profile";
import { priests, rituals } from "@/lib/data";
import { getI18n, PRIVATE } from "@/lib/server-i18n";

export const dynamicParams = false;
export const generateStaticParams = () => priests.map(({ slug }) => ({ slug }));

type Props = PageProps<"/[lang]/priests/[slug]">;
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return priests.find((p) => p.slug === slug)!;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { t } = await getI18n();
  const priest = await find(props);
  return { title: t(priest.name), description: t(priest.bio), ...PRIVATE };
}

export default async function PriestPage(props: Props) {
  const priest = await find(props);
  const services = rituals
    .filter((r) => priest.rituals.includes(r.slug))
    .map((r) => ({ id: r.slug, name: r.name, price: Math.max(r.cost[0], priest.from), online: r.online }));
  return <Profile provider={priest} base="priests" areas={priest.areas} services={services} />;
}
