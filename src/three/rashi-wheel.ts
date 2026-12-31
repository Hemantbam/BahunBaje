import * as THREE from "three";
import type { Planet } from "@/lib/rashifal";
import { diyo, glowTexture } from "./models";
import { createStage } from "./stage";

const STEP = Math.PI / 6;
const TURN = Math.PI * 2;
const [INNER, OUTER] = [2.2, 3.3];

/** Orbits run outward from the diyo, so planets in one rashi never overlap. */
const BODIES: Record<Planet, { color: number; size: number; orbit: number }> = {
  moon: { color: 0xf4eddc, size: 0.13, orbit: 0.74 },
  mercury: { color: 0x7fb58a, size: 0.08, orbit: 0.94 },
  venus: { color: 0xfbe3b0, size: 0.11, orbit: 1.13 },
  sun: { color: 0xffa62b, size: 0.16, orbit: 1.34 },
  mars: { color: 0xd8452b, size: 0.1, orbit: 1.54 },
  jupiter: { color: 0xe0a45c, size: 0.15, orbit: 1.73 },
  saturn: { color: 0x8fa3c4, size: 0.12, orbit: 1.92 },
  rahu: { color: 0x7a6a86, size: 0.09, orbit: 2.08 },
};

function emblem(glyph: string, name: string, font: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.strokeStyle = ctx.fillStyle = "#fff3d6";
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.font = `700 54px ${font}`;
  ctx.textAlign = "center";
  ctx.fillText(name, 128, 222, 240);
  ctx.translate(56, 14);
  ctx.scale(6, 6);
  ctx.lineWidth = 1.7;
  ctx.stroke(new Path2D(glyph));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export type WheelOptions = {
  rashis: { name: string; glyph: string }[];
  planets: { id: Planet; longitude: number; active: boolean }[];
  selected: number;
  still: boolean;
  /** Name tags for the active planets, in the order `planets` lists them. */
  labels: () => (HTMLElement | null)[];
  onPick: (index: number) => void;
};

/** The twelve rashis as a brass and enamel wheel, with the planets where they stand. Drag to turn it, or tap a rashi. */
export function createWheel(canvas: HTMLCanvasElement, options: WheelOptions) {
  let size = [1, 1];
  const stage = createStage(canvas, (w, h) => {
    size = [w, h];
    const back = Math.max(0.86, 1 / (w / h));
    stage.camera.position.set(0, 9.6 * back, 9 * back);
    stage.camera.lookAt(0, 0, 0.12);
  });
  const { scene, camera } = stage;
  scene.environmentIntensity = 0.6;

  const wheel = new THREE.Group();
  scene.add(wheel);

  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.27, metalness: 1 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(OUTER + 0.1, OUTER - 0.05, 0.14, 120), new THREE.MeshStandardMaterial({ color: 0x5a2a16, roughness: 0.85, metalness: 0.2 }));
  plate.position.y = -0.08;
  plate.receiveShadow = true;
  wheel.add(plate);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(OUTER + 0.1, 0.055, 16, 160), brass);
  rim.rotation.x = Math.PI / 2;
  wheel.add(rim);

  // Every sector is modelled facing the viewer, then turned to its place.
  const half = STEP / 2 - 0.012;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, OUTER - 0.04, -Math.PI / 2 - half, -Math.PI / 2 + half, false);
  shape.absarc(0, 0, INNER + 0.04, -Math.PI / 2 + half, -Math.PI / 2 - half, true);
  const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 20 });
  slab.rotateX(-Math.PI / 2);
  const font = getComputedStyle(canvas).fontFamily;
  const enamel = new THREE.Color(0x5c1013);
  const chosen = new THREE.Color(0xb85a04);
  const sectors = options.rashis.map(({ name, glyph }, i) => {
    const group = new THREE.Group();
    group.rotation.y = i * STEP;
    const face = new THREE.MeshStandardMaterial({ color: enamel, roughness: 0.32, metalness: 0.1 });
    const mesh = new THREE.Mesh(slab, [face, brass]);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.index = i;
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98), new THREE.MeshBasicMaterial({ map: emblem(glyph, name, font), transparent: true, toneMapped: false }));
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(0, 0.156, (INNER + OUTER) / 2);
    group.add(mesh, mark);
    wheel.add(group);
    return { group, mesh, face, level: 0 };
  });

  const orbitLine = new THREE.MeshStandardMaterial({ color: 0xc5a253, roughness: 0.4, metalness: 1 });
  const planets = options.planets.map(({ id, longitude, active }) => {
    const { color, size: radius, orbit } = BODIES[id];
    const ring = new THREE.Mesh(new THREE.TorusGeometry(orbit, 0.006, 6, 120), orbitLine);
    ring.rotation.x = Math.PI / 2;
    // A rashi is drawn around its middle, 15 degrees in.
    const a = ((longitude - 15) / 30) * STEP;
    const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), new THREE.MeshStandardMaterial({ color, roughness: 0.55, emissive: color, emissiveIntensity: active ? 0.55 : 0.05 }));
    body.position.set(Math.sin(a) * orbit, 0.24, Math.cos(a) * orbit);
    body.castShadow = true;
    if (id === "saturn") {
      const band = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.65, 0.014, 8, 48), brass);
      band.rotation.x = 1.2;
      body.add(band);
    }
    if (active) {
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      glow.scale.setScalar(radius * 6.5);
      body.add(glow);
    }
    wheel.add(ring, body);
    return { body, active };
  });
  const tagged = planets.filter((p) => p.active);

  // The diyo stays still while the wheel turns around it.
  const { group: lamp, flame } = diyo();
  lamp.scale.setScalar(1.15);
  lamp.position.set(0, 0, -0.1);
  scene.add(lamp);
  const fire = new THREE.PointLight(0xffb066, 3.2, 7, 1.6);
  fire.position.set(0, 0.95, 0.3);
  scene.add(fire);

  const key = new THREE.DirectionalLight(0xffe2ba, 1.9);
  key.position.set(-4, 8, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -4;
  key.shadow.camera.right = key.shadow.camera.top = 4;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);

  let selected = options.selected;
  let turn = -selected * STEP - (options.still ? 0 : 2.4);
  let dragging = false;
  let travelled = 0;
  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const slabs = sectors.map((s) => s.mesh);
  const hit = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(slabs)[0]?.object.userData.index as number | undefined;
  };
  const down = (e: PointerEvent) => {
    dragging = true;
    travelled = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    travelled += Math.abs(e.movementX);
    turn += (e.movementX / size[0]) * 3.4;
  };
  const release = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    const index = travelled < 6 ? (e.type === "pointerup" ? hit(e) : undefined) : ((Math.round(-turn / STEP) % 12) + 12) % 12;
    if (index !== undefined && index !== selected) options.onPick(index);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  const point = new THREE.Vector3();
  stage.start((time, delta) => {
    if (!dragging) {
      // The short way round.
      const gap = THREE.MathUtils.euclideanModulo(-selected * STEP - turn + Math.PI, TURN) - Math.PI;
      turn += options.still ? gap : gap * (1 - Math.exp(-delta * 4.5));
    }
    wheel.rotation.y = turn;
    sectors.forEach((s, i) => {
      const target = i === selected ? 1 : 0;
      s.level = options.still ? target : s.level + (target - s.level) * (1 - Math.exp(-delta * 7));
      s.group.position.y = s.level * 0.2;
      s.face.color.lerpColors(enamel, chosen, s.level);
    });
    const now = options.still ? 0 : time;
    const flicker = 1 + Math.sin(now * 9) * 0.05 + Math.sin(now * 23) * 0.035;
    flame.scale.set(1.2, 1.3 * flicker, 1.2);
    fire.intensity = 3.2 * flicker;

    camera.updateMatrixWorld();
    wheel.updateMatrixWorld();
    const labels = options.labels();
    tagged.forEach(({ body }, i) => {
      const label = labels[i];
      if (!label) return;
      body.getWorldPosition(point).project(camera);
      label.style.transform = `translate(${((point.x + 1) / 2) * size[0]}px, ${((1 - point.y) / 2) * size[1]}px)`;
    });
  });

  return {
    select(index: number) {
      selected = index;
    },
    dispose() {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", release);
      stage.dispose();
    },
  };
}
