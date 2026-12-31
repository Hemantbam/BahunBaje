"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { NO_BOOKINGS, useI18n, useStored, type Booking } from "@/lib/client";
import { consultations, type Consultation } from "@/lib/data";
import type { Text } from "@/lib/i18n";
import { bookingDate, today } from "@/lib/dates";
import { Price } from "./Price";

export type Service = { id: string; name: Text; price: number; online: boolean };
const SLOTS = ["07:00", "10:00", "13:00", "16:00"];

type Props = {
  provider: { slug: string; name: Text; days: number[]; online: boolean };
  base: "priests" | "astrology";
  services: Service[];
  selected?: string;
};

export function BookingForm({ provider, base, services, selected }: Props) {
  const { t, lang } = useI18n();
  const router = useRouter();
  const [, saveBookings] = useStored<Booking[]>("baunbaje.bookings", NO_BOOKINGS);
  const [serviceId, setServiceId] = useState(services.some((s) => s.id === selected) ? selected! : services[0].id);
  const [mode, setMode] = useState<Booking["mode"]>("home");
  const service = services.find((s) => s.id === serviceId)!;
  const canOnline = provider.online && service.online;
  const chosenMode = canOnline ? mode : "home";
  const astrology = base === "astrology";
  const people = astrology ? consultations[serviceId as Consultation].people : 0;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const date = String(data.get("date"));
    const dateField = form.elements.namedItem("date") as HTMLInputElement;
    const problem = bookingDate(date, provider.days, lang);
    dateField.setCustomValidity(problem);
    if (problem) return dateField.reportValidity();
    // Birth details and contact are checked but never written to storage.
    const booking: Booking = {
      id: crypto.randomUUID(),
      provider: `${base}/${provider.slug}`,
      providerName: provider.name,
      service: service.name,
      ritual: astrology ? undefined : service.id,
      date,
      time: String(data.get("time")),
      mode: chosenMode,
      place: String(data.get("place") ?? "").trim(),
      samagri: data.get("samagri") === "priest" ? "priest" : "self",
      price: service.price,
      status: "requested",
    };
    saveBookings((list) => [booking, ...list]);
    router.push(`/${lang}/dashboard`);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-lg border border-line bg-white p-5 sm:p-7">
      <h2 className="text-head">{astrology ? t("Book a consultation", "परामर्श बुक गर्नुहोस्") : t("Request a booking", "बुकिङ अनुरोध")}</h2>
      <label className="field">
        {astrology ? t("Consultation", "परामर्श") : t("Ritual", "पूजा वा संस्कार")}
        <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          {services.map((s) => <option key={s.id} value={s.id}>{t(s.name)}</option>)}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          {t("Date", "मिति")}
          <input type="date" name="date" required min={today()} onChange={(e) => e.target.setCustomValidity(e.target.value ? bookingDate(e.target.value, provider.days, lang) : "")} />
        </label>
        <label className="field">
          {t("Start time (Nepal)", "सुरु समय (नेपाल)")}
          <select name="time">{SLOTS.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
      </div>
      <fieldset>
        <legend className="font-semibold">{t("Where", "कहाँ")}</legend>
        <div className="mt-1 flex flex-wrap gap-x-6">
          <label className="flex min-h-11 items-center gap-2">
            <input type="radio" name="mode" checked={chosenMode === "home"} onChange={() => setMode("home")} className="size-5 accent-maroon" />
            {t("In person", "प्रत्यक्ष")}
          </label>
          <label className={`flex min-h-11 items-center gap-2 ${canOnline ? "" : "text-soft"}`}>
            <input type="radio" name="mode" disabled={!canOnline} checked={chosenMode === "online"} onChange={() => setMode("online")} className="size-5 accent-maroon" />
            {canOnline ? t("Online, by video", "अनलाइन, भिडियोमार्फत") : t("Online not offered for this", "यसका लागि अनलाइन छैन")}
          </label>
        </div>
      </fieldset>
      {chosenMode === "home" && (
        <label className="field">
          {t("Address of the ceremony", "ठेगाना")}
          <input name="place" required maxLength={160} autoComplete="street-address" />
        </label>
      )}
      {!astrology && (
        <fieldset>
          <legend className="font-semibold">{t("Samagri", "सामग्री")}</legend>
          <div className="mt-1 flex flex-wrap gap-x-6">
            <label className="flex min-h-11 items-center gap-2"><input type="radio" name="samagri" value="self" defaultChecked className="size-5 accent-maroon" />{t("I will arrange it", "म आफैँ मिलाउँछु")}</label>
            <label className="flex min-h-11 items-center gap-2"><input type="radio" name="samagri" value="priest" className="size-5 accent-maroon" />{t("Ask the priest to bring it", "पण्डितजीले ल्याइदिनुहोस्")}</label>
          </div>
        </fieldset>
      )}
      {Array.from({ length: people }, (_, i) => (
        <fieldset key={i} className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
          <legend className="sr-only">{t("Birth details", "जन्म विवरण")}</legend>
          <p className="font-semibold text-maroon sm:col-span-2">{people === 2 ? (i ? t("Second person’s birth details", "दोस्रो व्यक्तिको जन्म विवरण") : t("First person’s birth details", "पहिलो व्यक्तिको जन्म विवरण")) : t("Birth details", "जन्म विवरण")}</p>
          <label className="field">{t("Date of birth", "जन्ममिति")}<input type="date" required max={today()} /></label>
          <label className="field">{t("Exact time of birth", "जन्मेको ठीक समय")}<input type="time" required /></label>
          <label className="field sm:col-span-2">{t("Place of birth", "जन्मस्थान")}<input required maxLength={120} /></label>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
        <p>{t("Estimated from", "अनुमानित, सुरु")} <b className="font-display text-2xl"><Price npr={service.price} /></b></p>
        <button className="btn btn-primary">{t("Request booking", "बुकिङ अनुरोध गर्नुहोस्")}</button>
      </div>
      <p className="text-sm text-soft">
        {t("In this preview the request is kept on your device only. Nothing is sent and nothing is charged.", "यो पूर्वावलोकनमा अनुरोध तपाईंको यन्त्रमा मात्र रहन्छ। केही पठाइँदैन, शुल्क लाग्दैन।")}
        {astrology && ` ${t("Birth details are not saved.", "जन्म विवरण सुरक्षित गरिँदैन।")}`}
      </p>
    </form>
  );
}
