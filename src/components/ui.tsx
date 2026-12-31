import Image from "next/image";
import Link from "next/link";
import { checks, cities, type Provider } from "@/lib/data";
import { number, type Text } from "@/lib/i18n";
import { photo, type PhotoName } from "@/lib/photos";
import { rekhi, seedOf } from "@/lib/rekhi";
import { getI18n } from "@/lib/server-i18n";
import { Price } from "./Price";

/** Facts for search engines. Ratings stay out of it while the reviews are samples. */
export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />
);

export function Rekhi({ seed, className, tone = "light" }: { seed: string; className?: string; tone?: "light" | "dark" }) {
  const fills = { saffron: "var(--color-saffron)", maroon: tone === "light" ? "#b3262a" : "var(--color-maroon)" };
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden className={className} fill="none" stroke="currentColor" strokeLinejoin="round">
      {rekhi(seedOf(seed)).map(({ d, width, fill }, i) => (
        <path key={i} d={d} strokeWidth={width} fill={fill ? fills[fill] : "none"} fillOpacity={0.85} />
      ))}
    </svg>
  );
}

/** Sample people are fictional, so they carry a rekhi seal until real portraits are uploaded. */
export function Seal({ provider, className = "" }: { provider: Provider; className?: string }) {
  const initial = provider.name.ne.split(" ")[1][0];
  return (
    <div className={`relative grid aspect-square place-items-center overflow-hidden rounded-full bg-maroon text-cream ${className}`}>
      <Rekhi seed={provider.slug} className="absolute inset-[4%] opacity-80" />
      <span lang="ne" aria-hidden className="relative grid size-[38%] place-items-center rounded-full bg-maroon font-display text-[1.6em] leading-none font-semibold">
        {initial}
      </span>
    </div>
  );
}

export async function Rating({ value, count }: { value: number; count: number }) {
  const { t, lang } = await getI18n();
  return (
    <span className="whitespace-nowrap">
      <span aria-hidden className="text-saffron">★</span> <b>{number(value, lang)}</b>{" "}
      <span className="text-soft">
        ({number(count, lang)} {t("reviews", "समीक्षा")})
      </span>
    </span>
  );
}

export async function Verified({ provider }: { provider: Provider }) {
  const { t } = await getI18n();
  const full = provider.verified.length === Object.keys(checks).length;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon">
      <svg viewBox="0 0 20 20" aria-hidden className="size-4 fill-current">
        <path d="M10 0l2.4 2.2 3.2-.4.6 3.2 2.8 1.6L17.6 9.5 19 12.400l-2.8 1.6-.6 3.2-3.2-.4L10 20l-2.4-2.2-3.2.4-.6-3.200L1 13.4 2.4 10 1 6.6 3.8 5l.6-3.2 3.2.4z" />
        <path d="M5.8 10.200l2.8 2.8 5.4-5.8" fill="none" stroke="var(--color-cream)" strokeWidth="1.9" />
      </svg>
      {full ? t("Fully verified", "पूर्ण प्रमाणित") : t("Partly verified", "आंशिक प्रमाणित")}
    </span>
  );
}

export async function ProviderCard({ provider, base, line }: { provider: Provider; base: "priests" | "astrology"; line: Text }) {
  const { t, lang } = await getI18n();
  return (
    <article className="relative grid grid-cols-[5.5rem_1fr] gap-x-5 border-t border-line py-6 sm:grid-cols-[7rem_1fr]">
      <Seal provider={provider} className="w-full text-lg sm:text-xl" />
      <div>
        <h3 className="text-xl sm:text-2xl">
          <Link href={`/${lang}/${base}/${provider.slug}`} className="after:absolute after:inset-0 hover:text-maroon">
            {t(provider.name)}
          </Link>
        </h3>
        <p className="text-soft">
          {t(cities[provider.city])}, {number(provider.years, lang)} {t("years of practice", "वर्षको अनुभव")}
        </p>
        <p className="mt-1.5">{t(line)}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1">
          <Verified provider={provider} />
          <Rating value={provider.rating} count={provider.reviewCount} />
          <span>
            {t("From", "सुरु")} <b><Price npr={provider.from} /></b>
          </span>
        </div>
      </div>
    </article>
  );
}

export async function Photo({ name, className = "", sizes = "100vw", credit = true, loading }: { name: PhotoName; className?: string; sizes?: string; credit?: boolean; loading?: "eager" }) {
  const { t, lang } = await getI18n();
  const p = photo(name);
  return (
    <figure className={`relative overflow-hidden ${className}`}>
      <Image src={`/photos/${name}.jpg`} alt={p.alt[lang]} fill style={{ objectPosition: p.focus }} sizes={sizes} loading={loading} className="object-cover" />
      {credit && (
        <figcaption className="absolute right-0 bottom-0 bg-night/75 px-2.5 py-0.5 text-xs text-cream">
          <a href={p.page} className="hover:underline">{t("Photo:", "तस्बिर:")} {p.by}</a>, <a href={p.deed} className="hover:underline">{p.license}</a>
        </figcaption>
      )}
    </figure>
  );
}

export function PageTitle({ title, children, seed, photo: image }: { title: string; children?: React.ReactNode; seed: string; photo?: PhotoName }) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-sand">
      {image ? (
        <Photo name={image} sizes="50vw" className="absolute! inset-y-0 right-0 w-[42%] max-md:hidden" />
      ) : (
        <Rekhi seed={seed} tone="dark" className="absolute top-1/2 -right-24 w-[26rem] -translate-y-1/2 text-gold opacity-35 max-md:hidden" />
      )}
      <div className="wrap relative py-12 md:py-20">
        <h1 className={`text-title ${image ? "max-w-[12ch]" : "max-w-[18ch]"}`}>{title}</h1>
        {children && <div className="mt-4 max-w-[42ch] text-lg text-soft">{children}</div>}
      </div>
    </header>
  );
}
