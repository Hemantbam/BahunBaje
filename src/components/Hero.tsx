"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/client";

type Altar = { lightAll: () => void; dispose: () => void };
const LAMPS = 8;

export function Hero() {
  const { t, lang } = useI18n();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const opening = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const altar = useRef<Altar | null>(null);
  const [lit, setLit] = useState(2);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let cancelled = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = () => {
      // React clears the ref just before this effect is cleaned up, so a last scroll or frame can find it empty.
      if (!section.current) return 0;
      const box = section.current.getBoundingClientRect();
      return Math.min(1, Math.max(0, -box.top / (box.height - innerHeight || 1)));
    };
    const onScroll = () => {
      const p = still ? 0 : progress();
      const [a, b] = [Math.min(1, Math.max(0, 1 - p / 0.28)), Math.min(1, Math.max(0, (p - 0.55) / 0.2))];
      for (const [el, o] of [[opening.current, a], [plan.current, b]] as const) {
        if (!el) continue;
        el.style.opacity = String(o);
        el.inert = o < 0.5;
      }
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    import("@/three/altar")
      .then(({ createAltar }) => {
        if (cancelled || !canvas.current) return;
        altar.current = createAltar(canvas.current, { progress, still, labels: () => labels.current, onLit: setLit });
        setState("ready");
      })
      .catch(() => {
        // No WebGL: the headline and links stand on their own over the clay colour.
        if (!cancelled) setState("failed");
      });
    return () => {
      cancelled = true;
      removeEventListener("scroll", onScroll);
      altar.current?.dispose();
      altar.current = null;
    };
  }, []);

  const parts = [
    [t("Kalash", "कलश"), t("Holds the water into which the deities are invited", "देवताको आवाहन गरिने जलपात्र")],
    [t("Diyo", "दियो"), t("Burns as witness until the puja ends", "पूजा नसकिएसम्म साक्षी बनेर बल्छ")],
    [t("Samagri", "सामग्री"), t("Rice, tika, supari and incense, in reach of the priest", "अक्षता, टीका, सुपारी र धूप")],
    [t("Prasad", "प्रसाद"), t("Fruit offered first, shared after", "पहिले चढाइने, पछि बाँडिने फलफूल")],
    [t("Rekhi", "रेखी"), t("Drawn by hand in rice flour", "पिठोले हातैले कोरिने")],
  ];

  return (
    <section ref={section} className={`relative bg-night text-cream ${state === "failed" ? "" : "h-[260svh] motion-reduce:h-auto"}`}>
      <div className="sticky top-[4.25rem] h-[calc(100svh-4.25rem)] min-h-[36rem] touch-pan-y overflow-hidden">
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 size-full transition-opacity duration-1000 ${state === "ready" ? "" : "opacity-0"}`} />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-night/85 via-night/20 to-transparent md:bg-linear-to-r md:from-night/80 md:via-night/30 md:via-30% md:to-55%" />

        <div ref={opening} className="wrap pointer-events-none absolute inset-0 flex flex-col pt-8 pb-6">
          {/* Auto margins centre the copy and keep the lamp button below it. The size follows the height too, so short windows fit. */}
          <h1 className="max-w-[11ch] text-[length:min(var(--text-hero),10svh)] md:mt-auto">{t("Bring Tradition Closer to Home.", "परम्परालाई घरको नजिक ल्याऔँ।")}</h1>
          <p className="mt-4 max-w-[44ch] text-lg text-cream/90 md:mt-6 md:text-xl">
            {t(
              "Find experienced Hindu priests, book sacred rituals, prepare your Puja Samagri, and connect with trusted spiritual experts – all in one place.",
              "अनुभवी पण्डित खोज्नुहोस्, पूजा र संस्कार बुक गर्नुहोस्, सामग्री मिलाउनुहोस् र भरपर्दा ज्योतिषसँग जोडिनुहोस् – सबै एकै ठाउँमा।",
            )}
          </p>
          <div className="pointer-events-auto mt-6 flex w-fit flex-wrap gap-3">
            <Link href={`/${lang}/priests`} className="btn btn-primary">{t("Find a Priest", "पण्डित खोज्नुहोस्")}</Link>
            <Link href={`/${lang}/rituals`} className="btn btn-line">{t("Explore Rituals", "संस्कारहरू हेर्नुहोस्")}</Link>
          </div>
          {state === "ready" && (
            <div className="pointer-events-auto mt-auto w-fit pt-4">
              <button type="button" onClick={() => altar.current?.lightAll()} disabled={lit === LAMPS} className="flex items-center gap-3 py-2 text-left disabled:cursor-default">
                <span aria-hidden className="flex gap-1">
                  {Array.from({ length: LAMPS }, (_, i) => (
                    <span key={i} className={`h-4 w-2 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] transition-colors duration-500 ${i < lit ? "bg-saffron" : "bg-cream/25"}`} />
                  ))}
                </span>
                <span aria-live="polite">
                  {lit === LAMPS
                    ? t("All eight lamps are lit. Shubham.", "आठै दियो बले। शुभम्।")
                    : <><span className="underline underline-offset-4">{t("Light the lamps", "दियो बाल्नुहोस्")}</span><span className="max-md:hidden">{t(", or carry the flame to each one", ", वा ज्योति आफैँ लैजानुहोस्")}</span></>}
                </span>
              </button>
            </div>
          )}
        </div>

        <div ref={plan} inert className="absolute inset-0 opacity-0 motion-reduce:hidden">
          <div className="wrap pointer-events-none relative z-10 pt-8 md:pt-[16vh]">
            <h2 className="max-w-[13ch] text-title">{t("Everything here has a purpose.", "यहाँको हरेक वस्तुको अर्थ छ।")}</h2>
            <p className="mt-4 max-w-[36ch] text-lg text-cream/90 max-md:hidden">
              {t("Your priest knows the reason for each piece. We give you the list, so nothing is missing on the day.", "हरेकको कारण पण्डितजीलाई थाहा छ। त्यस दिन केही नछुटोस् भनेर सूची हामी दिन्छौँ।")}
            </p>
            <Link href={`/${lang}/samagri`} className="btn btn-primary pointer-events-auto mt-5">{t("See the samagri lists", "सामग्री सूची हेर्नुहोस्")}</Link>
          </div>
          <ul className="pointer-events-none">
            {parts.map(([name, why], i) => (
              <li key={name} ref={(el) => { labels.current[i] = el; }} className="absolute top-0 left-0 w-0">
                <div className="w-max max-w-48 -translate-x-1/2 -translate-y-1/2 rounded bg-night/85 px-3 py-1.5 text-center leading-snug">
                  <b className="font-display text-lg">{name}</b>
                  <span className="block text-sm text-cream/85 max-md:hidden">{why}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
