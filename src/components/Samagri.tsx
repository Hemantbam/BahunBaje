"use client";
import { useEffect, useRef, useState } from "react";
import { useI18n, useStored } from "@/lib/client";
import { categories, item, rituals, type Model } from "@/lib/data";
import { number } from "@/lib/i18n";
import { Price } from "./Price";

type Saved = { done: string[]; hidden: string[]; added: string[] };
const EMPTY: Saved = { done: [], hidden: [], added: [] };
const parse = (models: string) => new Set(models.split(",") as Model[]);
const without = (list: string[], id: string) => list.filter((x) => x !== id);

/** The checklist for one ritual. With `pick`, the visitor can switch ritual. */
export function Samagri({ initial, pick = false }: { initial: string; pick?: boolean }) {
  const { t, lang } = useI18n();
  const [slug, setSlug] = useState(initial);
  const ritual = rituals.find((r) => r.slug === slug)!;
  const [saved, save] = useStored(`baunbaje.samagri.${slug}`, EMPTY);
  const [draft, setDraft] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<{ set: (m: Set<Model>) => void; dispose: () => void } | null>(null);
  const [has3d, setHas3d] = useState(true);

  const lines = ritual.samagri.filter(([id]) => !saved.hidden.includes(id));
  const done = lines.filter(([id]) => saved.done.includes(id));
  const total = lines.reduce((sum, [id]) => sum + item(id).cost, 0);
  const count = lines.length + saved.added.length;
  const ticked = done.length + saved.added.filter((a) => saved.done.includes(`+${a}`)).length;

  // A string, so the effect below only runs when the set of models really changes.
  const models = done.flatMap(([id]) => item(id).model ?? []).join();
  const latest = useRef(models);
  useEffect(() => {
    latest.current = models;
    scene.current?.set(parse(models));
  }, [models]);
  useEffect(() => {
    let cancelled = false;
    import("@/three/thali-scene")
      .then(({ createThali }) => {
        if (cancelled || !canvas.current) return;
        scene.current = createThali(canvas.current, matchMedia("(prefers-reduced-motion: reduce)").matches);
        scene.current.set(parse(latest.current));
      })
      .catch(() => !cancelled && setHas3d(false));
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  const toggle = (id: string) => save((s) => ({ ...s, done: s.done.includes(id) ? without(s.done, id) : [...s.done, id] }));

  const row = (id: string, name: string, detail: string | null, remove: () => void) => (
    <li key={id} className="flex items-center gap-1 border-b border-line">
      <label className="flex min-h-12 grow items-center gap-3 py-1.5">
        <input type="checkbox" checked={saved.done.includes(id)} onChange={() => toggle(id)} className="size-5 shrink-0 accent-maroon" />
        <span className={saved.done.includes(id) ? "text-soft line-through" : ""}>{name}</span>
        {detail && <span className="ml-auto text-right text-soft">{detail}</span>}
      </label>
      <button type="button" onClick={remove} className="grid size-11 shrink-0 place-items-center text-xl text-soft hover:text-maroon" aria-label={`${t("Remove", "हटाउनुहोस्")}: ${name}`}>×</button>
    </li>
  );

  return (
    <div className="grid gap-x-14 gap-y-8 lg:grid-cols-2">
      <div className="lg:sticky lg:top-24 lg:self-start">
        {has3d && (
          <canvas ref={canvas} role="img" aria-label={t("A brass thali that fills as you tick items off", "सामग्री चिन्ह लगाउँदै जाँदा भरिने पित्तलको थाली")} className="aspect-square w-full cursor-grab touch-pan-y active:cursor-grabbing sm:aspect-[4/3]" />
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p aria-live="polite" className="font-display text-2xl font-semibold">
            {t(`${ticked} of ${count} ready`, `${number(count, lang)} मध्ये ${number(ticked, lang)} तयार`)}
          </p>
          <p>{t("Estimated total", "अनुमानित जम्मा")} <b><Price npr={total} /></b></p>
        </div>
        <progress value={ticked} max={count || 1} aria-label={t("Items ready", "तयार सामग्री")} className="mt-2 h-2 w-full " />
        {has3d && <p className="mt-2 text-sm text-soft">{t("Tick an item to place it on the thali. Drag to turn it.", "चिन्ह लगाएपछि सामग्री थालीमा आउँछ। घुमाउन तान्नुहोस्।")}</p>}
      </div>

      <div>
        {pick && (
          <label className="field mb-5">
            {t("Which ritual are you preparing for?", "कुन पूजाको तयारी हो?")}
            <select value={slug} onChange={(e) => setSlug(e.target.value)}>
              {rituals.map((r) => <option key={r.slug} value={r.slug}>{t(r.name)}</option>)}
            </select>
          </label>
        )}
        <p className="border-l-4 border-saffron bg-sand px-4 py-2.5">
          {t(`This list follows ${t(ritual.practice)}. Customs differ by family and region, so confirm it with your priest and change it here.`, `यो सूची ${t(ritual.practice)}मा आधारित छ। कुल र क्षेत्रअनुसार फरक पर्छ, त्यसैले पण्डितजीसँग सोधेर यहीँ मिलाउनुहोस्।`)}
        </p>
        {(Object.keys(categories) as (keyof typeof categories)[]).map((category) => {
          const group = lines.filter(([id]) => item(id).category === category);
          return group.length > 0 && (
            <section key={category} className="mt-6">
              <h3 className="text-xl text-maroon">{t(categories[category])}</h3>
              <ul className="mt-1">
                {group.map(([id, quantity]) => row(id, t(item(id).name), t(quantity), () => save((s) => ({ ...s, hidden: [...s.hidden, id] }))))}
              </ul>
            </section>
          );
        })}
        {saved.added.length > 0 && (
          <section className="mt-6">
            <h3 className="text-xl text-maroon">{t("Added by you", "तपाईंले थप्नुभएको")}</h3>
            <ul className="mt-1">
              {saved.added.map((name) => row(`+${name}`, name, null, () => save((s) => ({ ...s, added: without(s.added, name), done: without(s.done, `+${name}`) }))))}
            </ul>
          </section>
        )}
        <form
          className="mt-6 flex items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const name = draft.trim();
            if (name && !saved.added.includes(name)) save((s) => ({ ...s, added: [...s.added, name] }));
            setDraft("");
          }}
        >
          <label className="field grow">
            {t("Add an item your priest asked for", "पण्डितजीले भनेको सामग्री थप्नुहोस्")}
            <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={80} required />
          </label>
          <button className="btn btn-dark">{t("Add", "थप्नुहोस्")}</button>
        </form>
        {(saved.hidden.length > 0 || saved.added.length > 0) && (
          <button type="button" onClick={() => save(() => EMPTY)} className="link mt-4">{t("Reset to the original list", "सुरुको सूचीमा फर्काउनुहोस्")}</button>
        )}
      </div>
    </div>
  );
}
