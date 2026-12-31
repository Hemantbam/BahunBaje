import * as THREE from "three";
import type { Model } from "@/lib/data";
import { createStage } from "./stage";
import { build, thali } from "./models";

const RING: Model[] = ["incense", "rice", "tika", "coconut", "fruits", "panchamrit", "diya", "ghee", "flowers", "betel", "leaves"];

/** A brass thali that fills as items are ticked off. Drag to turn it. */
export function createThali(canvas: HTMLCanvasElement, still: boolean) {
  const stage = createStage(canvas, (w, h) => {
    const back = Math.max(1, 1.12 / (w / h));
    stage.camera.position.set(0, 4.5 * back, 5.1 * back);
    stage.camera.lookAt(0, 0.12, 0);
  });
  const { scene } = stage;
  scene.environmentIntensity = 0.55;

  const table = new THREE.Group();
  table.add(thali(1.75));
  scene.add(table);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.ShadowMaterial({ opacity: 0.28 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.receiveShadow = true;
  scene.add(shadow);

  const key = new THREE.DirectionalLight(0xfff0d8, 2.6);
  key.position.set(-3, 6, 2.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -3;
  key.shadow.camera.right = key.shadow.camera.top = 3;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);

  const things = new Map<Model, { object: THREE.Object3D; on: boolean; drop: number }>();
  const place = (model: Model, x: number, z: number) => {
    const object = build(model);
    object.position.set(x, 0, z);
    object.visible = false;
    table.add(object);
    things.set(model, { object, on: false, drop: 0 });
  };
  place("kalash", 0, 0);
  RING.forEach((model, i) => {
    const a = (i / RING.length) * Math.PI * 2 + Math.PI;
    place(model, Math.sin(a) * 1.15, Math.cos(a) * 1.15);
  });

  let turn = 0;
  let speed = 0;
  let dragging = false;
  const down = (e: PointerEvent) => {
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (dragging) speed = e.movementX * 0.008;
    if (dragging) turn += speed;
  };
  const release = () => {
    dragging = false;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  stage.start((_, delta) => {
    if (!dragging && !still) {
      turn += speed;
      speed *= 0.94;
    }
    table.rotation.y = turn;
    things.forEach((thing) => {
      const target = thing.on ? 1 : 0;
      thing.drop = still ? target : thing.drop + Math.sign(target - thing.drop) * Math.min(Math.abs(target - thing.drop), delta * 2.4);
      thing.object.visible = thing.drop > 0;
      // Falls, then settles with one small bounce.
      const t = thing.drop;
      const height = t < 0.7 ? 1.6 * (1 - (t / 0.7) ** 2) : 0.12 * Math.sin(((t - 0.7) / 0.3) * Math.PI);
      thing.object.position.y = 0.03 + (thing.on ? height : (1 - t) * 1.6);
    });
  });

  return {
    set(models: Set<Model>) {
      things.forEach((thing, model) => {
        thing.on = models.has(model);
      });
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
