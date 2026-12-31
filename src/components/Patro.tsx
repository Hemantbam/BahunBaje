"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useI18n } from "@/lib/client";
import { everyone, months } from "@/lib/data";
import { longDate, MONTHS, weekday } from "@/lib/dates";
import { digits, number } from "@/lib/i18n";
import { nepalToday, panchanga } from "@/lib/panchanga";
import {
  addDays, daysIn, eventsOf, FIRST_DAY, FIRST_YEAR, GAZETTED, isWeekend, karanaName, LAST_DAY, LAST_YEAR, NAKSHATRA, paksha, reminders, tithiName, toAd, toBs, upcoming, YOGA,
  type BsDate, type Event,
} from "@/lib/patro";

const never = () => () => {};
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const RED = "text-[#b3121d]";
const isOff = (e: Event) => e.holiday === everyone;
const clamp = ({ y, m, d }: BsDate): BsDate => ({ y, m, d: Math.min(d, daysIn(y, m)) });
const dayOfWeek = (day: string) => new Date(day).getUTCDay();

function useNames() {
  const { t, lang } = useI18n();
  const n = (value: number) => digits(String(value), lang);
  return {
    t, lang, n,
    bsDate: (day: string) => {
      const { y, m, d } = toBs(day);
      return t(`${d} ${months[m].en} ${y}`, `${n(y)} ${months[m].ne} ${n(d)}`);
    },
    /** Clock time in Nepal, saying so when it falls after the day in question. */
    clock: (ms: number, day: string) => {
      const local = new Date(ms + (day < "1986-01-01" ? 5.5 : 5.75) * 3600000).toISOString();
      const hour = +local.slice(11, 13);
      const time = lang === "ne" ? digits(local.slice(11, 16), lang) : `${hour % 12 || 12}${local.slice(13, 16)} ${hour < 12 ? "am" : "pm"}`;
      return local.slice(0, 10) > day ? `${time} ${t("next day", "भोलिपल्ट")}` : time;
    },
  };
}

function MonthYear({ value, onChange }: { value: BsDate; onChange: (next: BsDate) => void }) {
  const { t, n } = useNames();
  return (
    <>
      <label className="field">
        {t("Year", "साल")}
        <select value={value.y} onChange={(e) => onChange(clamp({ ...value, y: +e.target.value }))}>{YEARS.map((y) => <option key={y} value={y}>{n(y)}</option>)}</select>
      </label>
      <label className="field">
        {t("Month", "महिना")}
        <select value={value.m} onChange={(e) => onChange(clamp({ ...value, m: +e.target.value }))}>{months.map((m, i) => <option key={m.en} value={i}>{t(m)}</option>)}</select>
      </label>
    </>
  );
}

function RemindButton({ events, className, children }: { events: Event[]; className: string; children: React.ReactNode }) {
  const { lang } = useI18n();
  const save = () => {
    const url = URL.createObjectURL(new Blob([reminders(events, lang)], { type: "text/calendar" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "baunbaje-patro.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <button type="button" onClick={save} className={className}>{children}</button>;
}

function EventLine({ event }: { event: Event }) {
  const { t } = useI18n();
  return (
    <>
      <span className={`font-semibold ${isOff(event) ? RED : ""}`}>{t(event.name)}</span>
      {event.holiday && <span className="block text-sm text-soft">{t("Public holiday:", "सार्वजनिक बिदा:")} {t(event.holiday)}</span>}
    </>
  );
}

function MonthGrid({ picked, today, banner, onPick }: { picked: string; today: string; banner: React.ReactNode; onPick: (day: string) => void }) {
  const { t, lang, n, bsDate } = useNames();
  const { y, m } = toBs(picked);
  const first = toAd({ y, m, d: 1 });
  const days = Array.from({ length: daysIn(y, m) }, (_, i) => addDays(first, i));
  const last = days[days.length - 1];
  const events = eventsOf(y);
  const now = toBs(today);
  const lead = dayOfWeek(first);
  const month = (day: string) => MONTHS[lang][+day.slice(5, 7) - 1];
  const open = (y: number, m: number) => onPick(now.y === y && now.m === m ? today : toAd({ y, m, d: 1 }));
  const go = (by: number) => open(Math.floor((y * 12 + m + by) / 12), (m + by + 12) % 12);
  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    const day = addDays(picked, by);
    if (day < FIRST_DAY || day > LAST_DAY) return;
    const grid = e.currentTarget;
    onPick(day);
    requestAnimationFrame(() => grid.querySelector<HTMLElement>("[aria-pressed=true]")?.focus());
  };
  const arrow = "grid size-12 shrink-0 place-items-center rounded-full bg-cream text-maroon hover:bg-saffron hover:text-night disabled:invisible";
  const blank = (count: number) => Array.from({ length: count }, (_, i) => <li key={`blank${i}`} aria-hidden className="bg-cream" />);

  return (
    <section aria-label={t("Month", "महिना")} className="overflow-hidden rounded-lg border-2 border-maroon bg-white">
      <div className="relative h-24 sm:h-36">{banner}</div>
      <div className="flex items-center justify-between gap-2 bg-maroon px-3 py-3 text-cream sm:px-5">
        <button type="button" className={arrow} disabled={y === FIRST_YEAR && m === 0} onClick={() => go(-1)} aria-label={t("Previous month", "अघिल्लो महिना")}>
          <svg viewBox="0 0 24 24" aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div aria-live="polite" className="text-center">
          <h2 className="text-title leading-tight!">{t(months[m])} {n(y)}</h2>
          <p>{month(first)}{first.slice(0, 4) !== last.slice(0, 4) && ` ${n(+first.slice(0, 4))}`} / {month(last)} {n(+last.slice(0, 4))}</p>
        </div>
        <button type="button" className={arrow} disabled={y === LAST_YEAR && m === 11} onClick={() => go(1)} aria-label={t("Next month", "अर्को महिना")}>
          <svg viewBox="0 0 24 24" aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      <div role="group" aria-label={t("Choose a month", "महिना रोज्नुहोस्")} className="grid grid-cols-6 gap-1 border-b border-line bg-sand p-1.5 md:grid-cols-12">
        {months.map((name, i) => (
          <button key={name.en} type="button" aria-pressed={i === m} onClick={() => open(y, i)} className={`min-h-11 rounded text-[0.8rem] font-semibold sm:text-sm ${i === m ? "bg-maroon text-cream" : "hover:bg-white"} ${now.y === y && now.m === i && i !== m ? "underline decoration-saffron decoration-3 underline-offset-4" : ""}`}>
            {t(name)}
          </button>
        ))}
      </div>

      <div aria-hidden className="grid grid-cols-7 border-b-2 border-maroon text-center font-semibold max-sm:text-sm">
        {[0, 1, 2, 3, 4, 5, 6].map((d) => <span key={d} className={`py-2 ${isWeekend(addDays(last, (d - dayOfWeek(last) - 7) % 7)) ? RED : ""}`}>{weekday(d, lang)}</span>)}
      </div>
      <ol onKeyDown={onKeyDown} className="grid grid-cols-7 gap-px bg-line">
        {blank(lead)}
        {days.map((day, i) => {
          const here = events.filter((e) => e.day === day);
          const off = here.some(isOff);
          const tithi = panchanga(day).tithi.index;
          const special = tithi === 14 || tithi === 29;
          return (
            <li key={day} className="bg-white">
              <button
                type="button"
                tabIndex={day === picked ? 0 : -1}
                onClick={() => onPick(day)}
                aria-pressed={day === picked}
                aria-current={day === today ? "date" : undefined}
                aria-label={[longDate(day, lang), bsDate(day), t(tithiName(tithi)), ...here.map((e) => t(e.name)), ...(off || isWeekend(day) ? [t("Holiday", "बिदा")] : [])].join(", ")}
                className={`relative flex h-[4.25rem] w-full flex-col items-center justify-between p-1 text-center focus-visible:z-10 focus-visible:-outline-offset-3 sm:h-32 sm:p-1.5 ${day === today ? "bg-saffron" : off ? "bg-[#fbe3df]" : isWeekend(day) ? "bg-[#fef6f4]" : ""} ${day === picked ? "ring-3 ring-maroon ring-inset" : day === today ? "" : "hover:bg-sand"}`}
              >
                <span className="flex w-full justify-between text-xs leading-4 sm:text-sm">
                  <span aria-hidden className={`mt-1 size-2 rounded-full sm:hidden ${here.length === 0 ? "" : day === today ? "bg-night" : off ? "bg-[#b3121d]" : "bg-saffron"}`} />
                  <span className={`hidden truncate sm:inline ${day === today ? "text-night" : special ? "font-semibold text-maroon" : "text-soft"}`}>{t(tithiName(tithi))}</span>
                  <span className={day === today ? "text-night" : "text-soft"}>{n(+day.slice(8))}</span>
                </span>
                <span className={`font-display text-3xl leading-none font-semibold sm:text-[2.9rem] ${day === today ? "text-night" : off || isWeekend(day) ? RED : ""}`}>{n(i + 1)}</span>
                <span className={`line-clamp-2 h-9 w-full text-[0.8rem] leading-[1.125rem] font-semibold max-sm:hidden ${day === today ? "text-night" : off ? RED : "text-maroon"}`}>{here.map((e) => t(e.name)).join(", ")}</span>
              </button>
            </li>
          );
        })}
        {blank((7 - ((lead + days.length) % 7)) % 7)}
      </ol>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-3 py-2.5 text-sm text-soft sm:px-5">
        <li className="flex items-center gap-2"><span aria-hidden className="size-4 rounded-sm bg-saffron" />{t("Today", "आज")}</li>
        <li className="flex items-center gap-2"><span aria-hidden className="size-4 rounded-sm border border-[#b3121d] bg-[#fbe3df]" />{t("Public holiday", "सार्वजनिक बिदा")}</li>
        <li><span aria-hidden className={`font-display font-semibold ${RED}`}>{n(12)}</span> {t("Weekend or holiday", "साप्ताहिक वा सार्वजनिक बिदा")}</li>
        <li>{t("Small number: English date", "सानो अङ्क: अङ्ग्रेजी मिति")}</li>
      </ul>
    </section>
  );
}

/** Phone cells are too narrow for names, so the month's days are listed as well. */
function MonthList({ picked, onPick }: { picked: string; onPick: (day: string) => void }) {
  const { t, n } = useNames();
  const { y, m } = toBs(picked);
  const events = eventsOf(y).filter((e) => toBs(e.day).m === m);
  return events.length > 0 && (
    <section className="sm:hidden">
      <h2 className="text-head">{t(`Special days in ${months[m].en}`, `${months[m].ne}का विशेष दिन`)}</h2>
      <ul className="mt-3 border-b border-line">
        {events.map((e) => (
          <li key={e.day + e.name.en} className="border-t border-line">
            <button type="button" onClick={() => onPick(e.day)} className="grid w-full grid-cols-[3rem_1fr] items-baseline py-2.5 text-left">
              <span className="font-display text-xl font-semibold text-maroon">{n(toBs(e.day).d)}</span><span><EventLine event={e} /></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DayDetail({ day, today }: { day: string; today: string }) {
  const { t, lang, n, clock } = useNames();
  const { y, m, d } = toBs(day);
  const p = panchanga(day);
  const events = eventsOf(y).filter((e) => e.day === day);
  // The dark fortnight takes the name of the coming month, as Nepali patros print it.
  const lunar = months[(p.lunar.month + (p.tithi.index >= 15 && !p.lunar.adhik ? 1 : 0)) % 12];
  const until = (ms: number) => t(`until ${clock(ms, day)}`, `${clock(ms, day)} सम्म`);
  const rows: [string, string, string?][] = [
    [t("Tithi", "तिथि"), t(tithiName(p.tithi.index)), until(p.tithi.ends)],
    [t("Paksha", "पक्ष"), `${p.lunar.adhik ? `${t("Adhik", "अधिक")} ` : ""}${t(lunar)} ${t(paksha(p.tithi.index))}`],
    [t("Nakshatra", "नक्षत्र"), t(NAKSHATRA[p.nakshatra.index]), until(p.nakshatra.ends)],
    [t("Yoga", "योग"), t(YOGA[p.yoga.index]), until(p.yoga.ends)],
    [t("Karana", "करण"), t(karanaName(p.karana.index)), until(p.karana.ends)],
    [t("Sunrise", "सूर्योदय"), clock(p.rise, day)],
    [t("Sunset", "सूर्यास्त"), clock(p.set, day)],
  ];
  return (
    <section aria-live="polite" className="rounded-lg bg-maroon p-5 text-cream sm:p-6">
      <p className="font-semibold text-[#f3c98b]">{day === today ? t("Today", "आज") : t("Selected day", "रोजिएको दिन")}</p>
      <h2 className="mt-2 flex items-center gap-4">
        <span className="text-7xl leading-none">{n(d)}</span>{" "}
        <span className="text-2xl leading-snug">{t(months[m])}<br />{n(y)}</span>
      </h2>
      <p className="mt-3 text-lg">{longDate(day, lang)}</p>
      {isWeekend(day) && (
        <p className="font-semibold text-[#f3c98b]">
          {dayOfWeek(day) === 6 ? t("Weekly holiday", "साप्ताहिक बिदा") : t("Weekly holiday for government offices and schools", "सरकारी कार्यालय र विद्यालयमा साप्ताहिक बिदा")}
        </p>
      )}
      {events.length > 0 && (
        <ul className="mt-4 grid gap-3 rounded-md bg-cream p-4 text-ink">
          {events.map((e) => (
            <li key={e.name.en}>
              <EventLine event={e} />
              {e.about && <p className="mt-1">{t(e.about)}</p>}
              {e.ritual && <Link className="link" href={`/${lang}/rituals/${e.ritual}`}>{t("Prepare for this puja", "पूजाको तयारी")}</Link>}
            </li>
          ))}
          {day > today && <li><RemindButton events={events} className="link">{t("Save a reminder for this day", "यस दिनको सम्झना राख्नुहोस्")}</RemindButton></li>}
        </ul>
      )}
      <dl className="mt-4">
        {rows.map(([name, value, end]) => (
          <div key={name} className="flex items-baseline justify-between gap-4 border-t border-cream/20 py-2">
            <dt className="text-cream/80">{name}</dt>
            <dd className="text-right font-semibold">{value}{end && <span className="block text-sm font-normal text-cream/80">{end}</span>}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-cream/80">{t("At sunrise in Kathmandu, in Nepal time.", "काठमाडौँको सूर्योदयअनुसार, नेपाली समयमा।")}</p>
    </section>
  );
}

function Upcoming({ today, onPick }: { today: string; onPick: (day: string) => void }) {
  const { t, lang, n, bsDate } = useNames();
  const events = upcoming(today);
  const away = (day: string) => {
    const days = (Date.parse(day) - Date.parse(today)) / 86400000;
    return days === 0 ? t("Today", "आज") : days === 1 ? t("Tomorrow", "भोलि") : t(`In ${days} days`, `${n(days)} दिनमा`);
  };
  return (
    <section>
      <h2 className="text-head">{t("Coming up", "आउँदै गरेका दिन")}</h2>
      <ul className="mt-4 border-b border-line">
        {events.slice(0, 6).map((e) => (
          <li key={e.day + e.name.en} className="border-t border-line">
            <button type="button" onClick={() => onPick(e.day)} className="flex w-full items-baseline justify-between gap-4 py-3 text-left hover:bg-sand">
              <span><EventLine event={e} /><span className="block text-sm text-soft">{bsDate(e.day)}, {longDate(e.day, lang)}</span></span>
              <span className="shrink-0 font-semibold text-maroon">{away(e.day)}</span>
            </button>
          </li>
        ))}
      </ul>
      <RemindButton events={events} className="btn btn-primary mt-5">{t("Save reminders to my calendar", "मेरो क्यालेन्डरमा सम्झना राख्नुहोस्")}</RemindButton>
      <p className="mt-2 max-w-[52ch] text-sm text-soft">
        {t(`Downloads ${number(events.length, lang)} festivals and holidays. Open the file in your phone or computer calendar, and it will notify you at 6 pm the evening before each one.`, `${number(events.length, lang)} चाडपर्व र बिदा डाउनलोड हुन्छ। फाइल फोन वा कम्प्युटरको क्यालेन्डरमा खोल्नुहोस्, अघिल्लो साँझ ६ बजे सूचना आउँछ।`)}
      </p>
    </section>
  );
}

function Converter({ today, onPick }: { today: string; onPick: (day: string) => void }) {
  const { t, lang, n, bsDate } = useNames();
  // What is typed is kept apart from the last good date, so a half-typed year is not wiped.
  const [typed, setTyped] = useState<string | null>(null);
  const [good, setGood] = useState<string | null>(null);
  const day = good ?? today;
  const bs = toBs(day);
  const valid = (value: string) => value >= FIRST_DAY && value <= LAST_DAY;
  const set = (value: string) => {
    setTyped(value);
    if (valid(value)) setGood(value);
  };
  const wrong = typed !== null && !valid(typed);
  return (
    <section id="converter">
      <h2 className="text-head">{t("Date converter", "मिति परिवर्तन")}</h2>
      <p className="mt-1 text-soft">{t("Change either date and the other follows.", "एउटा मिति बदल्नुहोस्, अर्को आफैँ मिल्छ।")}</p>
      <fieldset className="mt-4">
        <legend className="font-display text-lg font-semibold text-maroon">{t("Nepali date (BS)", "नेपाली मिति (वि.सं.)")}</legend>
        <div className="mt-2 grid grid-cols-3 gap-3">
          <MonthYear value={bs} onChange={(next) => set(toAd(next))} />
          <label className="field">
            {t("Day", "गते")}
            <select value={bs.d} onChange={(e) => set(toAd({ ...bs, d: +e.target.value }))}>{Array.from({ length: daysIn(bs.y, bs.m) }, (_, i) => <option key={i} value={i + 1}>{n(i + 1)}</option>)}</select>
          </label>
        </div>
      </fieldset>
      <label className="field mt-5">
        <span className="font-display text-lg text-maroon">{t("English date (AD)", "अङ्ग्रेजी मिति (ई.सं.)")}</span>
        <input type="date" min={FIRST_DAY} max={LAST_DAY} value={typed ?? today} onChange={(e) => set(e.target.value)} aria-invalid={wrong} aria-describedby="converted" />
      </label>
      <div id="converted" role="status" className="mt-5 border-l-4 border-saffron bg-sand px-4 py-3">
        {wrong
          ? t(`Choose a date from ${longDate(FIRST_DAY, lang)} to ${longDate(LAST_DAY, lang)}.`, `${longDate(FIRST_DAY, lang)} देखि ${longDate(LAST_DAY, lang)} सम्मको मिति रोज्नुहोस्।`)
          : <><b className="font-display text-xl">{bsDate(day)}</b><br />{longDate(day, lang)}</>}
      </div>
      {!wrong && <button type="button" className="link mt-3 py-2" onClick={() => onPick(day)}>{t("Show this day in the calendar", "यो दिन पात्रोमा हेर्नुहोस्")}</button>}
    </section>
  );
}

function YearList({ year, onPick }: { year: number; onPick: (day: string) => void }) {
  const { t, lang, n } = useNames();
  const [show, setShow] = useState<"all" | "holidays">("all");
  const holidays = year >= GAZETTED;
  const events = eventsOf(year).filter((e) => show === "all" || !holidays || e.holiday);
  return (
    <section className="border-t border-line bg-sand py-14">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-head">{t(`Festivals and holidays of ${year}`, `${n(year)} सालका चाडपर्व र बिदा`)}</h2>
          {holidays && (
            <div role="group" aria-label={t("Show", "देखाउने")} className="flex gap-2">
              {([["all", t("All days", "सबै दिन")], ["holidays", t("Public holidays", "सार्वजनिक बिदा")]] as const).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={show === id} onClick={() => setShow(id)} className={`btn ${show === id ? "btn-dark" : "btn-line text-maroon"}`}>{label}</button>
              ))}
            </div>
          )}
        </div>
        <p className="mt-3 max-w-[75ch] text-soft">
          {year === GAZETTED
            ? t("Saturday and Sunday are weekly holidays. The other holidays follow the Home Ministry’s list for 2083. It gives no date for Eid, Bhoto Jatra, Siruwa Pawani, Mohammad Jayanti or Guru Nanak Jayanti, so they are not shown.", "शनिबार र आइतबार साप्ताहिक बिदा हुन्। अरू बिदा गृह मन्त्रालयको २०८३ को सूचीअनुसार छन्। इद, भोटो जात्रा, सिरुवा पावनी, मोहम्मद जयन्ती र गुरु नानक जयन्तीको मिति सूचीमा नभएकाले यहाँ छैनन्।")
            : holidays
              ? t("Expected dates. The Government has not published this year’s holidays, and month lengths may still change by a day.", "यी अनुमानित मिति हुन्। सरकारले यस वर्षको बिदा प्रकाशित गरेको छैन, र महिनाको दिन एकले फरक पर्न सक्छ।")
              : t(`Festival dates are calculated from the tithi. Public holidays are shown from ${GAZETTED}.`, `चाडपर्वको मिति तिथिबाट गणना गरिएको हो। सार्वजनिक बिदा ${n(GAZETTED)} देखि देखाइन्छ।`)}
        </p>
        <div className="mt-8 gap-x-12 sm:columns-2 lg:columns-3">
          {months.map((month, m) => {
            const here = events.filter((e) => toBs(e.day).m === m);
            return here.length > 0 && (
              <div key={month.en} className="mb-8 break-inside-avoid">
                <h3 className="border-b-2 border-saffron pb-1 text-xl text-maroon">{t(month)}</h3>
                <ul>
                  {here.map((e) => (
                    <li key={e.day + e.name.en} className="border-b border-line">
                      <button type="button" onClick={() => onPick(e.day)} className="grid w-full grid-cols-[2.75rem_1fr] items-baseline py-2 text-left hover:bg-cream">
                        <span className={`font-display text-2xl leading-none font-semibold ${isOff(e) ? RED : ""}`}>{n(toBs(e.day).d)}</span>
                        <span><EventLine event={e} /><span className="block text-sm text-soft">{longDate(e.day, lang)}</span></span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** `initial` is the day the page was rendered on the server; the browser then corrects it. */
export function Patro({ initial, banner }: { initial: string; banner: React.ReactNode }) {
  const { t } = useI18n();
  const today = useSyncExternalStore(never, nepalToday, () => initial);
  const [chosen, setChosen] = useState<string | null>(null);
  if (today > LAST_DAY) return <p className="wrap py-12">{t("This patro needs data for the new year.", "यो पात्रोमा नयाँ वर्षको विवरण थप्नुपर्छ।")}</p>;
  const picked = chosen ?? today;
  const jump = (day: string) => {
    setChosen(day);
    document.getElementById("patro")?.scrollIntoView();
  };
  return (
    <>
      <div id="patro" className="wrap scroll-mt-20 py-8 md:py-10">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <h1 className="mr-auto text-head max-sm:w-full">{t("Nepali Patro", "नेपाली पात्रो")}</h1>
          <label className="field">
            <span className="sr-only">{t("Year", "साल")}</span>
            <select value={toBs(picked).y} onChange={(e) => setChosen(toAd(clamp({ ...toBs(picked), y: +e.target.value })))}>{YEARS.map((y) => <option key={y} value={y}>{t(`Year ${y}`, `${digits(String(y), "ne")} साल`)}</option>)}</select>
          </label>
          <button type="button" className="btn btn-dark" onClick={() => setChosen(today)}>{t("Go to today", "आजको मिति")}</button>
          <a href="#converter" className="btn btn-line text-maroon">{t("Convert a date", "मिति परिवर्तन")}</a>
        </div>
        <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
          <MonthGrid picked={picked} today={today} banner={banner} onPick={setChosen} />
          <DayDetail day={picked} today={today} />
          <MonthList picked={picked} onPick={jump} />
        </div>
      </div>
      <div className="border-t border-line py-14">
        <div className="wrap grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
          <Upcoming today={today} onPick={jump} />
          <Converter today={today} onPick={jump} />
        </div>
      </div>
      <YearList year={toBs(picked).y} onPick={jump} />
    </>
  );
}
