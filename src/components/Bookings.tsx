"use client";
import Link from "next/link";
import { useState } from "react";
import { NO_BOOKINGS, NO_SLUGS, useI18n, useStored, type Booking } from "@/lib/client";
import { astrologers, priests } from "@/lib/data";
import { bookingDate, longDate, today } from "@/lib/dates";
import { digits } from "@/lib/i18n";
import { Price } from "./Price";

export function Bookings() {
  const { t, lang } = useI18n();
  const [bookings, save] = useStored<Booking[]>("baunbaje.bookings", NO_BOOKINGS);
  const [saved] = useStored("baunbaje.priests", NO_SLUGS);
  const [open, setOpen] = useState<{ id: string; what: "move" | "cancel" } | null>(null);
  const update = (id: string, change: Partial<Booking>) => {
    save((list) => list.map((b) => (b.id === id ? { ...b, ...change } : b)));
    setOpen(null);
  };
  const daysOf = (b: Booking) => [...priests, ...astrologers].find((p) => b.provider.endsWith(`/${p.slug}`))?.days ?? [];
  const steps = [t("Requested", "अनुरोध"), t("Priest confirms", "पण्डितको स्वीकृति"), t("Payment", "भुक्तानी"), t("Ceremony", "पूजा"), t("Review", "समीक्षा")];
  const consultSteps = [steps[0], t("Astrologer confirms", "ज्योतिषको स्वीकृति"), steps[2], t("Consultation", "परामर्श"), steps[4]];
  const favourites = priests.filter((p) => saved.includes(p.slug));

  return (
    <div className="grid items-start gap-x-14 gap-y-12 lg:grid-cols-[1fr_18rem]">
      <section>
        <h2 className="text-head">{t("Bookings", "बुकिङ")}</h2>
        {bookings.length === 0 && (
          <div className="mt-4 border-t border-line pt-6">
            <p className="text-lg">{t("No bookings yet. Choose a ritual first, or go straight to a priest.", "अहिलेसम्म बुकिङ छैन। पहिले पूजा रोज्नुहोस्, वा सिधै पण्डित खोज्नुहोस्।")}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={`/${lang}/priests`} className="btn btn-primary">{t("Find a priest", "पण्डित खोज्नुहोस्")}</Link>
              <Link href={`/${lang}/rituals`} className="btn btn-line text-maroon">{t("Explore rituals", "संस्कारहरू हेर्नुहोस्")}</Link>
            </div>
          </div>
        )}
        <ul>
          {bookings.map((b) => {
            const cancelled = b.status === "cancelled";
            const past = b.date < today();
            return (
              <li key={b.id} className="mt-5 rounded-lg border border-line bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                  <h3 className="text-2xl">{t(b.service)}</h3>
                  <b><Price npr={b.price} /></b>
                </div>
                <p className="mt-1">
                  {longDate(b.date, lang)}, {digits(b.time, lang)}. <Link className="link" href={`/${lang}/${b.provider}`}>{t(b.providerName)}</Link>
                </p>
                <p className="text-soft">
                  {b.mode === "online" ? t("Online. The meeting link appears here once the booking is confirmed.", "अनलाइन। स्वीकृत भएपछि भिडियो लिङ्क यहीँ आउँछ।") : b.place}
                  {b.samagri === "priest" && ` ${t("The priest brings the samagri.", "सामग्री पण्डितजीले ल्याउनुहुन्छ।")}`}
                </p>
                {cancelled ? (
                  <p className="mt-4 font-semibold text-maroon">{t("Cancelled", "रद्द गरियो")}</p>
                ) : (
                  <>
                    <ol className="mt-5 grid grid-cols-5 gap-1.5 text-sm leading-tight">
                      {(b.ritual ? steps : consultSteps).map((step, i) => (
                        <li key={step} aria-current={i === 0 ? "step" : undefined} className={`border-t-4 pt-2 ${i === 0 ? "border-saffron font-semibold" : "border-line text-soft"}`}>{step}</li>
                      ))}
                    </ol>
                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                      {b.ritual && b.samagri === "self" && <Link className="link" href={`/${lang}/rituals/${b.ritual}#samagri`}>{t("Open samagri checklist", "सामग्री सूची खोल्नुहोस्")}</Link>}
                      {!past && <button type="button" className="link" onClick={() => setOpen({ id: b.id, what: "move" })}>{t("Change date", "मिति बदल्नुहोस्")}</button>}
                      {!past && <button type="button" className="link" onClick={() => setOpen({ id: b.id, what: "cancel" })}>{t("Cancel booking", "बुकिङ रद्द गर्नुहोस्")}</button>}
                    </div>
                  </>
                )}
                {open?.id === b.id && open.what === "move" && (
                  <form
                    className="mt-4 flex flex-wrap items-end gap-3 border-t border-line pt-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const input = e.currentTarget.elements.namedItem("date") as HTMLInputElement;
                      input.setCustomValidity(bookingDate(input.value, daysOf(b), lang));
                      if (input.reportValidity()) update(b.id, { date: input.value });
                    }}
                  >
                    <label className="field">{t("New date", "नयाँ मिति")}<input type="date" name="date" required min={today()} defaultValue={b.date} onChange={(e) => e.target.setCustomValidity("")} /></label>
                    <button className="btn btn-dark">{t("Save date", "मिति सुरक्षित गर्नुहोस्")}</button>
                    <button type="button" className="link min-h-11" onClick={() => setOpen(null)}>{t("Keep the old date", "पुरानै राख्नुहोस्")}</button>
                  </form>
                )}
                {open?.id === b.id && open.what === "cancel" && (
                  <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
                    <p>{t(`Cancel ${t(b.service)} on ${longDate(b.date, lang)}?`, `${longDate(b.date, lang)} को ${t(b.service)} रद्द गर्ने?`)}</p>
                    <button type="button" className="btn btn-dark" onClick={() => update(b.id, { status: "cancelled" })}>{t("Cancel booking", "बुकिङ रद्द गर्नुहोस्")}</button>
                    <button type="button" className="link min-h-11" onClick={() => setOpen(null)}>{t("Keep booking", "यथावत् राख्नुहोस्")}</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h2 className="text-head">{t("Saved priests", "सुरक्षित पण्डित")}</h2>
        {favourites.length === 0 && <p className="mt-3 text-soft">{t("Save a priest from their profile to find them here.", "पण्डितको प्रोफाइलबाट सुरक्षित गरेपछि यहाँ देखिन्छ।")}</p>}
        <ul className="mt-3">
          {favourites.map((p) => <li key={p.slug} className="border-b border-line py-2.5"><Link className="link" href={`/${lang}/priests/${p.slug}`}>{t(p.name)}</Link></li>)}
        </ul>
      </section>
    </div>
  );
}
