"use client";
import { useState, useSyncExternalStore } from "react";
import { useI18n } from "@/lib/client";
import { today, weekday } from "@/lib/dates";
import { digits, number } from "@/lib/i18n";

const never = () => () => {};

export function WorldClock() {
  const { t, lang } = useI18n();
  const [hour, setHour] = useState(8);
  // Offsets depend on today's daylight saving rules, so times are worked out in the browser.
  const day = useSyncExternalStore(never, today, () => null);
  const moment = day && new Date(`${day}T${String(hour).padStart(2, "0")}:00:00+05:45`);
  const places: [string, string][] = [
    ["Australia/Sydney", t("Sydney", "सिड्नी")], ["Asia/Dubai", t("Dubai", "दुबई")], ["Europe/London", t("London", "लन्डन")],
    ["America/New_York", t("New York", "न्युयोर्क")], ["America/Los_Angeles", t("Los Angeles", "लस एन्जलस")],
  ];
  const show = (timeZone: string) => {
    if (!moment) return "–";
    const text = moment.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", weekday: "short", hour12: lang === "en", hourCycle: lang === "ne" ? "h23" : undefined, timeZone });
    const day = [0, 1, 2, 3, 4, 5, 6].find((d) => text.startsWith(weekday(d, "en")))!;
    return digits(text.replace(weekday(day, "en"), weekday(day, lang)), lang);
  };
  return (
    <div>
      <label className="block">
        <span className="font-display text-xl font-semibold">{t(`When it is ${hour}:00 in Kathmandu`, `काठमाडौँमा ${number(hour, lang)} बज्दा`)}</span>
        <input type="range" min={5} max={20} value={hour} onChange={(e) => setHour(+e.target.value)} className="mt-3 block h-8 w-full accent-saffron" />
      </label>
      <dl className="mt-3">
        {places.map(([zone, name]) => (
          <div key={zone} className="flex justify-between border-b border-current/20 py-2">
            <dt>{name}</dt>
            <dd className="font-semibold tabular-nums">{show(zone)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
