import { everyone, festivals, observances, type Occasion } from "./data.ts";
import { T, type Text } from "./i18n.ts";
import { at, lunarMonth, sunTimes, tithiAt } from "./panchanga.ts";

/**
 * Month lengths from 2000 BS, one digit a month: 0–3 means 29–32 days. No formula gives these; the patro committee sets them.
 * Published tables agree up to 2083 and split after it.
 * shortcut: 2084 is the version that fits the sun's sign changes, check it and add years when the official patro is out.
 */
const LENGTHS = (
  "132321110102 223222101011 223321101011 232321110012 132321110102 " +
  "223222101011 223321101011 232321110012 222322011002 223222101011 " +
  "223321101011 232321110012 222322011011 223222101011 223321101011 " +
  "232321110012 222322011011 223222101011 232321101011 232321110102 " +
  "222322101011 223222101011 232321110011 232321110102 222322101011 " +
  "223222101011 232321110012 132321110102 223222101011 223231101011 " +
  "232321110012 132321110102 223222101011 223321101011 232321110012 " +
  "132322011002 223222101011 223321101011 232321110012 222322011011 " +
  "223222101011 223321101011 232321110012 222322011011 223222101011 " +
  "232321101011 232321110012 222322101011 223222101011 232321110011 " +
  "232321110102 222322101011 223222101011 232321110011 232321110102 " +
  "223222101011 223231101011 232321110012 132321110102 223222101011 " +
  "223321101011 232321110012 132322010102 223222101011 223321101011 " +
  "232321110012 222322011002 223222101011 223321101011 232321110012 " +
  "222322011011 223222101011 232321101011 232321110012 222322101011 " +
  "223222101011 232321110011 232321110102 222322101011 223222101011 " +
  "232321110011 232321110102 223222101011 223222101011 232321110012"
).split(" ");
export const FIRST_YEAR = 2000;
export const LAST_YEAR = FIRST_YEAR + LENGTHS.length - 1;
/** The year whose public holidays are gazetted. Earlier ones differed, so they are not shown; later ones are expected. */
export const GAZETTED = 2083;

const DAY = 86400000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => iso(Date.parse(day) + n * DAY);

/** Months count from 0, as in `months`. */
export type BsDate = { y: number; m: number; d: number };
export const daysIn = (y: number, m: number) => 29 + +LENGTHS[y - FIRST_YEAR][m];

const starts: number[] = [];
let next = Date.UTC(1943, 3, 14);
for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) for (let m = 0; m < 12; m++) {
  starts.push(next);
  next += daysIn(y, m) * DAY;
}
export const FIRST_DAY = iso(starts[0]);
export const LAST_DAY = iso(next - DAY);

export const toAd = ({ y, m, d }: BsDate) => iso(starts[(y - FIRST_YEAR) * 12 + m] + (d - 1) * DAY);
/** `day` must be between FIRST_DAY and LAST_DAY. */
export function toBs(day: string): BsDate {
  const ms = Date.parse(day);
  const i = starts.findLastIndex((s) => s <= ms);
  return { y: FIRST_YEAR + Math.floor(i / 12), m: i % 12, d: (ms - starts[i]) / DAY + 1 };
}

/** Saturday, and Sunday too since the two-day weekend for government offices and schools began on 6 April 2026. */
export const isWeekend = (day: string) => {
  const weekday = new Date(day).getUTCDay();
  return weekday === 6 || (weekday === 0 && day >= "2026-04-06");
};

export type Event = Pick<Occasion, "name" | "holiday"> & { day: string; about?: Text; ritual?: string };

const all: (Occasion & { about?: Text; ritual?: string })[] = [...festivals, ...observances];
const after = (tithi: number) => (tithi % 30) + 1;
const years = new Map<number, Event[]>();

/** Every festival, holiday and national day of a Bikram Sambat year, in date order. */
export function eventsOf(year: number): Event[] {
  const done = years.get(year);
  if (done) return done;
  const first = toAd({ y: year, m: 0, d: 1 });
  const length = LENGTHS[year - FIRST_YEAR].split("").reduce((sum, n) => sum + 29 + +n, 0);
  const days = Array.from({ length: length + 2 }, (_, i) => addDays(first, i - 1));
  const tables = new Map<number | undefined, { ms: number; tithi: number }[]>();
  const table = (hour?: number) => {
    if (!tables.has(hour)) tables.set(hour, days.map((day) => {
      const ms = hour === undefined ? sunTimes(day).rise : at(day, hour);
      return { ms, tithi: tithiAt(ms) };
    }));
    return tables.get(hour)!;
  };

  const find = ({ on }: Occasion): string[] => {
    if ("bs" in on) return [toAd({ y: year, m: on.bs[0], d: on.bs[1] })];
    const inYear = days.slice(1, -1);
    if ("ad" in on) {
      const end = on.ad.map((n) => String(n).padStart(2, "0")).join("-");
      return inYear.filter((day) => day.endsWith(end));
    }
    const [month, tithi] = on.lunar;
    const sky = table(on.hour);
    return inYear.filter((_, k) => {
      const [before, now, then] = [sky[k], sky[k + 1], sky[k + 2]];
      // A short tithi can start and end between two readings. It then belongs to the day it starts on.
      const skipped = after(now.tithi) === tithi && then.tithi === after(tithi);
      if (now.tithi === tithi ? (on.last ? then : before).tithi === tithi : !skipped) return false;
      const lunar = lunarMonth((skipped && tithi === 1 ? then : now).ms);
      return !lunar.adhik && (lunar.month === month || (lunar.kshaya && (lunar.month + 1) % 12 === month));
    });
  };

  const holidays = year >= GAZETTED;
  const events: Event[] = all
    .filter((o) => (o.only ? o.only === year : holidays || !o.national))
    .flatMap((o) => find(o).map((day) => ({ ...o, holiday: holidays ? o.holiday : undefined, day })));
  if (holidays) {
    const dayOf = (name: string) => events.find((e) => e.name.en === name)!.day;
    // Offices also close on the days in and just after the two great festivals that have no festival of their own.
    for (const [from, to, name] of [
      [dayOf("Fulpati"), addDays(dayOf("Vijaya Dashami"), 2), T("Dashain holiday", "दसैँ बिदा")],
      [dayOf("Lakshmi Puja"), addDays(dayOf("Bhai Tika"), 1), T("Tihar holiday", "तिहार बिदा")],
    ] as const) for (let day = from; day <= to; day = addDays(day, 1))
      if (!events.some((e) => e.day === day && e.holiday === everyone)) events.push({ name, holiday: everyone, day });
  }
  events.sort((a, b) => a.day.localeCompare(b.day));
  years.set(year, events);
  return events;
}

/** The next events from a day on, looking into the following year when there is one. */
export const upcoming = (day: string) => {
  const { y } = toBs(day);
  return [...eventsOf(y), ...(y < LAST_YEAR ? eventsOf(y + 1) : [])].filter((e) => e.day >= day);
};

/** A calendar file whose alarms ring at 6 pm the evening before each event. */
export function reminders(events: Event[], lang: "en" | "ne") {
  const text = (s: string) => s.replace(/[\\;,]/g, "\\$&");
  const compact = (day: string) => day.replaceAll("-", "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BaunBaje//Patro//EN",
    ...events.flatMap(({ name, day }) => [
      "BEGIN:VEVENT", `UID:${compact(day)}-${name.en.replace(/\W+/g, "-")}@baunbaje`, `DTSTAMP:${compact(day)}T000000Z`,
      `DTSTART;VALUE=DATE:${compact(day)}`, `DTEND;VALUE=DATE:${compact(addDays(day, 1))}`, `SUMMARY:${text(name[lang])}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${text(name[lang])}`, "TRIGGER:-PT6H", "END:VALARM", "END:VEVENT",
    ]),
    "END:VCALENDAR", "",
  ].join("\r\n");
}

const pair = (en: string, ne: string) => {
  const nepali = ne.split(" ");
  return en.split(" ").map((name, i) => T(name, nepali[i]));
};
const TITHI = pair(
  "Pratipada Dwitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi Purnima",
  "प्रतिपदा द्वितीया तृतीया चतुर्थी पञ्चमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी पूर्णिमा",
);
/** `index` counts from 0 at the first tithi of the bright fortnight. */
export const tithiName = (index: number) => (index === 29 ? T("Aunsi", "औँसी") : TITHI[index % 15]);
export const paksha = (index: number) => (index < 15 ? T("Shukla", "शुक्ल") : T("Krishna", "कृष्ण"));
export const NAKSHATRA = pair(
  "Ashwini Bharani Krittika Rohini Mrigashira Ardra Punarvasu Pushya Ashlesha Magha Purva-Phalguni Uttara-Phalguni Hasta Chitra Swati Vishakha Anuradha Jyeshtha Mula Purvashadha Uttarashadha Shravana Dhanishta Shatabhisha Purva-Bhadrapada Uttara-Bhadrapada Revati",
  "अश्विनी भरणी कृत्तिका रोहिणी मृगशिरा आर्द्रा पुनर्वसु पुष्य अश्लेषा मघा पूर्वफाल्गुनी उत्तरफाल्गुनी हस्त चित्रा स्वाती विशाखा अनुराधा ज्येष्ठा मूल पूर्वाषाढा उत्तराषाढा श्रवण धनिष्ठा शतभिषा पूर्वभाद्रपदा उत्तरभाद्रपदा रेवती",
);
export const YOGA = pair(
  "Vishkambha Priti Ayushman Saubhagya Shobhana Atiganda Sukarma Dhriti Shula Ganda Vriddhi Dhruva Vyaghata Harshana Vajra Siddhi Vyatipata Variyana Parigha Shiva Siddha Sadhya Shubha Shukla Brahma Indra Vaidhriti",
  "विष्कम्भ प्रीति आयुष्मान् सौभाग्य शोभन अतिगण्ड सुकर्मा धृति शूल गण्ड वृद्धि ध्रुव व्याघात हर्षण वज्र सिद्धि व्यतीपात वरीयान् परिघ शिव सिद्ध साध्य शुभ शुक्ल ब्रह्म इन्द्र वैधृति",
);
const KARANA = pair("Bava Balava Kaulava Taitila Gara Vanija Vishti Shakuni Chatushpada Naga Kimstughna", "बव बालव कौलव तैतिल गर वणिज विष्टि शकुनि चतुष्पद नाग किंस्तुघ्न");
/** Seven karanas repeat through the lunar month; four stand once, around the new moon. */
export const karanaName = (index: number) => KARANA[index === 0 ? 10 : index > 56 ? index - 50 : (index - 1) % 7];
