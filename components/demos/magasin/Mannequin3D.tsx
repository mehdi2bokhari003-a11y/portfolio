"use client";
/**
 * 3D mannequin of the fitting room (three.js). Loaded only through next/dynamic (ssr: false),
 * so three.js never weighs on the other pages.
 *
 * - Headless dress form (lathe), wooden neck cap, built in code (no model file, no licence).
 * - The top is the shop's real photos: the front cut-out on a slightly curved plane in front of the
 *   bust, the back cut-out behind it (mirrored front when there is no back photo). The bust takes
 *   the photo's average colour, so the garment still reads when seen from the side.
 * - Trousers modelled in 3D (pelvis + two legs) in the chosen colour; the sneakers photo at the feet.
 * - Drag (mouse / finger) or ←/→ to turn, inertia, gentle sway when idle (off with reduced motion),
 *   turn() animates to the other side; onView reports "front" / "back".
 * - Renders only while on screen and the tab is visible. onError when WebGL is missing.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";

export type MannequinHandle = { turn: () => void };
type Props = {
  topFront: string;
  topBack: string | null;
  /** Hoodies hang longer than T-shirts. */
  topKind: "hoodie" | "tshirt";
  shoes: string;
  bottomHex: string;
  label: string;
  onView?: (v: "front" | "back") => void;
  onError?: () => void;
};

const SKIN = "#EFE8DC";
const TAU = Math.PI * 2;

/** Curved plane: the centre bulges by `bulge` (m) towards +z. */
function curvedPlane(w: number, h: number, bulge: number) {
  const g = new THREE.PlaneGeometry(w, h, 24, 1);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (w / 2);
    pos.setZ(i, bulge * (1 - x * x));
  }
  g.computeVertexNormals();
  return g;
}

/** Average colour of the opaque pixels of an image. */
function averageColor(img: HTMLImageElement | ImageBitmap) {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return new THREE.Color(SKIN);
  ctx.drawImage(img as CanvasImageSource, 0, 0, 32, 32);
  const d = ctx.getImageData(0, 0, 32, 32).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4)
    if (d[i + 3] > 200) {
      r += d[i];
      g += d[i + 1];
      b += d[i + 2];
      n++;
    }
  return n ? new THREE.Color(`rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`) : new THREE.Color(SKIN);
}

/** Soft round shadow texture (contact shadow under the feet). */
function blobTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const grd = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,0.45)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

type Api = {
  setTop: (front: string, back: string | null, kind: Props["topKind"]) => void;
  setShoes: (url: string) => void;
  setBottom: (hex: string) => void;
  turn: () => void;
  nudge: (rad: number) => void;
  dispose: () => void;
};

function createScene(host: HTMLDivElement, onView: (v: "front" | "back") => void): Api {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.touchAction = "pan-y";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const target = new THREE.Vector3(0, 0.9, 0);

  // Warm cabin light: sky/ground, key from the front left (shadows), fill, rim behind
  scene.add(new THREE.HemisphereLight(0xfff3e2, 0xcfc6b8, 1.15));
  const key = new THREE.DirectionalLight(0xfff1dc, 1.9);
  key.position.set(-1.6, 3.2, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -1.2;
  key.shadow.camera.right = 1.2;
  key.shadow.camera.top = 2.2;
  key.shadow.camera.bottom = -0.2;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 8;
  key.shadow.bias = -0.0005;
  key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.55);
  fill.position.set(2, 1.5, 2);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffe7c4, 0.9);
  rim.position.set(0.5, 2.5, -3);
  scene.add(rim);

  // Floor: shadow catcher + soft contact shadow
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const blobTex = blobTexture();
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.002;
  scene.add(blob);

  const figure = new THREE.Group();
  scene.add(figure);
  const disposables: { dispose: () => void }[] = [renderer, blobTex, floor.geometry, floor.material as THREE.Material, blob.geometry, blob.material as THREE.Material];
  const keep = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  // Dress form (flattened lathe): hips → waist → chest → shoulders → neck
  const profile = [
    [0.0, 1.0], [0.158, 1.0], [0.152, 1.08], [0.142, 1.16], [0.156, 1.26], [0.176, 1.36],
    [0.172, 1.44], [0.15, 1.5], [0.095, 1.545], [0.056, 1.565], [0.052, 1.645], [0.0, 1.65],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const bustMat = keep(new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.7 }));
  const bust = new THREE.Mesh(keep(new THREE.LatheGeometry(profile, 48)), bustMat);
  bust.scale.set(1.15, 1, 0.7);
  bust.castShadow = true;
  figure.add(bust);
  const cap = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.062, 0.062, 0.022, 32)), keep(new THREE.MeshStandardMaterial({ color: "#9C7A55", roughness: 0.45 })));
  cap.position.y = 1.656;
  cap.castShadow = true;
  figure.add(cap);

  // Trousers: pelvis + two slightly wide legs
  const pantMat = keep(new THREE.MeshStandardMaterial({ color: "#3B4A63", roughness: 0.92 }));
  const pelvisProfile = [[0.0, 0.76], [0.162, 0.76], [0.168, 0.86], [0.172, 0.96], [0.162, 1.04], [0.0, 1.04]].map(([r, y]) => new THREE.Vector2(r, y));
  const pelvis = new THREE.Mesh(keep(new THREE.LatheGeometry(pelvisProfile, 40)), pantMat);
  pelvis.scale.set(1.0, 1, 0.68);
  pelvis.castShadow = true;
  figure.add(pelvis);
  const legGeo = keep(new THREE.CylinderGeometry(0.08, 0.076, 0.82, 28, 6));
  for (const x of [-0.082, 0.082]) {
    const leg = new THREE.Mesh(legGeo, pantMat);
    leg.position.set(x, 0.08 + 0.41, 0);
    leg.scale.z = 0.92;
    leg.castShadow = true;
    figure.add(leg);
  }
  // Waistband line
  const band = new THREE.Mesh(keep(new THREE.TorusGeometry(0.178, 0.006, 8, 48)), keep(new THREE.MeshStandardMaterial({ color: "#000", transparent: true, opacity: 0.18 })));
  band.rotation.x = Math.PI / 2;
  band.scale.set(1.0, 0.68, 1);
  band.position.y = 0.97;
  figure.add(band);

  // Photo planes (top front / back, shoes front / back)
  const loader = new THREE.TextureLoader();
  const photoMat = () => keep(new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.08, roughness: 0.85, side: THREE.FrontSide }));
  const topFront = new THREE.Mesh(new THREE.BufferGeometry(), photoMat());
  const topBack = new THREE.Mesh(new THREE.BufferGeometry(), photoMat());
  topBack.rotation.y = Math.PI;
  topFront.castShadow = topBack.castShadow = true;
  const shoeFront = new THREE.Mesh(new THREE.BufferGeometry(), photoMat());
  const shoeBack = new THREE.Mesh(new THREE.BufferGeometry(), photoMat());
  shoeBack.rotation.y = Math.PI;
  figure.add(topFront, topBack, shoeFront, shoeBack);
  const photoMats = [topFront, topBack].map((m) => m.material as THREE.MeshStandardMaterial);

  const load = (url: string) =>
    new Promise<THREE.Texture>((resolve, reject) =>
      loader.load(
        url,
        (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 4;
          resolve(t);
        },
        undefined,
        reject,
      ),
    );
  const setMap = (mesh: THREE.Mesh, tex: THREE.Texture, mirror = false) => {
    const m = mesh.material as THREE.MeshStandardMaterial;
    m.map?.dispose();
    if (mirror) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.repeat.x = -1;
    }
    m.map = tex;
    m.color.set(mirror ? "#d9d9d9" : "#ffffff");
    m.needsUpdate = true;
  };
  const setGeo = (mesh: THREE.Mesh, g: THREE.BufferGeometry) => {
    mesh.geometry.dispose();
    mesh.geometry = g;
  };

  let pop = 1; // little "pop" when the outfit changes
  let topToken = 0;
  const setTop: Api["setTop"] = async (front, back, kind) => {
    const token = ++topToken;
    try {
      const [f, b] = await Promise.all([load(front), back ? load(back) : load(front)]);
      if (token !== topToken) return (f.dispose(), b.dispose());
      const img = f.image as HTMLImageElement;
      const aspect = img.width / img.height;
      const h = kind === "hoodie" ? 0.9 : 0.68;
      const bottom = kind === "hoodie" ? 0.9 : 0.93;
      const w = h * aspect;
      setGeo(topFront, curvedPlane(w, h, 0.07));
      setGeo(topBack, curvedPlane(w, h, 0.07));
      topFront.position.set(0, bottom + h / 2, 0.128);
      topBack.position.set(0, bottom + h / 2, -0.128);
      setMap(topFront, f);
      setMap(topBack, b, !back);
      bustMat.color.copy(averageColor(img)).multiplyScalar(0.92);
      pop = 0.965;
    } catch {}
  };
  let shoeToken = 0;
  const setShoes: Api["setShoes"] = async (url) => {
    const token = ++shoeToken;
    try {
      const [f, b] = await Promise.all([load(url), load(url)]);
      if (token !== shoeToken) return (f.dispose(), b.dispose());
      const img = f.image as HTMLImageElement;
      const w = 0.4;
      const h = w / (img.width / img.height);
      setGeo(shoeFront, curvedPlane(w, h, 0.03));
      setGeo(shoeBack, curvedPlane(w, h, 0.03));
      shoeFront.position.set(0, h / 2 - 0.015, 0.09);
      shoeBack.position.set(0, h / 2 - 0.015, -0.09);
      setMap(shoeFront, f);
      setMap(shoeBack, b, true);
      (shoeBack.material as THREE.MeshStandardMaterial).color.set("#ffffff");
    } catch {}
  };
  const setBottom: Api["setBottom"] = (hex) => pantMat.color.set(hex);

  // Rotation: drag with inertia, animated turns, idle sway around the side being shown
  let rot = 0;
  let vel = 0;
  let goal: number | null = null;
  let dragging = false;
  let lastX = 0;
  let idleSince = performance.now();
  let view: "front" | "back" = "front";
  let settleAt = 0;
  const facing = () => Math.round(rot / Math.PI) * Math.PI;

  const el = renderer.domElement;
  const down = (e: PointerEvent) => {
    dragging = true;
    goal = null;
    lastX = e.clientX;
    vel = 0;
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    rot += dx * 0.012;
    vel = dx * 0.012;
    idleSince = performance.now();
  };
  const up = () => {
    if (!dragging) return;
    dragging = false;
    idleSince = performance.now();
    // Let the throw run, then settle on the nearest side (the photos are flat: never rest in profile)
    settleAt = performance.now() + 450;
    el.style.cursor = "grab";
  };
  el.style.cursor = "grab";
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);

  // Size
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    camera.aspect = w / h;
    // Keep the whole figure in frame, also in narrow portrait boxes
    const fitH = 1.95 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const fitW = 0.95 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    camera.position.set(0, 1.0, Math.max(fitH, fitW) + 0.3);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  // Render only while visible
  let onScreen = true;
  const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
  io.observe(host);

  let raf = 0;
  const clock = new THREE.Clock();
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!onScreen || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (goal !== null) {
      rot += (goal - rot) * Math.min(1, dt * 7);
      if (Math.abs(goal - rot) < 0.002) {
        rot = goal;
        goal = null;
        idleSince = performance.now();
      }
    } else if (!dragging) {
      vel *= Math.pow(0.04, dt);
      rot += vel;
      if (settleAt && performance.now() > settleAt) {
        settleAt = 0;
        goal = facing();
        vel = 0;
      }
      // Idle: drift back to the side shown, with a gentle sway
      if (!reduced && Math.abs(vel) < 0.002 && performance.now() - idleSince > 1800) {
        const sway = facing() + Math.sin(t * 0.6) * 0.26;
        rot += (sway - rot) * Math.min(1, dt * 1.2);
      }
    }
    pop += (1 - pop) * Math.min(1, dt * 9);
    figure.rotation.y = rot;
    // Flat photos fade out when seen from the side; the bust (garment colour) takes over
    const face = Math.abs(Math.cos(rot));
    const alpha = THREE.MathUtils.clamp((face - 0.3) / 0.4, 0, 1);
    for (const m of photoMats) m.opacity = alpha;
    figure.scale.setScalar(pop);
    const a = ((rot % TAU) + TAU) % TAU;
    const v = a > Math.PI / 2 && a < (3 * Math.PI) / 2 ? "back" : "front";
    if (v !== view) {
      view = v;
      onView(v);
    }
    renderer.render(scene, camera);
  };
  frame();

  return {
    setTop,
    setShoes,
    setBottom,
    turn: () => {
      goal = facing() + Math.PI;
      vel = 0;
    },
    nudge: (rad) => {
      goal = (goal ?? rot) + rad;
      vel = 0;
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      for (const m of [topFront, topBack, shoeFront, shoeBack]) {
        m.geometry.dispose();
        (m.material as THREE.MeshStandardMaterial).map?.dispose();
      }
      disposables.forEach((d) => d.dispose());
      el.remove();
    },
  };
}

const Mannequin3D = forwardRef<MannequinHandle, Props>(function Mannequin3D({ topFront, topBack, topKind, shoes, bottomHex, label, onView, onError }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const viewCb = useRef(onView);
  const errorCb = useRef(onError);
  useEffect(() => {
    viewCb.current = onView;
    errorCb.current = onError;
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    try {
      api.current = createScene(el, (v) => viewCb.current?.(v));
    } catch {
      errorCb.current?.(); // no WebGL: the fitting room falls back to the silhouettes
    }
    return () => {
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  // Braces: these return promises, which must not become effect clean-ups
  useEffect(() => {
    api.current?.setTop(topFront, topBack, topKind);
  }, [topFront, topBack, topKind]);
  useEffect(() => {
    api.current?.setShoes(shoes);
  }, [shoes]);
  useEffect(() => {
    api.current?.setBottom(bottomHex);
  }, [bottomHex]);
  useImperativeHandle(ref, () => ({ turn: () => api.current?.turn() }));

  return (
    <div
      ref={host}
      role="img"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") api.current?.nudge(-0.4);
        else if (e.key === "ArrowRight") api.current?.nudge(0.4);
      }}
      className="absolute inset-0"
    />
  );
});

export default Mannequin3D;
