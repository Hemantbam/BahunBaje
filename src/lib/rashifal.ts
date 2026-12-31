import { T, type Text } from "./i18n.ts";
import { nepalToday, sunTimes } from "./panchanga.ts";
import { addDays, toAd, toBs } from "./patro.ts";
import { HOUSES } from "./rashifal-texts.ts";

/**
 * Rashifal by gochar: count from the birth-Moon rashi to where each planet stands, and read that house.
 * The planets come from FreeHoroscopeAPI, whose terms ask for the credit link shown on the page.
 */

/** Name syllables are the traditional way to find a rashi from the birth name. */
export const RASHIS: { id: string; name: Text; sign: string; syllables: string; lord: Lord; glyph: string }[] = [
  { id: "mesh", name: T("Mesh", "मेष"), sign: "Aries", syllables: "चु चे चो ला लि लु ले लो अ", lord: "mars", glyph: "M12 21V9M12 9C12 3 5 2 4 6c-.6 2.5 1.5 4 3 3M12 9c0-6 7-7 8-3 .6 2.5-1.5 4-3 3" },
  { id: "vrish", name: T("Vrish", "वृष"), sign: "Taurus", syllables: "इ उ ए ओ वा वि वु वे वो", lord: "venus", glyph: "M12 10a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11M4 3c1 5 4 7 8 7s7-2 8-7" },
  { id: "mithun", name: T("Mithun", "मिथुन"), sign: "Gemini", syllables: "का कि कु घ ङ छ के को हा", lord: "mercury", glyph: "M5 3c4 2.5 10 2.5 14 0M5 21c4-2.5 10-2.5 14 0M9 4.5v15M15 4.5v15" },
  { id: "karkat", name: T("Karkat", "कर्कट"), sign: "Cancer", syllables: "हि हु हे हो डा डि डु डे डो", lord: "moon", glyph: "M4 9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0C5 4 14 3 20 7M20 15a2.5 2.5 0 1 0-5 0a2.5 2.5 0 1 0 5 0c-1 5-10 6-16 2" },
  { id: "simha", name: T("Simha", "सिंह"), sign: "Leo", syllables: "मा मि मु मे मो टा टि टु टे", lord: "sun", glyph: "M5 15a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M10 15C10 12 6 10 6 7a5 5 0 0 1 10 0c0 4-3 8-3 11 0 3 4 4 6 1" },
  { id: "kanya", name: T("Kanya", "कन्या"), sign: "Virgo", syllables: "टो पा पि पु ष ण ठ पे पो", lord: "mercury", glyph: "M3 5c2 0 3 1 3 3v10M6 8c0-4 5-4 5 0v10M11 8c0-4 5-4 5 0v9c0 2 1 4 4 4M16 10c3-3 6 0 4 4-1 2.5-4 5-7 6" },
  { id: "tula", name: T("Tula", "तुला"), sign: "Libra", syllables: "रा रि रु रे रो ता ति तु ते", lord: "venus", glyph: "M4 20h16M4 16h5.5c-2-1.5-3-3-3-5a5.5 5.5 0 0 1 11 0c0 2-1 3.5-3 5H20" },
  { id: "vrishchik", name: T("Vrishchik", "वृश्चिक"), sign: "Scorpio", syllables: "तो ना नि नु ने नो या यि यु", lord: "mars", glyph: "M3 5c2 0 3 1 3 3v10M6 8c0-4 5-4 5 0v10M11 8c0-4 5-4 5 0v9c0 2 1 3 4 3M18 17.5l3 2.5-3 2" },
  { id: "dhanu", name: T("Dhanu", "धनु"), sign: "Sagittarius", syllables: "ये यो भा भि भु धा फा ढा भे", lord: "jupiter", glyph: "M4 20L20 4M12 4h8v8M6 11l7 7" },
  { id: "makar", name: T("Makar", "मकर"), sign: "Capricorn", syllables: "भो जा जि खि खु खे खो गा गि", lord: "saturn", glyph: "M3 5c3 0 4 2 4 5v7M7 9c0-5 6-5 6 0v7c0 3-1 5-3 5M13 16a3.5 3.5 0 1 1 3.5 3.5c-2 0-3.5-1.5-3.5-3.5" },
  { id: "kumbha", name: T("Kumbha", "कुम्भ"), sign: "Aquarius", syllables: "गु गे गो सा सि सु से सो दा", lord: "saturn", glyph: "M3 10l4-4 3 4 4-4 3 4 4-4M3 17l4-4 3 4 4-4 3 4 4-4" },
  { id: "meen", name: T("Meen", "मीन"), sign: "Pisces", syllables: "दि दु थ झ ञ दे दो चा चि", lord: "jupiter", glyph: "M6 3c4 5 4 13 0 18M18 3c-4 5-4 13 0 18M4 12h16" },
];

/** `good` lists the houses from the birth Moon where the planet is held to help. */
const PLANETS = {
  sun: { name: T("Sun", "सूर्य"), good: [3, 6, 10, 11] },
  moon: { name: T("Moon", "चन्द्रमा"), good: [1, 3, 6, 7, 10, 11] },
  mars: { name: T("Mars", "मङ्गल"), good: [3, 6, 11] },
  mercury: { name: T("Mercury", "बुध"), good: [2, 4, 6, 8, 10, 11] },
  jupiter: { name: T("Jupiter", "बृहस्पति"), good: [2, 5, 7, 9, 11] },
  venus: { name: T("Venus", "शुक्र"), good: [1, 2, 3, 4, 5, 8, 9, 11, 12] },
  saturn: { name: T("Saturn", "शनि"), good: [3, 6, 11] },
  rahu: { name: T("Rahu", "राहु"), good: [3, 6, 10, 11] },
};
export type Planet = keyof typeof PLANETS;
type Lord = Exclude<Planet, "rahu">;
/** The weekday and colour each ruling planet is traditionally given. */
const LORDS: Record<Lord, { day: Text; colour: Text }> = {
  sun: { day: T("Sunday", "आइतबार"), colour: T("Copper red", "तामे रातो") },
  moon: { day: T("Monday", "सोमबार"), colour: T("White", "सेतो") },
  mars: { day: T("Tuesday", "मङ्गलबार"), colour: T("Red", "रातो") },
  mercury: { day: T("Wednesday", "बुधबार"), colour: T("Green", "हरियो") },
  jupiter: { day: T("Thursday", "बिहीबार"), colour: T("Yellow", "पहेँलो") },
  venus: { day: T("Friday", "शुक्रबार"), colour: T("Bright white", "चम्किलो सेतो") },
  saturn: { day: T("Saturday", "शनिबार"), colour: T("Dark blue", "गाढा नीलो") },
};
export type Positions = Record<Planet, { longitude: number }>;

const AREAS = {
  work: T("Work and study", "काम र पढाइ"),
  money: T("Money", "धन"),
  home: T("Home and love", "घर र माया"),
  health: T("Health", "स्वास्थ्य"),
};
type Area = keyof typeof AREAS;

/** Fast planets speak for short periods, slow ones for long. The first one leads. */
export const PERIODS: Record<string, { name: Text; planets: Planet[]; areas: Record<Area, Planet> }> = {
  daily: { name: T("Daily", "दैनिक"), planets: ["moon"], areas: { work: "moon", money: "moon", home: "moon", health: "moon" } },
  weekly: { name: T("Weekly", "साप्ताहिक"), planets: ["mercury", "venus", "moon"], areas: { work: "mercury", money: "mercury", home: "venus", health: "moon" } },
  monthly: { name: T("Monthly", "मासिक"), planets: ["sun", "mars"], areas: { work: "sun", money: "sun", home: "mars", health: "mars" } },
  yearly: { name: T("Yearly", "वार्षिक"), planets: ["jupiter", "saturn", "rahu"], areas: { work: "saturn", money: "jupiter", home: "jupiter", health: "rahu" } },
};

/**
 * The day whose sunrise stands for the period around `today`: weeks run Sunday to Saturday, months and years are Bikram Sambat.
 * shortcut: one reading from the middle of the period, split it if sign changes within a month or year should show.
 */
export function readingDay(period: string, today = nepalToday()) {
  const { y, m } = toBs(today);
  if (period === "weekly") return addDays(today, 3 - new Date(today).getUTCDay());
  if (period === "monthly") return toAd({ y, m, d: 15 });
  if (period === "yearly") return toAd({ y, m: 6, d: 1 });
  return today;
}

/** The reading for one rashi: the leading planet gives the summary, and planets that say the same thing share a paragraph. */
export function reading(rashi: number, period: string, positions: Positions) {
  const { planets, areas } = PERIODS[period];
  const stand = (id: Planet) => {
    const house = ((Math.floor(positions[id].longitude / 30) - rashi + 12) % 12) + 1;
    const good = PLANETS[id].good.includes(house);
    return { house, good, text: HOUSES[house - 1][good ? 0 : 1]! };
  };
  const paragraphs: { house: number; good: boolean; planets: Text[]; text: Text }[] = [];
  for (const id of planets) {
    const { house, good, text } = stand(id);
    const same = paragraphs.find((p) => p.text === text.detail);
    if (same) same.planets.push(PLANETS[id].name);
    else paragraphs.push({ house, good, planets: [PLANETS[id].name], text: text.detail });
  }
  const lord = RASHIS[rashi].lord;
  return {
    good: paragraphs[0].good,
    summary: stand(planets[0]).text.summary,
    paragraphs,
    areas: (Object.keys(AREAS) as Area[]).map((id) => ({ name: AREAS[id], text: stand(areas[id]).text[id] })),
    lord: { name: PLANETS[lord].name, ...LORDS[lord] },
  };
}

/** Where every planet stands, for drawing the wheel. */
export const sky = (period: string, positions: Positions) =>
  (Object.keys(PLANETS) as Planet[]).map((id) => ({ id, name: PLANETS[id].name, longitude: positions[id].longitude, active: PERIODS[period].planets.includes(id) }));

export async function fetchPositions(day: string): Promise<Positions> {
  const datetime = new Date(sunTimes(day).rise).toISOString();
  // Positions for a given instant never change, so each is fetched once.
  const res = await fetch(`https://freehoroscopeapi.com/api/v1/planetary-positions?zodiac=sidereal&datetime=${datetime}`, { cache: "force-cache", signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Planet positions: HTTP ${res.status}`);
  const { bodies } = await res.json();
  for (const id of Object.keys(PLANETS)) {
    const longitude = bodies?.[id]?.longitude;
    if (!(longitude >= 0 && longitude < 360)) throw new Error(`Planet positions: no usable longitude for ${id}`);
  }
  return bodies;
}
