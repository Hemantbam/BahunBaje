// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { bookingDate, isoDay, longDate } from "./dates.ts";
import { formatPrice } from "./money.ts";
import { rekhi, seedOf } from "./rekhi.ts";
import { panchanga } from "./panchanga.ts";
import { eventsOf, FIRST_DAY, FIRST_YEAR, isWeekend, LAST_DAY, LAST_YEAR, NAKSHATRA, reminders, tithiName, toAd, toBs, YOGA } from "./patro.ts";
import { PERIODS, RASHIS, reading, readingDay, type Positions } from "./rashifal.ts";
import { astrologers, festivals, items, priests, rituals } from "./data.ts";

test("booking dates respect the past and the days worked", () => {
  const sunday = "2027-01-03";
  assert.equal(bookingDate(sunday, [0], "en", "2027-01-01"), "");
  assert.match(bookingDate(sunday, [1], "en", "2027-01-01"), /Mon/);
  assert.match(bookingDate("2026-12-31", [4], "en", "2027-01-01"), /later/);
  assert.equal(isoDay(new Date(2027, 0, 3, 0, 5)), sunday);
});

test("prices convert and mark conversions as approximate", () => {
  assert.equal(formatPrice(125000, "NPR", "en"), "Rs 1,25,000");
  assert.equal(formatPrice(1600, "INR", "en"), "≈ ₹1,000");
  assert.equal(formatPrice(3500, "NPR", "ne"), "रु ३,५००");
  assert.equal(longDate("2027-01-03", "en"), "Sun 3 January 2027");
  assert.equal(longDate("2027-01-03", "ne"), "आइत ३ जनवरी २०२७");
});

test("sample data links up", () => {
  const slugs = new Set(rituals.map((r) => r.slug));
  assert.equal(slugs.size, rituals.length);
  for (const p of priests) for (const r of p.rituals) assert.ok(slugs.has(r), `${p.slug} -> ${r}`);
  for (const r of rituals) {
    assert.ok(priests.some((p) => p.rituals.includes(r.slug)), `${r.slug} has no priest`);
    assert.equal(new Set(r.samagri.map(([id]) => id)).size, r.samagri.length, `${r.slug} repeats an item`);
    for (const [id] of r.samagri) assert.ok(items[id]);
  }
  for (const f of festivals) if (f.ritual) assert.ok(slugs.has(f.ritual));
  for (const a of astrologers) assert.equal(a.from, Math.min(...Object.values(a.offers)), a.slug);
});

test("every rekhi seed draws finite geometry", () => {
  const seeds = [...Array(60).keys(), 2 ** 32 - 1, ...[...priests, ...astrologers, ...rituals].map((x) => seedOf(x.slug))];
  for (const seed of seeds) for (const { d } of rekhi(seed)) assert.doesNotMatch(d, /NaN|Infinity/);
});

test("Bikram Sambat dates convert both ways", () => {
  for (const [ad, y, m, d] of [["1943-04-14", 2000, 1, 1], ["1990-04-14", 2047, 1, 1], ["2015-04-25", 2072, 1, 12], ["2026-10-21", 2083, 7, 4], ["2027-03-21", 2083, 12, 7]] as const) {
    assert.deepEqual(toBs(ad), { y, m: m - 1, d });
    assert.equal(toAd({ y, m: m - 1, d }), ad);
  }
  assert.deepEqual(toBs(FIRST_DAY), { y: FIRST_YEAR, m: 0, d: 1 });
  assert.equal(toBs(LAST_DAY).y, LAST_YEAR);
});

test("calculated holidays match the Home Ministry's list for 2083", () => {
  const gazette: Record<string, string> = {
    "Naya Barsha": "2026-04-14", "Buddha Jayanti, Ubhauli": "2026-05-01", "Workers’ Day": "2026-05-01", "Republic Day": "2026-05-29",
    "Janai Purnima": "2026-08-28", "Gai Jatra": "2026-08-29", "Krishna Janmashtami": "2026-09-04", "Gaura Parva": "2026-09-04", "Haritalika Teej": "2026-09-14",
    "Constitution Day": "2026-09-19", "Indra Jatra": "2026-09-25", Jitiya: "2026-10-04", Ghatasthapana: "2026-10-11", Fulpati: "2026-10-17",
    "Vijaya Dashami": "2026-10-21", "Lakshmi Puja": "2026-11-08", "Bhai Tika": "2026-11-11", "Falgunanda Jayanti": "2026-11-11", Chhath: "2026-11-15",
    "Day of Persons with Disabilities": "2026-12-03", "Yomari Punhi, Udhauli": "2026-12-24", Christmas: "2026-12-25", "Tamu Lhosar": "2026-12-30",
    "Prithvi Jayanti": "2027-01-11", "Maghe Sankranti": "2027-01-15", "Martyrs’ Day": "2027-01-30", "Sonam Lhosar": "2027-02-07", "Saraswati Puja": "2027-02-11",
    "Democracy Day": "2027-02-19", "Maha Shivaratri": "2027-03-06", "Women’s Day": "2027-03-08", "Gyalpo Lhosar": "2027-03-09",
    "Fagu Purnima (Holi)": "2027-03-21", "Holi in the Tarai": "2027-03-22", "Ghode Jatra": "2027-04-06",
  };
  const events = eventsOf(2083);
  for (const [name, day] of Object.entries(gazette)) assert.deepEqual(events.filter((e) => e.name.en === name).map((e) => e.day), [day], name);
  const off = (from: string, to: string) => new Set(events.filter((e) => e.holiday?.en === "Everyone" && e.day >= from && e.day <= to).map((e) => e.day)).size;
  assert.equal(off("2026-10-12", "2026-10-31"), 7, "Dashain");
  assert.equal(off("2026-11-01", "2026-11-14"), 5, "Tihar");
});

test("tithi rules hold in other years", () => {
  const days = (year: number, name: string) => eventsOf(year).filter((e) => e.name.en === name).map((e) => e.day);
  assert.deepEqual(days(2081, "Vijaya Dashami"), ["2024-10-12"]);
  assert.deepEqual(days(2081, "Lakshmi Puja"), ["2024-11-01"]);
  assert.deepEqual(days(2082, "Lakshmi Puja"), ["2025-10-20"]);
  assert.deepEqual(days(2082, "Chhath"), ["2025-10-27"]);
  assert.ok(!eventsOf(2040).some((e) => e.holiday || e.name.en === "Republic Day"));
  for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) for (const name of ["Vijaya Dashami", "Lakshmi Puja", "Haritalika Teej", "Maha Shivaratri"]) assert.equal(days(y, name).length, 1, `${name} ${y}`);
});

test("panchanga matches a published Kathmandu almanac", () => {
  // drikpanchang.com and vedicmarga.com, 28 December 2026, Nepal time.
  const p = panchanga("2026-12-28");
  const near = (ms: number, clock: string) => assert.ok(Math.abs(ms - Date.parse(`2026-12-28T${clock}:00+05:45`)) < 4 * 60000, clock);
  assert.deepEqual([tithiName(p.tithi.index).en, NAKSHATRA[p.nakshatra.index].en, YOGA[p.yoga.index].en], ["Panchami", "Magha", "Priti"]);
  near(p.rise, "06:53"); near(p.set, "17:17"); near(p.tithi.ends, "15:13"); near(p.nakshatra.ends, "16:48"); near(p.yoga.ends, "18:10");
  assert.equal(NAKSHATRA.length, 27);
  assert.ok([...NAKSHATRA, ...YOGA].every((n) => n.ne));
});

test("reminder files are valid calendar text", () => {
  const file = reminders(eventsOf(2083).filter((e) => e.name.en.includes(",")), "en");
  assert.match(file, /SUMMARY:Buddha Jayanti\\, Ubhauli\r\n/);
  assert.equal(file.match(/BEGIN:VEVENT/g)?.length, file.match(/END:VEVENT/g)?.length);
});

test("Sunday is a weekly holiday only since the two-day weekend began", () => {
  assert.deepEqual(["2026-04-04", "2026-04-05", "2026-04-12", "2026-12-26", "2026-12-27", "2026-12-28"].map(isWeekend), [true, false, true, true, true, false]);
});

test("rashifal counts houses from the birth Moon", () => {
  const all = (longitude: number) => Object.fromEntries("sun moon mars mercury jupiter venus saturn rahu".split(" ").map((p) => [p, { longitude }])) as Positions;
  const moon = (rashi: number, longitude: number) => reading(rashi, "daily", all(longitude)).paragraphs.map((l) => [l.house, l.good]);
  assert.deepEqual(moon(0, 0), [[1, true]]);
  assert.deepEqual(moon(4, 141), [[1, true]]);
  assert.deepEqual(moon(11, 0), [[2, false]]);
  assert.deepEqual(moon(0, 359.9), [[12, false]]);
  assert.deepEqual(reading(0, "yearly", all(310)).paragraphs.map((l) => l.planets.length), [3]);
  // Every planet in every house has text to show, in both languages.
  for (const period of Object.keys(PERIODS)) for (const i of RASHIS.keys()) for (let s = 0; s < 12; s++) {
    const r = reading(i, period, all(s * 30));
    for (const text of [r.summary, ...r.paragraphs.map((p) => p.text), ...r.areas.map((a) => a.text)]) assert.ok(text.en && text.ne);
  }
  assert.deepEqual(Object.keys(PERIODS).map((p) => readingDay(p, "2026-12-29")), ["2026-12-29", "2026-12-30", "2026-12-30", "2026-10-18"]);
});
