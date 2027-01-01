// 立体の店内。カウンターの前面が z=0、奥の壁が z=-2.4。単位はおよそメートル。
import * as THREE from 'three';
import { drawCat, drawGuest, type Expr, type GuestId } from '../art/figures';
import { createPost } from './post';
import { clockFace, radialGlow, stainedGlass, toTexture, wallpaper, wood } from './textures';

export type TimeId = 'morning' | 'evening' | 'night';

export const times: Record<TimeId, {
  label: string; skyTop: number; skyLow: number; town: number; sun: number; sunPower: number;
  ambient: number; ambientPower: number; lamp: number; windows: number; rain: boolean;
}> = {
  morning: { label: '朝', skyTop: 0x86b6c4, skyLow: 0xf3dfb4, town: 0x6f8a8a, sun: 0xfff0d0, sunPower: 2.6, ambient: 0xcfe0e0, ambientPower: 1.35, lamp: 2, windows: 0, rain: false },
  evening: { label: '夕方', skyTop: 0x8a4a72, skyLow: 0xf2a45c, town: 0x4a2f48, sun: 0xff9a55, sunPower: 2.8, ambient: 0xc89aa0, ambientPower: 0.85, lamp: 5, windows: 1, rain: false },
  night: { label: '雨の夜', skyTop: 0x101833, skyLow: 0x2c4065, town: 0x0d1224, sun: 0x7c93d6, sunPower: 1.1, ambient: 0x5a6aa0, ambientPower: 0.65, lamp: 7, windows: 1, rain: true },
};

const PX = 0.0128; // ドット1つの大きさ

export function createCafe(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  const post = createPost(renderer, scene, camera);

  const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
  const textured = (map: THREE.Texture, roughness = 0.75) => new THREE.MeshStandardMaterial({ map, roughness });
  function add<T extends THREE.Object3D>(object: T, x: number, y: number, z: number, parent: THREE.Object3D = scene): T {
    object.position.set(x, y, z);
    object.traverse((o) => { if (o instanceof THREE.Mesh && !(o.material as THREE.Material).transparent) { o.castShadow = true; o.receiveShadow = true; } });
    parent.add(object);
    return object;
  }
  const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  const cylinder = (rt: number, rb: number, h: number, m: THREE.Material) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 20), m);

  const darkWood = textured(wood([104, 60, 38]));
  const topWood = textured(wood([168, 106, 62], 2, 4, 1), 0.35);
  const brass = mat(0xc9994a, { metalness: 0.75, roughness: 0.32 });
  const porcelain = mat(0xf1e7d0, { roughness: 0.3 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe6df, transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0 });

  // 床
  add(new THREE.Mesh(new THREE.PlaneGeometry(12, 10), textured(wood([92, 58, 40], 8, 5, 5))), 0, 0, 0).rotation.x = -Math.PI / 2;

  // アーチ窓のある奥の壁
  const arch = (r: number, bottom: number, spring: number) => {
    const p = new THREE.Path();
    p.moveTo(-r, bottom); p.lineTo(-r, spring); p.absarc(0, spring, r, Math.PI, 0, true); p.lineTo(r, bottom); p.lineTo(-r, bottom);
    return p;
  };
  const wallShape = new THREE.Shape([new THREE.Vector2(-4, 0), new THREE.Vector2(4, 0), new THREE.Vector2(4, 5), new THREE.Vector2(-4, 5)]);
  wallShape.holes.push(arch(0.98, 1.18, 2.08));
  const paper = wallpaper();
  paper.repeat.set(2.2, 2.2);
  add(new THREE.Mesh(new THREE.ShapeGeometry(wallShape, 32), textured(paper, 0.95)), 0, 0, -2.4);
  const frameShape = new THREE.Shape(arch(1.08, 1.08, 2.08).getPoints(32));
  frameShape.holes.push(arch(0.96, 1.2, 2.08));
  add(new THREE.Mesh(new THREE.ExtrudeGeometry(frameShape, { depth: 0.14, bevelEnabled: false, curveSegments: 32 }), darkWood), 0, 0, -2.44);
  for (const x of [-0.48, 0, 0.48]) add(box(0.04, 0.9, 0.05, darkWood), x, 1.62, -2.36);
  add(box(1.94, 0.06, 0.07, darkWood), 0, 2.08, -2.35);
  add(box(2.35, 0.09, 0.3, topWood), 0, 1.14, -2.28);
  const glassTop = new THREE.Mesh(new THREE.CircleGeometry(0.96, 32, 0, Math.PI),
    new THREE.MeshBasicMaterial({ map: stainedGlass(), transparent: true, opacity: 0.85 }));
  // 半円の切り抜きに模様の上半分を合わせる
  const uv = glassTop.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) - 0.5) * 2);
  add(glassTop, 0, 2.08, -2.39);
  add(box(8, 0.1, 0.06, brass), 0, 1.02, -2.36);
  add(box(8, 1.0, 0.04, textured(wood([96, 56, 36], 4, 10, 1))), 0, 0.5, -2.38);

  // 窓の外(奥に行くほど遠い町)
  const skyMaterial = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top, low; varying vec2 vUv; void main(){ gl_FragColor=vec4(mix(low, top, smoothstep(0.35,0.75,vUv.y)),1.0); }',
  });
  add(new THREE.Mesh(new THREE.PlaneGeometry(14, 8), skyMaterial), 0, 2, -8);
  const townMaterials = [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()];
  const lights = new THREE.MeshBasicMaterial({ color: 0xffd488, transparent: true });
  const roof = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 0.35)]);
  const houses: [number, number, number, number][] = [
    [-2.1, 1.5, -6.4, 1], [-1.2, 2.1, -6.6, 1], [-0.2, 1.7, -6.2, 1], [0.8, 2.3, -6.8, 1], [1.8, 1.6, -6.3, 1],
    [-1.4, 1.2, -4.4, 0], [-0.5, 1.45, -4.6, 0], [0.5, 1.1, -4.2, 0], [1.35, 1.5, -4.5, 0],
  ];
  houses.forEach(([x, h, z, layer], i) => {
    const m = townMaterials[layer];
    const house = new THREE.Mesh(new THREE.PlaneGeometry(0.75, h), m);
    house.position.set(x, h / 2, z); scene.add(house);
    const r = new THREE.Mesh(new THREE.ShapeGeometry(roof), m);
    r.position.set(x, h - 0.01, z + 0.01); r.scale.set(0.95, i % 3 === 0 ? 1.6 : 0.8, 1); scene.add(r);
    for (let n = 0; n < 5; n++) {
      if ((i * 7 + n * 3) % 4 === 0) continue;
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.11), lights);
      w.position.set(x - 0.2 + (n % 3) * 0.2, h - 0.25 - Math.floor(n / 3) * 0.26, z + 0.02); scene.add(w);
    }
  });
  const rainGeometry = new THREE.BufferGeometry();
  const drops: number[] = [];
  for (let i = 0; i < 260; i++) {
    const x = ((i * 97) % 300) / 100 - 1.5, y = ((i * 53) % 260) / 100, z = -2.6 - ((i * 31) % 100) / 100;
    drops.push(x, y + 0.8, z, x - 0.025, y + 0.68, z);
  }
  rainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(drops, 3));
  const rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({ color: 0xa9c6ee, transparent: true, opacity: 0.5 }));
  scene.add(rain);

  // 棚と瓶と本
  for (const side of [-1, 1]) {
    for (const y of [1.55, 2.15]) add(box(0.75, 0.05, 0.26, darkWood), side * 1.6, y, -2.26);
    for (let i = 0; i < 4; i++) {
      const x = side * (1.34 + i * 0.16);
      add(cylinder(0.06, 0.06, 0.2, glass), x, 1.68, -2.25);
      add(cylinder(0.05, 0.05, 0.07 + (i % 3) * 0.04, mat(0x5a2f1c)), x, 1.62 + (i % 3) * 0.02, -2.25);
      if (side < 0) add(cylinder(0.055, 0.04, 0.09, porcelain), x, 2.22, -2.25);
      else add(box(0.08, 0.26 + (i % 2) * 0.05, 0.16, mat([0x9c3b32, 0xc39447, 0x4e7078, 0x566b37][i])), x, 2.31 + (i % 2) * 0.025, -2.25);
    }
  }
  // 柱時計
  add(box(0.34, 0.72, 0.1, darkWood), -1.22, 2.62, -2.34);
  add(new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), new THREE.MeshStandardMaterial({ map: clockFace() })), -1.22, 2.79, -2.28);
  const pendulum = add(new THREE.Group(), -1.22, 2.62, -2.27);
  add(box(0.012, 0.24, 0.01, brass), 0, -0.12, 0, pendulum);
  add(new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), brass), 0, -0.25, 0.01, pendulum);

  // カウンター
  add(box(4.6, 0.96, 0.5, darkWood), 0, 0.48, -0.32);
  add(box(4.7, 0.07, 0.72, topWood), 0, 0.995, -0.28);
  add(box(4.6, 0.025, 0.02, brass), 0, 0.92, -0.06);
  for (const x of [-1.5, -0.75, 0, 0.75, 1.5]) add(box(0.6, 0.62, 0.03, textured(wood([120, 70, 44]))), x, 0.46, -0.06);

  // サイフォン
  const siphon = add(new THREE.Group(), -0.72, 1.03, -0.22);
  add(cylinder(0.13, 0.14, 0.04, darkWood), 0, 0.02, 0, siphon);
  add(cylinder(0.018, 0.018, 0.5, brass), -0.14, 0.27, 0, siphon);
  add(box(0.15, 0.02, 0.02, brass), -0.07, 0.3, 0, siphon);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), glass), 0, 0.16, 0, siphon);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x6a3418, { roughness: 0.2 })), 0, 0.16, 0, siphon);
  add(cylinder(0.09, 0.05, 0.22, glass), 0, 0.4, 0, siphon);
  // 珈琲カップ
  const cup = add(new THREE.Group(), -0.27, 1.03, -0.07);
  add(cylinder(0.125, 0.11, 0.016, porcelain), 0, 0.008, 0, cup);
  add(cylinder(0.072, 0.052, 0.1, porcelain), 0, 0.066, 0, cup);
  add(cylinder(0.063, 0.063, 0.004, mat(0x5e2c12, { roughness: 0.15 })), 0, 0.117, 0, cup);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 8, 16), porcelain), 0.08, 0.068, 0, cup);
  const steamMap = radialGlow('rgba(255,248,232,.5)');
  const steam = Array.from({ length: 7 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamMap, transparent: true, depthWrite: false }));
    cup.add(s);
    return s;
  });

  // ドット絵の板。光を受けつつ、暗くなりすぎないよう少しだけ自分で光る。
  const spriteMaterial = (map: THREE.Texture) =>
    new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.2, alphaTest: 0.5, roughness: 1 });
  const plane = (c: HTMLCanvasElement, map: THREE.Texture) =>
    new THREE.Mesh(new THREE.PlaneGeometry(c.width * PX, c.height * PX), spriteMaterial(map));

  const cache = new Map<string, THREE.Texture>();
  const guestTexture = (id: GuestId, expr: Expr) => {
    const key = `${id}:${expr}`;
    if (!cache.has(key)) cache.set(key, toTexture(drawGuest(id, expr)));
    return cache.get(key)!;
  };
  const guestCanvas = document.createElement('canvas');
  guestCanvas.width = 96; guestCanvas.height = 128;
  const guest = plane(guestCanvas, guestTexture('yuno', 'normal'));
  const guestY = 1.03 + (64 - 104) * -PX;
  add(guest, 0.06, guestY, -0.76);
  guest.receiveShadow = false;
  const catCanvas = drawCat();
  const cat = plane(catCanvas, toTexture(catCanvas));
  add(cat, 0.66, 1.03 + 15 * PX * 0.9, -0.12);
  cat.scale.setScalar(0.9);

  // 吊り灯り
  add(cylinder(0.006, 0.006, 1.4, mat(0x1d1210)), 0.72, 3.25, -0.9);
  add(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.19, 24, 1, true), mat(0xb8542f, { side: THREE.DoubleSide, emissive: 0x5a1c08 })), 0.72, 2.47, -0.9);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe6ac })), 0.72, 2.39, -0.9);
  const lamp = add(new THREE.PointLight(0xffb45c, 5, 6, 1.6), 0.72, 2.3, -0.5);
  const counterLamp = add(new THREE.PointLight(0xffa860, 1.5, 3, 1.8), -0.9, 1.7, 0.5);

  // 手前の椅子の背と植物(ぼかして奥行きを出す)
  const chair = add(new THREE.Group(), -0.72, 0, 1.0);
  for (const x of [-0.24, 0.24]) add(cylinder(0.03, 0.03, 1.2, darkWood), x, 0.6, 0, chair);
  add(box(0.54, 0.09, 0.05, topWood), 0, 1.18, 0, chair);
  add(box(0.5, 0.05, 0.04, darkWood), 0, 1.0, 0, chair);
  const leaves = (x: number, y: number, z: number, count: number, spread: number, drop: number) => {
    for (let i = 0; i < count; i++) {
      const leaf = add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), mat(i % 2 ? 0x4d6b35 : 0x6d8c45)),
        x + Math.sin(i * 2.4) * spread * ((i % 5) / 5 + 0.3), y + ((i % 9) / 9) * drop, z + Math.cos(i * 2.4) * 0.1);
      leaf.scale.set(1, 0.35, 0.7);
      leaf.rotation.set(Math.sin(i) * 0.7, i, Math.cos(i) * 0.7);
    }
  };
  add(cylinder(0.14, 0.1, 0.5, mat(0x9c5a32)), 0.74, 0.72, 1.0);
  leaves(0.74, 0.98, 1.0, 26, 0.2, 0.34);
  leaves(0.72, 2.5, 0.5, 34, 0.24, 0.6); // 吊り鉢のつる

  // 光の筋と、漂うほこり
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(
    Array.from({ length: 90 }, (_, i) => [((i * 61) % 240) / 100 - 1.2, 1 + ((i * 37) % 180) / 100, -1.8 + ((i * 83) % 240) / 100]).flat(), 3));
  const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: 0xffdca0, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(dust);

  const hemisphere = new THREE.HemisphereLight(0xffffff, 0x3a2418, 1);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-2.2, 4, 1.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2 });
  sun.shadow.bias = -0.002;
  scene.add(sun);
  // 窓から差し込む逆光
  const rim = add(new THREE.PointLight(0xffa050, 3, 4, 1.5), -0.6, 2.1, -1.7);

  function setTime(id: TimeId) {
    const t = times[id];
    skyMaterial.uniforms.top.value.set(t.skyTop);
    skyMaterial.uniforms.low.value.set(t.skyLow);
    townMaterials[0].color.set(t.town);
    townMaterials[1].color.set(t.town).lerp(new THREE.Color(t.skyLow), 0.45);
    sun.color.set(t.sun); sun.intensity = t.sunPower;
    rim.color.set(t.sun); rim.intensity = t.sunPower * 1.2;
    hemisphere.color.set(t.ambient); hemisphere.intensity = t.ambientPower;
    lamp.intensity = t.lamp; counterLamp.intensity = t.lamp * 0.35;
    lights.opacity = t.windows;
    rain.visible = t.rain;
  }

  function setGuest(id: GuestId, expr: Expr) {
    const material = guest.material as THREE.MeshStandardMaterial;
    material.map = material.emissiveMap = guestTexture(id, expr);
  }

  const pointer = new THREE.Vector2();
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  });
  canvas.addEventListener('pointerleave', () => pointer.set(0, 0));
  const eye = new THREE.Vector2();

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    post.setSize(w, h, Math.min(devicePixelRatio, 2));
  }).observe(canvas);

  renderer.setAnimationLoop((ms) => {
    const t = still.matches ? 0 : ms / 1000;
    // 視点をわずかに動かすと、手前と奥がずれて奥行きが出る
    eye.lerp(still.matches ? eye.set(0, 0) : pointer, 0.05);
    camera.position.set(eye.x * 0.28 + Math.sin(t * 0.23) * 0.05, 2.16 - eye.y * 0.1 + Math.sin(t * 0.31) * 0.015, 3.65);
    camera.lookAt(0, 1.8, -0.9);
    guest.position.y = guestY + (Math.sin(t * 1.4) > 0.6 ? -PX : 0);
    pendulum.rotation.z = Math.sin(t * Math.PI) * 0.14;
    rain.position.y = -((t * 2.2) % 0.5);
    dust.position.y = Math.sin(t * 0.2) * 0.08;
    dust.rotation.y = Math.sin(t * 0.07) * 0.08;
    steam.forEach((s, i) => {
      const k = (t * 0.28 + i / steam.length) % 1;
      s.position.set(Math.sin(k * 7 + i) * 0.025, 0.14 + k * 0.28, 0);
      s.scale.setScalar(0.05 + k * 0.08);
      s.material.opacity = Math.sin(k * Math.PI) * 0.65;
    });
    post.render(t);
  });

  return { setTime, setGuest };
}
