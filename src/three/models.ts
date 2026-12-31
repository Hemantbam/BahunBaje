import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Model } from "@/lib/data";

/* Everything on the altar is modelled in code, so there are no model files to download. */

const std = (color: number, roughness: number, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const brass = () => std(0xd9a441, 0.27, 1);
const copper = () => std(0xc8693c, 0.3, 1);

/** Small repeatable random generator, so the altar looks the same on every visit. */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lathe(points: [number, number][], material: THREE.Material, smooth = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
  const profile = curve.getPoints(smooth).map((p) => new THREE.Vector2(Math.max(p.x, 0), p.y));
  material.side = THREE.DoubleSide;
  return new THREE.Mesh(new THREE.LatheGeometry(profile, 56), material);
}

function shadows<O extends THREE.Object3D>(object: O) {
  object.traverse((o) => {
    if (o instanceof THREE.Mesh && !(o.material instanceof THREE.MeshBasicMaterial)) o.castShadow = o.receiveShadow = true;
  });
  return object;
}

function add(parent: THREE.Object3D, child: THREE.Object3D, x = 0, y = 0, z = 0) {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}

function leafGeometry(length: number, width: number, droop: number) {
  const geo = new THREE.PlaneGeometry(1, 1, 4, 12);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5;
    const side = p.getX(i) * 2;
    const half = width * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.8) + 0.004;
    p.setXYZ(i, side * half, t * length * (1 - droop * 0.25 * t), -droop * length * t * t + Math.abs(side) * half * 0.35);
  }
  geo.computeVertexNormals();
  return geo;
}

function coconut() {
  const group = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.27, 40, 32);
  const p = geo.attributes.position;
  const rnd = random(4);
  const ridges = Array.from({ length: 60 }, () => rnd() * 0.012);
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)) + Math.PI;
    const k = 1 + ridges[Math.floor((a / (2 * Math.PI)) * 59.9)] * 3;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * 1.18, p.getZ(i) * k);
  }
  geo.computeVertexNormals();
  add(group, new THREE.Mesh(geo, std(0x6b3f1f, 0.95)), 0, 0.3);
  for (let i = 0; i < 22; i++) {
    const fibre = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.2 + rnd() * 0.1, 4), std(0x9a6a3a, 1));
    add(group, fibre, (rnd() - 0.5) * 0.1, 0.68, (rnd() - 0.5) * 0.1);
    fibre.rotation.set((rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7);
  }
  return group;
}

function kalash(leaves: boolean) {
  const group = new THREE.Group();
  group.add(
    lathe(
      [[0, 0.02], [0.3, 0], [0.33, 0.04], [0.24, 0.1], [0.34, 0.2], [0.53, 0.42], [0.57, 0.6], [0.47, 0.8], [0.29, 0.93], [0.26, 1.02], [0.33, 1.1], [0.42, 1.14], [0.41, 1.17], [0.3, 1.13], [0.22, 1.0]],
      copper(), 90,
    ),
  );
  for (const [r, y, t] of [[0.565, 0.55, 0.014], [0.55, 0.66, 0.01], [0.285, 0.98, 0.022]] as const) {
    const ring = add(group, new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 64), brass()), 0, y);
    ring.rotation.x = Math.PI / 2;
  }
  // Raksha thread wound around the neck.
  for (let i = 0; i < 4; i++) {
    const thread = add(group, new THREE.Mesh(new THREE.TorusGeometry(0.3 + (i % 2) * 0.008, 0.011, 6, 48), std(i % 2 ? 0xe2a52a : 0xb3161b, 0.9)), 0, 0.9 + i * 0.02);
    thread.rotation.x = Math.PI / 2 + (i - 1.5) * 0.02;
  }
  // Tika dots on the body.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const dot = add(group, new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), std(i % 2 ? 0xf6e7c8 : 0xb3161b, 0.9)), Math.sin(a) * 0.52, 0.42, Math.cos(a) * 0.52);
    dot.scale.setScalar(i % 2 ? 0.55 : 1);
  }
  if (leaves) {
    const geo = leafGeometry(0.66, 0.1, 0.55);
    for (let i = 0; i < 9; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 9) * Math.PI * 2;
      const leaf = new THREE.Mesh(geo, std(i % 3 ? 0x2f6a2c : 0x47832f, 0.55, 0, { side: THREE.DoubleSide }));
      leaf.position.set(0, 1.08, 0.2);
      leaf.rotation.x = 0.85 + (i % 2) * 0.16;
      pivot.add(leaf);
      group.add(pivot);
    }
    add(group, coconut(), 0, 1.03);
  }
  return group;
}

const FLAME = [[0, 0], [0.034, 0.03], [0.05, 0.085], [0.036, 0.17], [0.014, 0.25], [0, 0.31]] as const;

function flameGeometry() {
  const geo = new THREE.LatheGeometry(new THREE.SplineCurve(FLAME.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(24), 20);
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const [base, heart, tip] = [new THREE.Color(0xff7a1a), new THREE.Color(0xfff6d0), new THREE.Color(0xffb545)];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 0.31;
    if (t < 0.3) c.lerpColors(base, heart, t / 0.3);
    else c.lerpColors(heart, tip, Math.max(0, (t - 0.55) / 0.45));
    c.toArray(colors, i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

export function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  // Opaque and black at the rim: additive blending then adds nothing there.
  for (let i = 0; i <= 12; i++) {
    const k = (1 - i / 12) ** 2.6;
    gradient.addColorStop(i / 12, `rgb(${Math.round(165 * k)},${Math.round(105 * k * k)},${Math.round(38 * k * k)})`);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A clay lamp. `flame` scales from 0 (unlit) to 1. */
export function diyo() {
  const group = new THREE.Group();
  const bowl = lathe([[0, 0], [0.15, 0], [0.2, 0.03], [0.28, 0.12], [0.305, 0.165], [0.285, 0.17], [0.22, 0.11], [0.12, 0.06], [0, 0.05]], std(0xa9502c, 0.92));
  const p = bowl.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    // Pinch the rim into a spout for the wick.
    const a = Math.atan2(p.getX(i), p.getZ(i));
    const r = Math.hypot(p.getX(i), p.getZ(i));
    p.setZ(i, p.getZ(i) + Math.exp(-(a * a) / 0.1) * 0.13 * Math.pow(r / 0.3, 2));
  }
  bowl.geometry.computeVertexNormals();
  group.add(bowl);
  const oil = add(group, new THREE.Mesh(new THREE.CircleGeometry(0.245, 40), std(0xb87a1c, 0.3)), 0, 0.128);
  oil.rotation.x = -Math.PI / 2;
  const wick = add(group, new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.24, 8), std(0xf3e6cd, 1)), 0, 0.165, 0.25);
  wick.rotation.x = 1.25;
  const flame = new THREE.Group();
  flame.add(new THREE.Mesh(flameGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false })));
  // No depth test: the sprite dips below the floor, which would cut it with a hard line.
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, toneMapped: false }));
  glow.scale.setScalar(1.5);
  add(flame, glow, 0, 0.13);
  add(group, flame, 0, 0.19, 0.36);
  return { group: shadows(group), flame };
}

/** One marigold head as a single geometry, so dozens can be instanced. */
export function marigoldGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const rnd = random(11);
  for (const [count, tilt, radius, size, y] of [[15, 1.45, 0.05, 0.13, 0.02], [15, 1.1, 0.045, 0.125, 0.045], [12, 0.75, 0.035, 0.11, 0.065], [9, 0.4, 0.02, 0.09, 0.075], [5, 0.1, 0.008, 0.07, 0.08]]) {
    for (let i = 0; i < count; i++) {
      const petal = new THREE.PlaneGeometry(size * 0.75, size, 3, 2);
      const p = petal.attributes.position;
      const shade = new Float32Array(p.count * 3);
      for (let v = 0; v < p.count; v++) {
        const t = p.getY(v) / size + 0.5;
        p.setX(v, p.getX(v) * (0.45 + 0.75 * t));
        p.setY(v, p.getY(v) + size / 2);
        p.setZ(v, Math.cos(v * 2.4) * 0.012 * t);
        shade.fill(0.55 + 0.45 * t, v * 3, v * 3 + 3);
      }
      petal.setAttribute("color", new THREE.BufferAttribute(shade, 3));
      petal.rotateX(tilt + (rnd() - 0.5) * 0.25);
      petal.translate(0, y, radius);
      petal.rotateY((i / count) * Math.PI * 2 + rnd() * 0.4);
      parts.push(petal);
    }
  }
  const merged = mergeGeometries(parts);
  merged.computeVertexNormals();
  return merged;
}

export function marigolds(places: { x: number; y?: number; z: number; scale?: number; tilt?: number }[], seed = 2) {
  const mesh = new THREE.InstancedMesh(marigoldGeometry(), std(0xffffff, 0.75, 0, { side: THREE.DoubleSide, vertexColors: true }), places.length);
  const rnd = random(seed);
  const dummy = new THREE.Object3D();
  const shades = [0xff8a00, 0xffa50a, 0xf26a00, 0xffc21a].map((c) => new THREE.Color(c));
  places.forEach(({ x, y = 0, z, scale = 1, tilt = 0.25 }, i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set((rnd() - 0.5) * 2 * tilt, rnd() * 6, (rnd() - 0.5) * 2 * tilt);
    dummy.scale.setScalar(scale * (0.9 + rnd() * 0.25));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, shades[Math.floor(rnd() * shades.length)]);
  });
  return shadows(mesh);
}

/** Many small things piled into a low cone. */
function heap(geometry: THREE.BufferGeometry, material: THREE.Material, count: number, radius: number, height: number, seed: number) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  const rnd = random(seed);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const r = radius * Math.sqrt(rnd());
    const a = rnd() * Math.PI * 2;
    dummy.position.set(Math.cos(a) * r, height * (1 - (r / radius) ** 2) * (0.75 + rnd() * 0.25), Math.sin(a) * r);
    dummy.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    dummy.scale.setScalar(0.8 + rnd() * 0.4);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  return mesh;
}

function mound(color: number, radius: number, height: number) {
  return lathe([[radius, 0], [radius * 0.75, height * 0.4], [radius * 0.35, height * 0.85], [0, height]], std(color, 1), 16);
}

export function ricePile(radius: number, height: number, count: number) {
  const group = new THREE.Group();
  group.add(mound(0xe9dcc0, radius * 0.96, height));
  group.add(heap(new THREE.CapsuleGeometry(0.009, 0.03, 2, 5), std(0xfff6e2, 0.7), count, radius, height * 1.05, 5));
  return shadows(group);
}

function bowlOf(filling: THREE.Object3D, level: number) {
  const group = new THREE.Group();
  group.add(lathe([[0, 0.01], [0.13, 0], [0.15, 0.02], [0.23, 0.1], [0.27, 0.19], [0.255, 0.19], [0.2, 0.1], [0, 0.05]], brass()));
  add(group, filling, 0, level);
  return group;
}

function liquid(color: number, roughness: number) {
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.243, 40), std(color, roughness));
  disc.rotation.x = -Math.PI / 2;
  return disc;
}

function apple(color: number) {
  const group = new THREE.Group();
  group.add(lathe([[0, 0.03], [0.05, 0], [0.12, 0.04], [0.155, 0.14], [0.13, 0.23], [0.06, 0.255], [0, 0.22]], std(color, 0.35)));
  add(group, new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.08, 6), std(0x4a2c14, 1)), 0, 0.26);
  return group;
}

function bananas() {
  const group = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.12, -0.27), new THREE.Vector3(0.18, 0.02, 0), new THREE.Vector3(0.02, 0.13, 0.29));
    const geo = new THREE.TubeGeometry(curve, 20, 0.052, 7);
    const p = geo.attributes.position;
    const center = new THREE.Vector3();
    for (let v = 0; v < p.count; v++) {
      const t = Math.floor(v / 8) / 20;
      curve.getPoint(t, center);
      const k = Math.min(1, 0.22 + Math.sin(Math.PI * t) * 1.5);
      p.setXYZ(v, center.x + (p.getX(v) - center.x) * k, center.y + (p.getY(v) - center.y) * k, center.z + (p.getZ(v) - center.z) * k);
    }
    geo.computeVertexNormals();
    const banana = add(group, new THREE.Mesh(geo, std(0xf0bd2e, 0.5)), i * 0.075 - 0.14, i * 0.012, 0);
    banana.rotation.y = (i - 1.5) * 0.13;
  }
  return group;
}

const builders: Record<Model, () => THREE.Object3D> = {
  kalash: () => {
    const g = kalash(false);
    g.scale.setScalar(0.72);
    return g;
  },
  coconut: () => {
    const g = coconut();
    g.scale.setScalar(0.8);
    return g;
  },
  diya: () => {
    // The glow only blends over a dark scene; this lamp is shown on a light page.
    const { group, flame } = diyo();
    flame.children[1].visible = false;
    group.scale.setScalar(0.85);
    group.rotation.y = 0.5;
    return group;
  },
  flowers: () => marigolds([{ x: 0, z: -0.12 }, { x: 0.15, z: 0.04 }, { x: -0.15, z: 0.02 }, { x: 0.02, z: 0.16 }, { x: 0.01, y: 0.09, z: 0.02 }].map((p) => ({ ...p, scale: 1.05 }))),
  fruits: () => {
    const g = new THREE.Group();
    add(g, bananas(), -0.08, 0, 0);
    add(g, apple(0xb3201d), 0.2, 0, -0.1).scale.setScalar(0.85);
    add(g, apple(0xd9791b), 0.2, 0, 0.16).scale.setScalar(0.8);
    return g;
  },
  rice: () => bowlOf(ricePile(0.22, 0.09, 500), 0.13),
  betel: () => {
    const g = new THREE.Group();
    const nut = new THREE.SphereGeometry(0.058, 14, 10);
    [[0, 0], [0.12, 0.02], [-0.11, 0.05], [0.05, 0.12], [-0.05, -0.11], [0.08, -0.1], [-0.07, 0.15]].forEach(([x, z]) => add(g, new THREE.Mesh(nut, std(0x8a4b25, 0.7)), x, 0.05, z));
    add(g, new THREE.Mesh(nut, std(0x9c5a30, 0.7)), 0.01, 0.14, 0.02);
    return g;
  },
  incense: () => {
    const g = new THREE.Group();
    g.add(lathe([[0, 0], [0.13, 0], [0.14, 0.03], [0.07, 0.07], [0.06, 0.12], [0, 0.13]], brass(), 20));
    for (let i = 0; i < 3; i++) {
      const stick = new THREE.Group();
      add(stick, new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.25, 6), std(0xc79a5b, 1)), 0, 0.12);
      add(stick, new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), std(0x4b3022, 1)), 0, 0.48);
      add(stick, new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff5a1f })), 0, 0.735);
      stick.rotation.set((i - 1) * 0.16, 0, (i - 1) * -0.2);
      add(g, stick, 0, 0.08);
    }
    return g;
  },
  ghee: () => bowlOf(liquid(0xf2c44d, 0.25), 0.15),
  panchamrit: () => {
    const g = bowlOf(liquid(0xfdf3df, 0.35), 0.15);
    const leaf = add(g, new THREE.Mesh(leafGeometry(0.13, 0.03, 0.1), std(0x3f7a33, 0.6, 0, { side: THREE.DoubleSide })), 0.02, 0.16, 0.05);
    leaf.rotation.x = -Math.PI / 2;
    return g;
  },
  tika: () => {
    const g = new THREE.Group();
    add(g, bowlOf(mound(0xc3121f, 0.2, 0.12), 0.12), -0.13, 0, 0).scale.setScalar(0.72);
    add(g, bowlOf(mound(0xeda31c, 0.2, 0.12), 0.12), 0.18, 0, 0.12).scale.setScalar(0.6);
    return g;
  },
  leaves: () => {
    const g = new THREE.Group();
    const rnd = random(9);
    for (let i = 0; i < 12; i++) {
      const leaf = new THREE.Mesh(leafGeometry(0.24, 0.065, 0.2), std(i % 2 ? 0x3c7a35 : 0x5a9440, 0.6, 0, { side: THREE.DoubleSide }));
      add(g, leaf, (rnd() - 0.5) * 0.16, 0.02 + i * 0.008, (rnd() - 0.5) * 0.16);
      leaf.rotation.set(-1.35, 0, rnd() * 6);
    }
    return g;
  },
};

export const build = (model: Model) => shadows(builders[model]());
export const altarKalash = () => shadows(kalash(true));

export function thali(radius: number) {
  const plate = lathe([[0, 0.02], [radius * 0.55, 0.02], [radius * 0.86, 0.025], [radius * 0.93, 0.06], [radius, 0.13], [radius * 1.03, 0.135], [radius * 1.03, 0.115], [radius * 0.95, 0.03], [radius * 0.85, 0]], brass(), 70);
  return shadows(plate);
}
