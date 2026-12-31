/**
 * Panchanga for Kathmandu, from the positions of the sun and moon (Meeus, Astronomical Algorithms, shortened series).
 * Tithi, nakshatra, yoga and karana end times are good to a few minutes. All instants are Unix milliseconds.
 */
const DAY = 86400000;
const LAT = 27.7172;
const LON = 85.324;
const RAD = Math.PI / 180;
const sin = (deg: number) => Math.sin(deg * RAD);
const cos = (deg: number) => Math.cos(deg * RAD);
const turn = (deg: number) => ((deg % 360) + 360) % 360;

/** Nepal moved from UTC+5:30 to UTC+5:45 on 1 January 1986. */
const offset = (iso: string) => (iso < "1986-01-01" ? 5.5 : 5.75) * 3600000;
/** The instant of a Nepal clock hour on a date. */
export const at = (iso: string, hour: number) => Date.parse(iso) + hour * 3600000 - offset(iso);
export const nepalToday = () => new Date(Date.now() + 5.75 * 3600000).toISOString().slice(0, 10);

/** Julian centuries since 2000, with 69 s added for the drift between clock time and ephemeris time. */
const centuries = (ms: number) => (ms + 69000 - Date.UTC(2000, 0, 1, 12)) / (DAY * 36525);

function sun(ms: number) {
  const T = centuries(ms);
  const M = 357.52911 + 35999.05029 * T;
  return turn(280.46646 + 36000.76983 * T + (1.914602 - 0.004817 * T) * sin(M) + 0.019993 * sin(2 * M) + 0.000289 * sin(3 * M) - 0.00569);
}

/** Coefficient, then multiples of D (elongation), M (sun), M' (moon) and F (latitude). */
const MOON = [
  [6.288774, 0, 0, 1, 0], [1.274027, 2, 0, -1, 0], [0.658314, 2, 0, 0, 0], [0.213618, 0, 0, 2, 0], [-0.185116, 0, 1, 0, 0],
  [-0.114332, 0, 0, 0, 2], [0.058793, 2, 0, -2, 0], [0.057066, 2, -1, -1, 0], [0.053322, 2, 0, 1, 0], [0.045758, 2, -1, 0, 0],
  [-0.040923, 0, 1, -1, 0], [-0.03472, 1, 0, 0, 0], [-0.030383, 0, 1, 1, 0], [0.015327, 2, 0, 0, -2], [-0.012528, 0, 0, 1, 2],
  [0.01098, 0, 0, 1, -2], [0.010675, 4, 0, -1, 0], [0.010034, 0, 0, 3, 0], [0.008548, 4, 0, -2, 0], [-0.007888, 2, 1, -1, 0],
  [-0.006766, 2, 1, 0, 0], [-0.005163, 1, 0, -1, 0], [0.004987, 1, 1, 0, 0], [0.004036, 2, -1, 1, 0], [0.003994, 2, 0, 2, 0],
];
function moon(ms: number) {
  const T = centuries(ms);
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const N = 134.9633964 + 477198.8675055 * T;
  const F = 93.272095 + 483202.0175233 * T;
  return turn(MOON.reduce((sum, [c, d, m, n, f]) => sum + c * sin(d * D + m * M + n * N + f * F), 218.3164477 + 481267.88123421 * T));
}

/** Lahiri ayanamsa: the gap between the tropical zodiac and the sidereal one the patro uses. */
const ayanamsa = (ms: number) => 23.853 + 1.39697 * centuries(ms);
const siderealSun = (ms: number) => turn(sun(ms) - ayanamsa(ms));
const elongation = (ms: number) => turn(moon(ms) - sun(ms));

/** 1–15 is the bright fortnight ending at Purnima, 16–30 the dark one ending at Aunsi. */
export const tithiAt = (ms: number) => Math.floor(elongation(ms) / 12) + 1;

const MONTH_RATE = 12.190749;
function newMoon(near: number) {
  let ms = near;
  for (let i = 0; i < 6; i++) ms -= ((((elongation(ms) + 180) % 360) - 180) / MONTH_RATE) * DAY;
  return ms;
}

/** The lunar month running from new moon to new moon, 0 = Baisakh. It is adhik when the sun changes no sign in it, and kshaya, standing for the next month too, when it changes two. */
export function lunarMonth(ms: number) {
  const start = newMoon(ms - (elongation(ms) / MONTH_RATE) * DAY);
  const sign = Math.floor(siderealSun(start) / 30);
  const crossed = (Math.floor(siderealSun(newMoon(start + 29.53 * DAY)) / 30) - sign + 12) % 12;
  return { month: sign, adhik: crossed === 0, kshaya: crossed === 2 };
}

/** Sunrise and sunset in Kathmandu, with the sun's upper edge on a flat horizon. */
export function sunTimes(iso: string) {
  const noon = Date.parse(iso) + (12 - LON / 15) * 3600000;
  const T = centuries(noon);
  const long = sun(noon);
  const tilt = 23.4393 - 0.013 * T;
  const ascension = turn(Math.atan2(cos(tilt) * sin(long), cos(long)) / RAD);
  const early = ((turn(280.46646 + 36000.76983 * T - ascension + 180) - 180) / 360) * DAY;
  const dec = Math.asin(sin(tilt) * sin(long));
  const half = (Math.acos((sin(-0.833) - sin(LAT) * Math.sin(dec)) / (cos(LAT) * Math.cos(dec))) / RAD / 360) * DAY;
  return { rise: noon - early - half, set: noon - early + half };
}

/** Which of the equal parts of the circle an angle is in, and when it leaves that part. */
function part(angle: (ms: number) => number, size: number, rate: number, from: number) {
  const index = Math.floor(angle(from) / size);
  let ends = from;
  for (let i = 0; i < 8; i++) ends += ((turn((index + 1) * size - angle(ends) + 180) - 180) / rate) * DAY;
  return { index, ends };
}

/** The five limbs as they stand at sunrise, which is what names the day. */
export function panchanga(iso: string) {
  const { rise, set } = sunTimes(iso);
  return {
    rise,
    set,
    tithi: part(elongation, 12, MONTH_RATE, rise),
    nakshatra: part((ms) => turn(moon(ms) - ayanamsa(ms)), 360 / 27, 13.176358, rise),
    yoga: part((ms) => turn(moon(ms) + sun(ms) - 2 * ayanamsa(ms)), 360 / 27, 14.162, rise),
    karana: part(elongation, 6, MONTH_RATE, rise),
    lunar: lunarMonth(rise),
  };
}
