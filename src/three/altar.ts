import * as THREE from "three";
import { rekhi } from "@/lib/rekhi";
import { createStage } from "./stage";
import { altarKalash, build, diyo, marigolds, random, ricePile, thali } from "./models";

const RADIUS = 3.1;
const LAMPS = 8;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

function clayTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  const rnd = random(21);
  ctx.fillStyle = "#7a2418";
  ctx.fillRect(0, 0, 1024, 1024);
  // Broad sweeps left by the hand that smeared the clay.
  for (let i = 0; i < 260; i++) {
    ctx.strokeStyle = rnd() > 0.5 ? "rgba(150,58,34,.10)" : "rgba(60,14,10,.12)";
    ctx.lineWidth = 6 + rnd() * 26;
    ctx.beginPath();
    ctx.arc(rnd() * 1024, rnd() * 1024 + 200, 80 + rnd() * 240, rnd() * 6, rnd() * 6 + 1);
    ctx.stroke();
  }
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "rgba(190,96,60,.16)" : "rgba(35,8,6,.2)";
    ctx.fillRect(rnd() * 1024, rnd() * 1024, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

function rekhiTexture(anisotropy: number) {
  const size = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rnd = random(8);
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 200, size / 200);
  ctx.lineCap = ctx.lineJoin = "round";
  const strokes = rekhi(0);
  for (const { d, fill } of strokes) {
    if (!fill) continue;
    ctx.fillStyle = fill === "saffron" ? "rgba(236,150,20,.8)" : "rgba(196,24,30,.8)";
    ctx.fill(new Path2D(d));
  }
  // Three jittered passes read as poured flour instead of a drawn line.
  for (const [alpha, spread, jitter] of [[0.35, 1.9, 0], [0.75, 1, 0.25], [0.9, 0.6, 0.35]]) {
    ctx.strokeStyle = `rgba(255,248,232,${alpha})`;
    for (const { d, width } of strokes) {
      ctx.save();
      ctx.translate((rnd() - 0.5) * jitter, (rnd() - 0.5) * jitter);
      ctx.lineWidth = width * spread * 0.62;
      ctx.stroke(new Path2D(d));
      ctx.restore();
    }
  }
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 26000; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.15 + rnd() * 0.4})`;
    ctx.fillRect(rnd() * 200 - 100, rnd() * 200 - 100, 0.16 + rnd() * 0.2, 0.16 + rnd() * 0.2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

export type AltarOptions = {
  /** 0 at the top of the hero, 1 when it has been scrolled through. */
  progress: () => number;
  still: boolean;
  labels: () => (HTMLElement | null)[];
  onLit: (count: number) => void;
};

/** Points the labels hang from, in the order the page lists them. */
const ANCHORS = [
  new THREE.Vector3(0, 0, 1.3),
  new THREE.Vector3(RADIUS * 0.72, 0, -RADIUS * 0.62),
  new THREE.Vector3(1.75, 0, 2.3),
  new THREE.Vector3(-1.75, 0, 2.3),
  new THREE.Vector3(-RADIUS * 0.72, 0, -RADIUS * 0.62),
];

export function createAltar(canvas: HTMLCanvasElement, options: AltarOptions) {
  let wide = true;
  let size = [1, 1];
  const stage = createStage(canvas, (w, h) => {
    wide = w / h > 1.05;
    size = [w, h];
  });
  const { scene, camera, renderer } = stage;
  const fog = new THREE.Fog(0x2b0c0a, 11, 24);
  scene.fog = fog;
  scene.background = new THREE.Color(0x2b0c0a);
  scene.environmentIntensity = 0.16;

  const floor = new THREE.Mesh(new THREE.CircleGeometry(26, 64), new THREE.MeshStandardMaterial({ map: clayTexture(), roughness: 0.95, envMapIntensity: 0.4 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const SEGMENTS = 180;
  const drawing = new THREE.Mesh(
    new THREE.RingGeometry(0.001, RADIUS * 1.18, SEGMENTS, 1),
    new THREE.MeshStandardMaterial({ map: rekhiTexture(renderer.capabilities.getMaxAnisotropy()), transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  drawing.rotation.x = -Math.PI / 2;
  drawing.position.y = 0.004;
  drawing.receiveShadow = true;
  scene.add(drawing);

  scene.add(ricePile(0.62, 0.12, 1500));
  const kalash = altarKalash();
  kalash.position.y = 0.07;
  scene.add(kalash);

  const ring = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    return { x: Math.sin(a) * 0.92, y: 0.02, z: Math.cos(a) * 0.92, scale: 0.92 };
  });
  scene.add(marigolds(ring));

  const plate = (x: number, z: number, things: [Parameters<typeof build>[0], number, number, number][]) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.add(thali(0.62));
    for (const [model, px, pz, scale] of things) {
      const thing = build(model);
      thing.position.set(px, 0.03, pz);
      thing.scale.multiplyScalar(scale);
      group.add(thing);
    }
    scene.add(group);
  };
  plate(1.75, 1.5, [["tika", -0.2, -0.22, 0.7], ["rice", 0.27, -0.2, 0.7], ["incense", 0.3, 0.25, 0.75], ["betel", -0.2, 0.25, 0.9]]);
  plate(-1.75, 1.5, [["fruits", 0, 0, 1.15]]);

  const lamps = Array.from({ length: LAMPS }, (_, i) => {
    const a = ((i + 0.5) / LAMPS) * Math.PI * 2;
    const { group, flame } = diyo();
    group.position.set(Math.sin(a) * RADIUS * 0.94, 0, Math.cos(a) * RADIUS * 0.94);
    group.rotation.y = a;
    group.scale.setScalar(1.12);
    const light = new THREE.PointLight(0xff9a3d, 0, 9, 1.7);
    light.position.set(0, 1, 0.42);
    group.add(light);
    scene.add(group);
    return { group, flame, light, lit: false, level: 0, phase: i * 1.7 };
  });

  const key = new THREE.SpotLight(0xffd2a0, 90, 20, 0.62, 0.8, 1.6);
  key.position.set(-3.5, 7.5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight(0xffb98a, 0x3a0f0a, 0.35));

  // The flame the visitor carries.
  const carried = new THREE.PointLight(0xffa24a, 0, 5, 1.6);
  scene.add(carried);

  // Petals, thrown once every lamp is lit.
  const PETALS = 240;
  const petals = new THREE.InstancedMesh(new THREE.CircleGeometry(0.048, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8 }), PETALS);
  const rnd = random(33);
  const falling = Array.from({ length: PETALS }, (_, i) => {
    petals.setColorAt(i, new THREE.Color([0xff8a00, 0xffb31a, 0xc3121f][i % 3]));
    const r = Math.sqrt(rnd()) * 4;
    const a = rnd() * 6.28;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 5 + rnd() * 6, speed: 1 + rnd() * 0.9, spin: rnd() * 6 };
  });
  petals.visible = false;
  petals.frustumCulled = false;
  scene.add(petals);
  let shower = -1;

  const light = (index: number) => {
    const lamp = lamps[index];
    if (lamp.lit) return;
    lamp.lit = true;
    const count = lamps.filter((l) => l.lit).length;
    if (count === LAMPS && !options.still) {
      shower = 0;
      petals.visible = true;
    }
    options.onLit(count);
  };

  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2);
  const hand = new THREE.Vector3();
  let holding = false;
  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(pointer, camera);
    holding = ray.ray.intersectPlane(ground, hand) !== null && hand.length() < 9;
    if (!holding) return;
    lamps.forEach((lamp, i) => {
      if (lamp.group.position.distanceTo(hand) < 0.62) light(i);
    });
  };
  const leave = () => {
    holding = false;
  };
  const host = canvas.parentElement!;
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerdown", move);
  host.addEventListener("pointerleave", leave);

  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  const look = new THREE.Vector3();
  const up = new THREE.Vector3();
  const point = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  let drawn = options.still ? 1 : 0;
  let smooth = options.still ? 0 : options.progress();
  let sway = 0;

  // The front lamps are already burning when the visitor arrives.
  light(0);
  light(LAMPS - 1);

  stage.start((time, delta) => {
    const now = options.still ? 0 : time;
    drawn = Math.min(1, drawn + delta / 2.6);
    drawing.geometry.setDrawRange(0, Math.floor(SEGMENTS * ease(drawn)) * 6);

    smooth += ((options.still ? 0 : options.progress()) - smooth) * Math.min(1, delta * 7);
    const rise = ease(clamp(smooth / 0.62));
    if (!options.still) sway += ((holding ? pointer.x : 0) * 0.35 - sway) * Math.min(1, delta * 2);

    const far = wide ? 1 : 1.5;
    from.set(sway * (1 - rise), 3.5 * far, 10.2 * far);
    to.set(0, wide ? 11.8 : 11.8 / Math.max(camera.aspect * 1.05, 0.42), 0.01);
    camera.position.lerpVectors(from, to, rise);
    look.set(0, 0.75 * (1 - rise), 0);
    up.set(0, 1 - rise * 0.999, -rise).normalize();
    // Tall screens pull the camera back, so the fog has to move with it.
    fog.near = camera.position.length() + 1;
    fog.far = fog.near + 13;
    camera.up.copy(up);
    camera.lookAt(look);
    // Slide the scene aside for the headline: right on wide screens, down on tall ones.
    const [w, h] = size;
    camera.setViewOffset(w, h, wide ? -w * (0.2 - rise * 0.05) : 0, wide ? h * 0.02 * (1 - rise) : -h * (0.2 - rise * 0.08), w, h);

    lamps.forEach((lamp) => {
      lamp.level += ((lamp.lit ? 1 : 0) - lamp.level) * Math.min(1, delta * 5);
      const flicker = 1 + Math.sin(now * 9 + lamp.phase) * 0.05 + Math.sin(now * 23 + lamp.phase * 2) * 0.035;
      lamp.flame.visible = lamp.level > 0.01;
      lamp.flame.scale.set(lamp.level * 1.25, lamp.level * flicker * 1.35, lamp.level * 1.25);
      lamp.flame.rotation.z = Math.sin(now * 3 + lamp.phase) * 0.06;
      lamp.light.intensity = lamp.level * 4.2 * flicker;
    });
    carried.intensity += ((holding ? 5 : 0) - carried.intensity) * Math.min(1, delta * 6);
    carried.position.set(hand.x, 0.7, hand.z);

    if (shower >= 0) {
      shower += delta;
      falling.forEach((petal, i) => {
        const y = Math.max(0.02, petal.y - shower * petal.speed);
        const air = y > 0.02 ? 1 : 0;
        const t = Math.min(shower, (petal.y - 0.02) / petal.speed);
        dummy.position.set(petal.x + Math.sin(t * 1.6 + petal.spin) * 0.25, y, petal.z + Math.cos(t * 1.3 + petal.spin) * 0.25);
        dummy.rotation.set(air ? t * 2.4 + petal.spin : -Math.PI / 2, 0, petal.spin + t);
        dummy.updateMatrix();
        petals.setMatrixAt(i, dummy.matrix);
      });
      petals.instanceMatrix.needsUpdate = true;
      if (shower > 14) shower = -1;
    }

    camera.updateMatrixWorld();
    const labels = options.labels();
    ANCHORS.forEach((anchor, i) => {
      const label = labels[i];
      if (!label) return;
      point.copy(anchor).project(camera);
      label.style.transform = `translate(${((point.x + 1) / 2) * w}px, ${((1 - point.y) / 2) * h}px)`;
    });
  });

  return {
    lightAll() {
      lamps.forEach((lamp, i) => setTimeout(() => light(i), options.still || lamp.lit ? 0 : i * 130));
    },
    dispose() {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", move);
      host.removeEventListener("pointerleave", leave);
      stage.dispose();
    },
  };
}
export const LAMP_COUNT = LAMPS;
