// 立体の店内。カウンターの前面が z=0、奥の壁が z=-2.4。単位はおよそメートル。
import * as THREE from 'three';
import { drawGuest, type Expr, type GuestId } from '../art/figures';
import { createPost } from './post';
import { createKit } from './kit';
import { buildRoom, rooms, type RoomId } from './rooms';
import { radialGlow, toTexture, wood } from './textures';

export type TimeId = 'morning' | 'evening' | 'night';

export const times: Record<TimeId, {
  label: string; clock: [number, number]; skyTop: number; skyLow: number; town: number; sun: number; sunPower: number;
  ambient: number; ambientPower: number; lamp: number; windows: number; rain: boolean;
}> = {
  morning: { label: '朝', clock: [8, 0], skyTop: 0x86b6c4, skyLow: 0xf3dfb4, town: 0x6f8a8a, sun: 0xfff0d0, sunPower: 2.6, ambient: 0xcfe0e0, ambientPower: 1.35, lamp: 2, windows: 0, rain: false },
  evening: { label: '夕方', clock: [17, 30], skyTop: 0x8a4a72, skyLow: 0xf2a45c, town: 0x4a2f48, sun: 0xff9a55, sunPower: 2.0, ambient: 0xd0b0b0, ambientPower: 1.15, lamp: 5, windows: 1, rain: false },
  night: { label: '雨の夜', clock: [21, 10], skyTop: 0x101833, skyLow: 0x2c4065, town: 0x0d1224, sun: 0x7c93d6, sunPower: 1.1, ambient: 0x5a6aa0, ambientPower: 0.65, lamp: 7, windows: 1, rain: true },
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

  const kit = createKit(scene);
  const { mat, textured, add, box, cylinder, darkWood, topWood, brass, porcelain, glass } = kit;

  // 床
  add(new THREE.Mesh(new THREE.PlaneGeometry(12, 10), textured(wood([92, 58, 40], 8, 5, 5))), 0, 0, 0).rotation.x = -Math.PI / 2;

  const built = Object.fromEntries((Object.keys(rooms) as RoomId[]).map((id) => {
    const room = buildRoom(kit, id);
    scene.add(room.group);
    return [id, room];
  })) as Record<RoomId, ReturnType<typeof buildRoom>>;

  // 窓の外(奥に行くほど遠い町)
  const skyMaterial = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top, low; varying vec2 vUv; void main(){ gl_FragColor=vec4(mix(low, top, smoothstep(0.35,0.75,vUv.y)),1.0); }',
  });
  add(new THREE.Mesh(new THREE.PlaneGeometry(20, 9), skyMaterial), 0, 2, -8);
  const townMaterials = [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()];
  const lights = new THREE.MeshBasicMaterial({ color: 0xffd488, transparent: true });
  const roof = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 0.35)]);
  const houses: [number, number, number, number][] = [
    [-4.4, 2.0, -6.5, 1], [-3.3, 1.6, -6.3, 1], [2.9, 2.1, -6.6, 1], [4.1, 1.5, -6.4, 1], [-3.4, 1.4, -4.5, 0], [-2.4, 1.1, -4.3, 0], [2.4, 1.2, -4.4, 0], [3.4, 1.55, -4.6, 0],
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
  for (let i = 0; i < 620; i++) {
    const x = ((i * 97) % 700) / 100 - 3.5, y = ((i * 53) % 260) / 100, z = -2.6 - ((i * 31) % 100) / 100;
    drops.push(x, y + 0.8, z, x - 0.025, y + 0.68, z);
  }
  rainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(drops, 3));
  const rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({ color: 0xa9c6ee, transparent: true, opacity: 0.5 }));
  scene.add(rain);

  // カウンター。手前は店員の側なので、作業用の棚が見える。
  const inside = mat(0x2c1a12);
  add(box(4.6, 0.96, 0.04, darkWood), 0, 0.48, -0.5);
  add(box(4.6, 0.04, 0.55, darkWood), 0, 0.72, -0.22);
  add(box(4.6, 0.24, 0.02, inside), 0, 0.86, -0.46);
  add(box(4.7, 0.06, 0.74, topWood), 0, 1.0, -0.27);
  for (const x of [-1.2, -0.4, 0.4, 1.2]) add(box(0.035, 0.24, 0.52, darkWood), x, 0.86, -0.22);
  // 棚: 伏せたカップ、畳んだ布巾、受け皿
  for (const x of [-0.3, -0.17, -0.04]) add(cylinder(0.038, 0.052, 0.09, porcelain), x, 0.785, -0.02);
  for (let i = 0; i < 4; i++) add(cylinder(0.07, 0.06, 0.018, porcelain), 0.2, 0.752 + i * 0.022, -0.02);
  add(box(0.2, 0.035, 0.18, mat(0xd9cdb0)), -0.72, 0.76, -0.02);
  add(box(0.2, 0.008, 0.182, mat(0x9c3b32)), -0.72, 0.762, -0.02);
  add(box(4.6, 0.62, 0.03, darkWood), 0, 0.39, 0.035);

  // サイフォン(注文の一杯を淹れる道具)
  const siphon = add(new THREE.Group(), -0.66, 1.03, -0.2);
  add(box(0.26, 0.035, 0.18, darkWood), -0.03, 0.018, 0, siphon);
  add(box(0.025, 0.42, 0.025, brass), -0.13, 0.24, 0, siphon);
  add(box(0.13, 0.022, 0.022, brass), -0.07, 0.27, 0, siphon);
  add(cylinder(0.035, 0.045, 0.05, brass), 0, 0.06, 0, siphon);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 16), glass), 0, 0.18, 0, siphon);
  add(cylinder(0.07, 0.07, 0.07, mat(0x7a3c1a, { roughness: 0.2 })), 0, 0.15, 0, siphon);
  add(cylinder(0.08, 0.045, 0.16, glass), 0, 0.37, 0, siphon);
  for (const [r, y] of [[0.046, 0.275], [0.08, 0.45]]) add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 8, 24), brass), 0, y, 0, siphon).rotation.x = Math.PI / 2;
  // 手挽きミル(豆を挽く)
  const mill = add(new THREE.Group(), -0.38, 1.03, -0.22);
  add(box(0.15, 0.13, 0.15, darkWood), 0, 0.065, 0, mill);
  add(cylinder(0.055, 0.07, 0.05, brass), 0, 0.155, 0, mill);
  add(box(0.13, 0.014, 0.014, brass), 0.05, 0.2, 0, mill);
  add(cylinder(0.018, 0.018, 0.035, darkWood), 0.115, 0.215, 0, mill);
  // 手帖(聞いた話を書き留める)
  const note = add(new THREE.Group(), 0.5, 1.032, -0.03);
  note.rotation.y = -0.25;
  add(box(0.34, 0.016, 0.22, mat(0x6e2f2a)), 0, 0.008, 0, note);
  for (const side of [-1, 1]) {
    add(box(0.15, 0.012, 0.2, mat(0xe9dfc4)), side * 0.078, 0.021, 0, note);
    for (let i = 0; i < 5; i++) add(box(0.11, 0.002, 0.006, mat(0x8a7a66)), side * 0.078, 0.028, -0.065 + i * 0.032, note);
  }
  add(box(0.012, 0.012, 0.2, brass), 0.19, 0.02, 0.01, note).rotation.y = 0.3;
  // 客に出した一杯
  const cup = add(new THREE.Group(), 0.24, 1.03, -0.42);
  add(cylinder(0.11, 0.095, 0.014, porcelain), 0, 0.007, 0, cup);
  add(cylinder(0.065, 0.048, 0.09, porcelain), 0, 0.06, 0, cup);
  add(cylinder(0.056, 0.056, 0.004, mat(0x5e2c12, { roughness: 0.15 })), 0, 0.106, 0, cup);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 16), porcelain), 0.072, 0.062, 0, cup);
  const steamMap = radialGlow('rgba(255,248,232,.5)');
  const steam = Array.from({ length: 6 }, () => {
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

  // 吊り灯り(夜の手元を照らす)
  add(cylinder(0.006, 0.006, 1.2, mat(0x1d1210)), 0, 3.75, -0.7);
  add(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.17, 24, 1, true), mat(0xb8542f, { side: THREE.DoubleSide, emissive: 0x5a1c08 })), 0, 2.97, -0.7);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe6ac })), 0, 2.9, -0.7);
  const lamp = add(new THREE.PointLight(0xffb45c, 5, 6, 1.6), 0, 2.7, -0.4);
  const counterLamp = add(new THREE.PointLight(0xffa860, 1.5, 3, 1.8), -0.9, 1.7, 0.5);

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
    const [h, m] = t.clock;
    for (const room of Object.values(built)) {
      room.hour.rotation.z = -(((h % 12) + m / 60) / 12) * Math.PI * 2;
      room.minute.rotation.z = -(m / 60) * Math.PI * 2;
    }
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

  function setRoom(id: RoomId) {
    for (const [key, room] of Object.entries(built)) room.group.visible = key === id;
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
    // 横に見える幅を固定し、画面が縦に長いほど上下を広く見せる(左右が切れない)
    const halfWidth = 0.238;
    camera.fov = THREE.MathUtils.clamp((Math.atan(halfWidth / camera.aspect) * 360) / Math.PI, 34, 42);
    camera.updateProjectionMatrix();
    post.setSize(w, h, Math.min(devicePixelRatio, 2));
  }).observe(canvas);

  renderer.setAnimationLoop((ms) => {
    const t = still.matches ? 0 : ms / 1000;
    // 視点をわずかに動かすと、手前と奥がずれて奥行きが出る
    eye.lerp(still.matches ? eye.set(0, 0) : pointer, 0.05);
    camera.position.set(eye.x * 0.14 + Math.sin(t * 0.23) * 0.05, 2.16 - eye.y * 0.1 + Math.sin(t * 0.31) * 0.015, 3.65);
    camera.lookAt(0, 1.72, -0.9);
    guest.position.y = guestY + (Math.sin(t * 1.4) > 0.6 ? -PX : 0);
    rain.position.y = -((t * 2.2) % 0.5);
    steam.forEach((s, i) => {
      const k = (t * 0.28 + i / steam.length) % 1;
      s.position.set(Math.sin(k * 7 + i) * 0.025, 0.14 + k * 0.28, 0);
      s.scale.setScalar(0.05 + k * 0.08);
      s.material.opacity = Math.sin(k * Math.PI) * 0.65;
    });
    post.render(t);
  });

  return { setTime, setGuest, setRoom };
}
