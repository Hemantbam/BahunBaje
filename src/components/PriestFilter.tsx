"use client";
import { useSearchParams } from "next/navigation";
import { useI18n } from "@/lib/client";
import { cities, languages, rituals, type Priest } from "@/lib/data";
import { number, type Text } from "@/lib/i18n";
import { today } from "@/lib/dates";

type Entry = { priest: Priest; card: React.ReactNode };

/** Filters live in the address, so a search can be shared or bookmarked. */
export function PriestFilter({ entries }: { entries: Entry[] }) {
  const { t, lang } = useI18n();
  const params = useSearchParams();
  const get = (key: string) => params.get(key) ?? "";
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  };

  const [ritual, city, language, date] = ["ritual", "city", "language", "date"].map(get);
  const years = +get("years") || 0;
  const online = get("online") === "1";
  const day = date ? new Date(`${date}T00:00:00Z`).getUTCDay() : NaN;
  const shown = entries.filter(({ priest: p }) =>
    (!ritual || p.rituals.includes(ritual)) &&
    (!city || p.areas.some((a) => a === city)) &&
    (!language || p.languages.some((l) => l === language)) &&
    (Number.isNaN(day) || p.days.includes(day)) &&
    p.years >= years && (!online || p.online),
  );

  const select = (key: string, label: string, any: string, options: [string, Text][]) => (
    <label className="field">
      {label}
      <select value={get(key)} onChange={(e) => set(key, e.target.value)}>
        <option value="">{any}</option>
        {options.map(([value, name]) => <option key={value} value={value}>{t(name)}</option>)}
      </select>
    </label>
  );

  return (
    <div className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[17rem_1fr]">
      <form role="search" aria-label={t("Filter priests", "पण्डित छान्नुहोस्")} onSubmit={(e) => e.preventDefault()} className="grid gap-4 sm:grid-cols-2 lg:sticky lg:top-24 lg:grid-cols-1">
        {select("ritual", t("Ritual", "पूजा वा संस्कार"), t("Any ritual", "जुनसुकै"), rituals.map((r) => [r.slug, r.name]))}
        {select("city", t("Location", "स्थान"), t("Anywhere", "जहाँ पनि"), Object.entries(cities))}
        {select("language", t("Language", "भाषा"), t("Any language", "जुनसुकै"), Object.entries(languages))}
        {select("years", t("Experience", "अनुभव"), t("Any experience", "जति पनि"), [["10", { en: "10 years or more", ne: "१० वर्ष वा बढी" }], ["20", { en: "20 years or more", ne: "२० वर्ष वा बढी" }]])}
        <label className="field">
          {t("Works on this date", "यो मितिमा उपलब्ध")}
          <input type="date" min={today()} suppressHydrationWarning value={date} onChange={(e) => set("date", e.target.value)} />
        </label>
        <label className="flex min-h-11 items-center gap-3 self-end font-semibold">
          <input type="checkbox" checked={online} onChange={(e) => set("online", e.target.checked ? "1" : "")} className="size-5 accent-maroon" />
          {t("Offers online puja", "अनलाइन पूजा गराउने")}
        </label>
      </form>
      <div>
        <p aria-live="polite" className="pb-4 text-soft">
          {t(`${shown.length} ${shown.length === 1 ? "priest" : "priests"}`, `${number(shown.length, lang)} जना पण्डित`)}
        </p>
        {shown.map(({ priest, card }) => <div key={priest.slug}>{card}</div>)}
        {shown.length === 0 && (
          <div className="border-t border-line py-10">
            <h2 className="text-head">{t("No priest matches all of these.", "यी सबै मिल्ने पण्डित भेटिएनन्।")}</h2>
            <p className="mt-2">{t("Try another date or location, or start over.", "अर्को मिति वा स्थान रोज्नुहोस्, वा फेरि सुरु गर्नुहोस्।")}</p>
            <button type="button" className="btn btn-dark mt-4" onClick={() => window.history.replaceState(null, "", window.location.pathname)}>{t("Clear filters", "फिल्टर हटाउनुहोस्")}</button>
          </div>
        )}
      </div>
    </div>
  );
}
