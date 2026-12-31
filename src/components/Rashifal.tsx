"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/lib/client";
import type { Planet } from "@/lib/rashifal";

type Reading = {
  id: string;
  name: string;
  sign: string;
  syllables: string;
  glyph: string;
  good: boolean;
  summary: string;
  paragraphs: { from: string; text: string }[];
  areas: { name: string; text: string }[];
  facts: [string, string][];
};
type Props = {
  title: string;
  when: string;
  periods: { href: string; name: string; current: boolean }[];
  readings: Reading[];
  planets: { id: Planet; name: string; longitude: number; active: boolean }[];
};
type Wheel = { select: (index: number) => void; dispose: () => void };

const Glyph = ({ d, className }: { d: string; className: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

// The chosen rashi lives in the address, so it can be shared and survives a change of period.
const watchHash = (onChange: () => void) => {
  addEventListener("hashchange", onChange);
  return () => removeEventListener("hashchange", onChange);
};

export function Rashifal({ title, when, periods, readings, planets }: Props) {
  const { t } = useI18n();
  const hash = useSyncExternalStore(watchHash, () => location.hash.slice(1), () => "");
  const selected = Math.max(0, readings.findIndex((r) => r.id === hash));
  const now = readings[selected];
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const rows = useRef<(HTMLDetailsElement | null)[]>([]);
  const wheel = useRef<Wheel | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let cancelled = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = Math.max(0, readings.findIndex((r) => r.id === location.hash.slice(1)));
    // The rashi names are painted onto the wheel, so the font has to be in first.
    Promise.all([import("@/three/rashi-wheel"), document.fonts.ready])
      .then(([{ createWheel }]) => {
        if (cancelled || !canvas.current) return;
        wheel.current = createWheel(canvas.current, { rashis: readings, planets, selected: start, still, labels: () => labels.current, onPick: (i) => location.replace(`#${readings[i].id}`) });
        setState("ready");
      })
      .catch(() => {
        // No WebGL: the rashi buttons and readings work on their own.
        if (!cancelled) setState("failed");
      });
    return () => {
      cancelled = true;
      wheel.current?.dispose();
      wheel.current = null;
    };
  }, [readings, planets]);

  useEffect(() => wheel.current?.select(selected), [selected, state]);

  const openFull = () => {
    const row = rows.current[selected]!;
    row.open = true;
    row.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    row.querySelector("summary")!.focus({ preventScroll: true });
  };

  return (
    <>
      <section className="overflow-hidden bg-night text-cream">
        <div className="wrap grid gap-x-10 pt-8 pb-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr_auto]">
          <div>
            <h1 className="text-head text-gold">{title}</h1>
            <p className="mt-1 text-cream/85">{when}</p>
            <nav aria-label={t("Period", "अवधि")} className="mt-4 flex flex-wrap gap-x-5">
              {periods.map((p) => (
                <Link key={p.href} href={`${p.href}#${now.id}`} scroll={false} aria-current={p.current ? "page" : undefined} className="py-2 text-lg decoration-saffron decoration-2 underline-offset-8 hover:underline aria-[current]:font-semibold aria-[current]:underline">{p.name}</Link>
              ))}
            </nav>
          </div>

          {state !== "failed" && (
            <div className="relative -mx-5 aspect-[1.12] max-h-[36rem] w-[calc(100%+2.5rem)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:w-full">
              <canvas ref={canvas} aria-hidden className={`absolute inset-0 size-full cursor-grab touch-pan-y transition-opacity duration-700 active:cursor-grabbing ${state === "ready" ? "" : "opacity-0"}`} />
              <ul aria-hidden className={`pointer-events-none ${state === "ready" ? "" : "invisible"}`}>
                {planets.filter((p) => p.active).map((p, i) => (
                  <li key={p.id} ref={(el) => { labels.current[i] = el; }} className="absolute top-0 left-0 w-0">
                    <span className="block w-max -translate-x-1/2 -translate-y-[1.9rem] rounded bg-night/85 px-1.5 text-sm leading-snug">{p.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div aria-live="polite" className="self-center lg:row-start-2">
            <h2 className="text-hero">{now.name}</h2>
            <p className="mt-1 text-cream/85">{now.sign && `${now.sign}, `}{now.good ? t("a favourable time", "शुभ समय") : t("a time for care", "सावधानीको समय")}</p>
            <p className="mt-4 max-w-[32ch] text-2xl leading-snug">{now.summary}</p>
            <button type="button" onClick={openFull} className="btn btn-primary mt-6">{t("Read the full rashifal", "पूरा राशिफल पढ्नुहोस्")}</button>
          </div>

          <nav aria-label={t("Choose your rashi", "आफ्नो राशि छान्नुहोस्")} className="mt-8 lg:col-span-2">
            <ul className="grid grid-cols-4 gap-1 sm:grid-cols-6 lg:grid-cols-12">
              {readings.map((r, i) => (
                <li key={r.id}>
                  <a href={`#${r.id}`} aria-current={i === selected ? "true" : undefined} className="grid justify-items-center gap-1 rounded py-2.5 hover:bg-cream/10 aria-[current]:bg-saffron aria-[current]:text-night">
                    <Glyph d={r.glyph} className="size-7" />
                    {r.name}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-[70ch] text-cream/85">{t("Choose your birth-Moon rashi, not your Western sun sign. Not sure? Match the first syllable of your birth name:", "जन्मकालीन चन्द्र राशि छान्नुहोस्। थाहा छैन? न्वारानको नामको पहिलो अक्षर मिलाउनुहोस्:")} {now.name}, <span lang="ne">{now.syllables}</span></p>
          </nav>
        </div>
      </section>

      <section className="wrap py-12 md:py-16">
        <h2 className="text-title">{t("All twelve rashis", "बाह्रै राशि")}</h2>
        <div className="mt-6 border-b border-line">
          {readings.map((r, i) => (
            <details key={r.id} id={`full-${r.id}`} ref={(el) => { rows.current[i] = el; }} className="group border-t border-line">
              <summary className="grid list-none grid-cols-[2.5rem_1fr_1.5rem] items-center gap-x-4 py-4 hover:text-maroon md:grid-cols-[2.5rem_9rem_1fr_1.5rem] [&::-webkit-details-marker]:hidden">
                <Glyph d={r.glyph} className="size-9 text-maroon" />
                <span className="font-display text-xl font-semibold">{r.name}</span>
                <span className="max-md:col-start-2 max-md:row-start-2">{r.summary}</span>
                <svg viewBox="0 0 24 24" aria-hidden className="size-6 transition-transform group-open:rotate-180 max-md:col-start-3 max-md:row-start-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
              </summary>
              <div className="grid gap-x-14 gap-y-8 pt-2 pb-10 md:pl-14 lg:grid-cols-2">
                <div className="grid max-w-[65ch] content-start gap-5">
                  {r.paragraphs.map((p) => (
                    <div key={p.from}>
                      <p className="text-lg">{p.text}</p>
                      <p className="mt-1 text-sm text-soft">{p.from}</p>
                    </div>
                  ))}
                </div>
                <dl className="grid max-w-[65ch] content-start gap-4">
                  {r.areas.map((a) => (
                    <div key={a.name}><dt className="font-display text-lg font-semibold text-maroon">{a.name}</dt><dd>{a.text}</dd></div>
                  ))}
                </dl>
                <dl className="flex flex-wrap gap-x-8 gap-y-2 rounded bg-sand px-5 py-3 lg:col-span-2">
                  {r.facts.map(([name, value]) => <div key={name} className="flex gap-2"><dt className="text-soft">{name}</dt><dd className="font-semibold">{value}</dd></div>)}
                </dl>
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
