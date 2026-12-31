import type { MetadataRoute } from "next";
import { rituals } from "@/lib/data";
import { langs } from "@/lib/i18n";
import { PERIODS } from "@/lib/rashifal";
import { SITE } from "@/lib/site";

/** Priest and astrologer profiles are samples, so they are left out here and marked noindex. Add them when they are real people. */
const paths = [
  "", "/priests", "/rituals", "/samagri", "/live-puja", "/astrology", "/calendar", "/about", "/contact", "/become-a-priest",
  ...rituals.map((r) => `/rituals/${r.slug}`),
  ...Object.keys(PERIODS).map((p) => (p === "daily" ? "/rashifal" : `/rashifal/${p}`)),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((path) => {
    const languages = { en: `${SITE}/en${path}`, ne: `${SITE}/ne${path}`, "x-default": `${SITE}/en${path}` };
    return langs.map((lang) => ({ url: languages[lang], alternates: { languages } }));
  });
}
