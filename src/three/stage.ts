import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Renderer, lighting environment, resize and a loop that stops while the canvas is off screen. */
export function createStage(canvas: HTMLCanvasElement, onResize: (w: number, h: number) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    onResize(w, h);
    camera.updateProjectionMatrix();
  };
  const sizes = new ResizeObserver(resize);

  let frame: (seconds: number, delta: number) => void = () => {};
  let last = 0;
  const visible = new IntersectionObserver(([entry]) => {
    last = 0;
    renderer.setAnimationLoop(
      entry.isIntersecting
        ? (ms) => {
            const delta = last ? Math.min((ms - last) / 1000, 0.05) : 0;
            last = ms;
            frame(ms / 1000, delta);
            renderer.render(scene, camera);
          }
        : null,
    );
  });

  return {
    scene,
    camera,
    renderer,
    start(onFrame: typeof frame) {
      frame = onFrame;
      sizes.observe(canvas);
      visible.observe(canvas);
    },
    dispose() {
      sizes.disconnect();
      visible.disconnect();
      renderer.setAnimationLoop(null);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) {
          (m as THREE.MeshStandardMaterial).map?.dispose();
          m.dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}
