"use client";
import { useI18n, useStored } from "@/lib/client";
import { formatPrice, rates, type Currency } from "@/lib/money";

const DEFAULT: Currency = "NPR";
const useCurrency = () => useStored<Currency>("baunbaje.currency", DEFAULT);

export function Price({ npr, to }: { npr: number; to?: number }) {
  const { lang } = useI18n();
  const [currency] = useCurrency();
  const low = formatPrice(npr, currency, lang);
  return <span className="whitespace-nowrap">{to ? `${low} – ${formatPrice(to, currency, lang).replace("≈ ", "")}` : low}</span>;
}

export function CurrencySelect() {
  const { t } = useI18n();
  const [currency, setCurrency] = useCurrency();
  return (
    <label className="flex items-center gap-2">
      {t("Prices in", "मूल्य")}
      <select value={currency} onChange={(e) => setCurrency(() => e.target.value as Currency)} className="min-h-10 rounded border border-cream/40 bg-night px-2">
        {Object.keys(rates).map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
