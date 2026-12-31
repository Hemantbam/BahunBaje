/**
 * Rekhi: the diagram a priest draws on the floor in rice flour before a puja.
 * One geometry source for the SVG emblem and the floor of the 3D scene.
 * Coordinates run from -100 to 100.
 */
export type Stroke = { d: string; width: number; fill?: "saffron" | "maroon" };

const n = (v: number) => v.toFixed(2);
const at = (r: number, a: number) => `${n(r * Math.sin(a))} ${n(-r * Math.cos(a))}`;
const circle = (r: number, x = 0, y = 0) =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;

function petals(count: number, inner: number, outer: number, turn = 0) {
  const step = (2 * Math.PI) / count;
  return Array.from({ length: count }, (_, i) => {
    const a = i * step + turn;
    const belly = inner + (outer - inner) * 0.62;
    return `M${at(inner, a - step / 2)}Q${at(belly, a - step * 0.56)} ${at(outer, a)}Q${at(belly, a + step * 0.56)} ${at(inner, a + step / 2)}`;
  });
}

const star = (points: number, skip: number, r: number) => {
  const step = (2 * Math.PI) / points;
  const loops = skip === 2 && points % 2 === 0 ? 2 : 1;
  return Array.from({ length: loops }, (_, l) =>
    Array.from({ length: points / loops }, (_, i) => `${i ? "L" : "M"}${at(r, (l + i * skip) * step)}`).join("") + "Z",
  ).join("");
};

export function rekhi(seed: number): Stroke[] {
  const count = [8, 12, 16][seed % 3];
  const dots = count * (seed % 2 ? 2 : 3);
  const core = [star(6, 2, 24), star(8, 3, 25), star(8, 2, 25), star(5, 2, 24)][seed % 4];
  const inner = [8, 6, 10, 12][(seed >>> 3) % 4];
  // Outer petals: alternating, all saffron, all red, or left open.
  const outer: Stroke["fill"][] = [["saffron", "maroon"], ["saffron", "saffron"], ["maroon", "maroon"], [undefined, "saffron"]][(seed >>> 6) % 4] as Stroke["fill"][];
  const inside = (seed >>> 9) % 3 === 1 ? "saffron" : undefined;
  const mid = 50 + (seed % 5) * 2;
  return [
    ...petals(count, mid + 6, 88).map((d, i): Stroke => ({ d, width: 1.5, fill: outer[i % 2] })),
    ...petals(inner, 30, mid, Math.PI / inner).map((d): Stroke => ({ d, width: 1.3, fill: inside })),
    { d: core, width: 1.2 },
    { d: circle(28), width: 1.6 },
    { d: circle(6), width: 1.4, fill: "saffron" },
    { d: circle(mid + 3), width: 1.8 },
    { d: circle(mid + 6), width: 0.8 },
    { d: circle(91), width: 1.6 },
    ...Array.from({ length: dots }, (_, i): Stroke => {
      const a = (i / dots) * 2 * Math.PI;
      return { d: circle(1.1, 95.5 * Math.sin(a), -95.5 * Math.cos(a)), width: 0.7 };
    }),
  ];
}

export const seedOf = (text: string) =>
  [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
