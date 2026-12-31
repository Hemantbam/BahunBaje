"use client";
import { NO_SLUGS, useI18n, useStored } from "@/lib/client";

export function SavePriest({ slug }: { slug: string }) {
  const { t } = useI18n();
  const [saved, save] = useStored("baunbaje.priests", NO_SLUGS);
  const on = saved.includes(slug);
  return (
    <button type="button" aria-pressed={on} className="btn btn-line text-maroon" onClick={() => save((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]))}>
      {on ? t("Saved", "सुरक्षित गरियो") : t("Save priest", "सुरक्षित गर्नुहोस्")}
    </button>
  );
}
