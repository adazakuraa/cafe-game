// 立体の店内。カウンターの前面が z=0、奥の壁が z=-2.4。単位はおよそメートル。
import * as THREE from 'three';
import { drawGuest, type Expr, type GuestId } from '../art/figures';
import { createPost } from './post';
import { drawStreet } from '../art/street';
import { buildLamp } from './lamps';
import { createMood } from './mood';
import { drawMap } from '../art/map';
import { createKit } from './kit';
import { buildRoom } from './rooms';
import { relief } from './relief';
import { radialGlow, toTexture, wood } from './textures';

export type TimeId = 'morning' | 'evening' | 'night' | 'rain';

/** 時間帯で変わるのは時計と窓の外だけ。店の明かりはいつも同じ。 */
export const times: Record<TimeId, { label: string; clock: [number, number]; rain: boolean }> = {
  morning: { label: '朝', clock: [8, 0], rain: false },
  evening: { label: '夕方', clock: [17, 30], rain: false },
  night: { label: '月夜', clock: [21, 10], rain: false },
  rain: { label: '雨の夜', clock: [21, 10], rain: true },
};

const LIGHT = { warm: 0xffc08a, sunPower: 1.7, ambient: 0xd4bcb0, ambientPower: 1.1, lamp: 5 };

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

  const room = buildRoom(kit);
  scene.add(room.group);

  // 窓の外: すりガラス越しの向かいの建物。壁のすぐ裏の1枚なので、動いて見えない。
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: 0xe0e0e0, toneMapped: false }));
  const k = 6.15 / 6.05; // カメラから壁までを1とした遠さ
  outside.scale.set(k, k, 1);
  outside.position.set(0, 2.16 + (1.9 - 2.16) * k, 3.65 - 6.15);
  scene.add(outside);
  /** すりガラスのぼけ。一度大きく縮めてから引き伸ばす(どのブラウザでも同じになる) */
  const frosted = (source: HTMLCanvasElement) => {
    const scaled = (from: HTMLCanvasElement, size: number) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const g = canvas.getContext('2d')!;
      g.imageSmoothingQuality = 'high';
      g.drawImage(from, 0, 0, size, size);
      return canvas;
    };
    const map = toTexture(scaled(scaled(source, 18), 36));
    map.magFilter = map.minFilter = THREE.LinearFilter;
    return map;
  };
  const views = new Map<TimeId, THREE.Texture>();
  const viewTexture = (id: TimeId) => {
    if (!views.has(id)) views.set(id, frosted(drawStreet(id)));
    return views.get(id)!;
  };
  const rainGeometry = new THREE.BufferGeometry();
  const drops: number[] = [];
  for (let i = 0; i < 620; i++) {
    const x = ((i * 97) % 700) / 100 - 3.5, y = ((i * 53) % 260) / 100, z = -2.6 - ((i * 31) % 100) / 100;
    drops.push(x, y + 0.8, z, x - 0.025, y + 0.68, z);
  }
  rainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(drops, 3));
  const rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({ color: 0xa9c6ee, transparent: true, opacity: 0.25 }));
  scene.add(rain);

  // カウンターは一枚。置くのは出した一杯とサイフォンだけで、ほかの道具は淹れる場面で出す(docs/design-cafe.md)。
  // 画面は甲板の手前の縁で終わる(下の framing)。
  const TOP = 1.03;
  add(box(4.7, 0.06, 0.74, topWood), 0, TOP - 0.03, -0.27);
  add(box(4.7, 0.018, 0.018, brass), 0, TOP - 0.05, 0.108);
  add(box(4.7, 0.4, 0.03, darkWood), 0, TOP - 0.26, 0.08);

  const on = (x: number, z: number) => add(new THREE.Group(), x, TOP, z);

  // サイフォン(店の主役の道具)
  const siphon = on(-0.42, -0.1);
  add(box(0.22, 0.03, 0.16, darkWood), -0.02, 0.015, 0, siphon);
  add(box(0.022, 0.42, 0.022, brass), -0.115, 0.23, 0, siphon);
  add(box(0.115, 0.02, 0.02, brass), -0.062, 0.265, 0, siphon);
  add(cylinder(0.034, 0.044, 0.042, brass), 0, 0.052, 0, siphon);
  const flame = add(new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.044, 10), new THREE.MeshBasicMaterial({ color: 0xffb84a })), 0, 0.095, 0, siphon);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), glass), 0, 0.178, 0, siphon);
  add(cylinder(0.066, 0.066, 0.066, mat(0x7a3c1a, { roughness: 0.2 })), 0, 0.148, 0, siphon);
  add(cylinder(0.076, 0.042, 0.16, glass), 0, 0.358, 0, siphon);
  for (const [r, y] of [[0.043, 0.268], [0.076, 0.44]]) add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.007, 8, 24), brass), 0, y, 0, siphon).rotation.x = Math.PI / 2;

  // 客に出した一杯
  const cup = add(new THREE.Group(), 0, TOP, -0.44);
  add(cylinder(0.11, 0.095, 0.014, porcelain), 0, 0.007, 0, cup);
  add(cylinder(0.065, 0.048, 0.09, porcelain), 0, 0.06, 0, cup);
  const drink = mat(0x5e2c12, { roughness: 0.15 });
  add(cylinder(0.056, 0.056, 0.004, drink), 0, 0.106, 0, cup);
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
  const guest: THREE.Mesh = plane(guestCanvas, guestTexture('yuno', 'normal'));
  const shapes = new Map<GuestId, THREE.BufferGeometry>();
  const guestY = 1.03 + (64 - 104) * -PX;
  const SEAT = { x: 0.06, z: -0.8 };
  add(guest, SEAT.x, guestY, SEAT.z);
  guest.receiveShadow = false;

  const setLamp = buildLamp(kit);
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

  // 店を開ける前に窓から入る光と、扉が開いた間だけ差す外の光(扉は画面の右の外)
  const windowLight = new THREE.SpotLight(0xffffff, 0, 8, 0.7, 0.9, 1.1);
  windowLight.position.set(0, 3, -2.2);
  windowLight.target.position.set(0, 0.9, 0.3);
  scene.add(windowLight, windowLight.target);
  const doorLight = add(new THREE.PointLight(0xffffff, 0, 5, 1.4), 1.9, 1.9, -1.1);
  let daylight = { color: 0xffffff, power: 0 };

  const mood = createMood(kit, scene);

  function setTime(id: TimeId, at?: number): void {
    const t = times[id];
    const [h, m] = at === undefined ? t.clock : [Math.floor(at / 60), at % 60];
    room.hour.rotation.z = -(((h % 12) + m / 60) / 12) * Math.PI * 2;
    room.minute.rotation.z = -(m / 60) * Math.PI * 2;
    outside.material.map = viewTexture(id);
    outside.material.needsUpdate = true;
    rain.visible = t.rain;
    daylight = { morning: { color: 0xdfe9ff, power: 14 }, evening: { color: 0xffc48a, power: 11 }, night: { color: 0x9db8ec, power: 5 }, rain: { color: 0x9db8ec, power: 5 } }[id];
    windowLight.color.set(daylight.color);
    doorLight.color.set(daylight.color);
  }

  /** 店内の明かり。shadowed はまわりを落として灯りの下に光を集める */
  let lightMode: [boolean, boolean] = [true, true];
  /** 灯りの明るさ。0 は店を開ける前 */
  let level = 1;
  /** カーテンの開き。0 は閉まっている */
  let drapes = 1;
  function setLight(shadowed: boolean, blurred: boolean): void {
    lightMode = [shadowed, blurred];
    sun.color.set(LIGHT.warm); sun.intensity = LIGHT.sunPower * (shadowed ? 0.45 : 1);
    rim.color.set(LIGHT.warm); rim.intensity = LIGHT.sunPower * 1.2 * (shadowed ? 1.3 : 1);
    hemisphere.color.set(LIGHT.ambient); hemisphere.intensity = LIGHT.ambientPower * (shadowed ? 0.38 : 1);
    lamp.intensity = LIGHT.lamp * (shadowed ? 0.35 : 1);
    counterLamp.intensity = LIGHT.lamp * 0.35 * (shadowed ? 0.4 : 1);
    (guest.material as THREE.MeshStandardMaterial).emissiveIntensity = shadowed ? 0.07 : 0.2;
    for (const light of [sun, rim, lamp, counterLamp]) light.intensity *= level;
    hemisphere.intensity *= 1.5 - 0.5 * level;
    hemisphere.color.lerp(new THREE.Color(daylight.color), (1 - level) * 0.7);
    windowLight.intensity = daylight.power * (1 - level) * (0.1 + 0.9 * drapes);
    flame.visible = level > 0.5;
    setLamp(level);
    mood.set(shadowed, LIGHT.lamp, level);
    post.setMood(shadowed, blurred);
  }

  function setGuest(id: GuestId, expr: Expr, visible = true) {
    walk?.end();
    guest.visible = cup.visible = visible;
    seat();
    if (!shapes.has(id)) shapes.set(id, relief(drawGuest(id, 'normal'), PX));
    guest.geometry = shapes.get(id)!;
    const material = guest.material as THREE.MeshStandardMaterial;
    material.map = material.emissiveMap = guestTexture(id, expr);
    drink.color.set(['yuno', 'tokiwa', 'olga'].includes(id) ? 0xc4621f : 0x4a2210); // お茶の客と珈琲の客
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // 客の出入り。画面の右の外から歩いてきて、カウンターの席に座る。
  type Walk = { leaving: boolean; start: number; from: number; step: number; sat: boolean; on: { step: (n: number) => void; sit: () => void }; end: () => void };
  let walk: Walk | null = null;
  const STEPS = 5, STEP_MS = 360, SIT_MS = 380;
  /** 体の向き(右が正)と厚み。席では正面を向き、絵のままの平らな見え方に戻す */
  const pose = (yaw: number, depth: number, roll = 0) => { guest.rotation.set(0, yaw, roll); guest.scale.z = Math.max(0.01, depth); };
  const seat = () => { guest.position.x = SEAT.x; guest.position.z = SEAT.z; pose(0, 0); lift = 0; };
  let lift = 0; // 立っている間の高さ
  function place(k: number): void {
    // k は 0=画面の外 1=席の前
    const ease = 1 - (1 - k) ** 1.5;
    const turned = THREE.MathUtils.smoothstep(1 - k, 0, 0.3);
    guest.position.x = THREE.MathUtils.lerp(walk!.from, SEAT.x, ease);
    guest.position.z = THREE.MathUtils.lerp(-1.6, SEAT.z, ease);
    const stride = Math.sin(k * STEPS * Math.PI);
    lift = 0.04 + 0.1 * ease + Math.abs(stride) * PX * 2;
    // 進む方へ体を向け、歩幅に合わせて肩を振る。席の手前で正面に向き直る
    guest.position.z -= 0.16 * turned; // 厚みの分だけ、カウンターから離れて歩く
    pose((walk!.leaving ? 1 : -1) * turned * 0.72 + stride * 0.09 * turned, turned, stride * 0.012);
  }
  function animateWalk(ms: number): void {
    if (!walk) return;
    walk.start ||= ms;
    const t = ms - walk.start, total = STEPS * STEP_MS;
    const moving = walk.leaving ? t - SIT_MS * 0.6 : t;
    const k = THREE.MathUtils.clamp(moving / total, 0, 1);
    const n = Math.floor(k * STEPS);
    if (moving > 0 && n !== walk.step && n < STEPS) { walk.step = n; walk.on.step(n); }
    if (walk.leaving) {
      if (moving <= 0) lift = 0.14 * Math.max(0, t / (SIT_MS * 0.6));
      else place(1 - k);
      if (k >= 1) { guest.visible = false; walk.end(); }
      return;
    }
    place(k);
    if (k < 1) return;
    if (!walk.sat) { walk.sat = true; walk.on.sit(); }
    const down = (t - total) / SIT_MS;
    lift = 0.14 * Math.max(0, 1 - down * down);
    if (down >= 1) walk.end();
  }
  /** 客が入ってくる、または出ていく。終わると解決する */
  function move(leaving: boolean, on: Walk['on']): Promise<void> {
    walk?.end();
    if (!leaving) guest.visible = true;
    if (still.matches) { guest.visible = !leaving; return Promise.resolve(); }
    return new Promise((done) => {
      const edge = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect * (3.65 + 1.6) + 0.65;
      walk = { leaving, start: 0, from: edge, step: -1, sat: false, on, end: () => { walk = null; seat(); done(); } };
      if (!leaving) place(0);
    });
  }
  /** 扉が開いている間の光。0 から 1 */
  let door = 0, doorTo = 0;
  let levelTo = 1;
  let drapesFrom = -1; // 開き始めた時刻。-1 は動いていない
  const DRAPES_MS = 1300;

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    camera.aspect = w / h;
    // 横に見える幅を固定する。背の低い画面では、灯りまで入るように少し引く。
    camera.fov = (Math.atan(THREE.MathUtils.clamp(Math.max(0.238 / camera.aspect, 0.285), 0, 0.39)) * 360) / Math.PI;
    // カウンターの手前の縁が画面の下端に来るように、映す範囲をずらす
    camera.clearViewOffset();
    camera.position.set(0, 2.16, 3.65);
    camera.lookAt(0, 1.72, -0.9);
    camera.updateMatrixWorld();
    const edge = new THREE.Vector3(0, 0.98, 0.11).project(camera);
    camera.setViewOffset(w, h, 0, ((1 - edge.y) / 2) * h - h, w, h);
    camera.updateProjectionMatrix();
    post.setSize(w, h, Math.min(devicePixelRatio, 2));
  }).observe(canvas);

  renderer.setAnimationLoop((ms) => {
    const t = still.matches ? 0 : ms / 1000;
    animateWalk(ms);
    door += (doorTo - door) * 0.12;
    doorLight.intensity = door * (1 + daylight.power * 0.4);
    if (level !== levelTo) {
      level = Math.abs(levelTo - level) < 0.02 || still.matches ? levelTo : level + (levelTo - level) * 0.14;
      setLight(...lightMode);
    }
    if (drapesFrom >= 0) {
      const k = still.matches ? 1 : Math.min(1, Math.max(0, ms - drapesFrom) / DRAPES_MS);
      drapes = k * k * (3 - 2 * k);
      room.curtains(drapes);
      if (k >= 1) drapesFrom = -1;
    }
    guest.position.y = guestY + lift + (!walk && Math.sin(t * 1.4) > 0.6 ? -PX : 0);
    rain.position.y = -((t * 2.2) % 0.5);
    steam.forEach((s, i) => {
      const k = (t * 0.28 + i / steam.length) % 1;
      s.position.set(Math.sin(k * 7 + i) * 0.025, 0.14 + k * 0.28, 0);
      s.scale.setScalar(0.05 + k * 0.08);
      s.material.opacity = Math.sin(k * Math.PI) * 0.65;
    });
    mood.update(t);
    post.render(t);
  });

  // 歴史が変わると掛かる地図
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = 96; mapCanvas.height = 72;
  const mapTexture = toTexture(mapCanvas);
  const wallMap = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshStandardMaterial({ map: mapTexture, roughness: 0.9 }));
  wallMap.position.set(-1.14, 2.7, -2.33);
  wallMap.visible = false;
  scene.add(wallMap);
  function setMap(kind: 'stars' | 'names' | 'body' | 'none' | null): void {
    wallMap.visible = kind !== null;
    if (kind) { drawMap(mapCanvas, kind); mapTexture.needsUpdate = true; }
  }

  return {
    setTime, setGuest, setLight, setMap,
    /** 客を見せる準備。席に着くまで一杯は出さない */
    prepare(id: GuestId) { setGuest(id, 'normal', false); },
    enter: (on: Walk['on']) => move(false, on),
    leave(on: Walk['on']) { cup.visible = false; return move(true, on); },
    /** 出入りの途中なら、すぐ終わらせる */
    skip() {
      const leaving = walk?.leaving;
      walk?.end();
      if (leaving) guest.visible = false;
    },
    serve() { cup.visible = true; },
    door(open: boolean) { doorTo = open ? 1 : 0; },
    /** カーテン。閉めるときと、途中からのときは、すぐ変える */
    curtains(open: boolean, now = false) {
      if (open && !now) { drapesFrom = performance.now(); return; }
      drapesFrom = -1;
      drapes = open ? 1 : 0;
      room.curtains(drapes);
      setLight(...lightMode);
    },
    /** 店の灯り。すぐ変えるか、ふわっとつけるか */
    lights(on: boolean, now = false) {
      levelTo = on ? 1 : 0;
      if (now) { level = levelTo; setLight(...lightMode); }
    },
  };
}
