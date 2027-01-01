// 立体の店内。カウンターの前面が z=0、奥の壁が z=-2.4。単位はおよそメートル。
import * as THREE from 'three';
import { drawGuest, type Expr, type GuestId } from '../art/figures';
import { createPost } from './post';
import { drawScenery, type SceneryId } from '../art/scenery';
import { createKit } from './kit';
import { buildRoom } from './rooms';
import { radialGlow, toTexture, wood } from './textures';

export type TimeId = 'morning' | 'evening' | 'night' | 'rain';

export const times: Record<TimeId, {
  label: string; clock: [number, number]; sun: number; sunPower: number;
  ambient: number; ambientPower: number; lamp: number; rain: boolean;
}> = {
  morning: { label: '朝', clock: [8, 0], sun: 0xfff0d0, sunPower: 2.0, ambient: 0xcfe0e0, ambientPower: 1.1, lamp: 1.5, rain: false },
  evening: { label: '夕方', clock: [17, 30], sun: 0xff9a55, sunPower: 2.0, ambient: 0xd0b0b0, ambientPower: 1.15, lamp: 5, rain: false },
  night: { label: '月夜', clock: [21, 10], sun: 0x8c93e6, sunPower: 1.2, ambient: 0x6a6ab0, ambientPower: 0.7, lamp: 6, rain: false },
  rain: { label: '雨の夜', clock: [21, 10], sun: 0x7c93d6, sunPower: 1.1, ambient: 0x5a6aa0, ambientPower: 0.65, lamp: 7, rain: true },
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

  const room = buildRoom(kit);
  scene.add(room.group);

  // 窓の外の景色。遠い絵ほど奥に置き、視点が動くとずれて見える。
  const viewPlanes = [11, 9.4, 8, 6.9].map((distance, i) => {
    const k = distance / 6.05; // カメラから壁までを1とした遠さ
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(2 * k, 2 * k),
      new THREE.MeshBasicMaterial({ color: 0xe6e6e6, transparent: i > 0, depthWrite: i === 0, toneMapped: false }));
    plane.position.set(0, 2.16 + (1.9 - 2.16) * k, 3.65 - distance);
    scene.add(plane);
    return plane;
  });
  const views = new Map<string, THREE.Texture[]>();
  const viewTextures = (scenery: SceneryId, id: TimeId) => {
    const key = `${scenery} ${id}`;
    if (!views.has(key)) views.set(key, drawScenery(scenery, id).map((source) => {
      // 窓の外は焦点を外す。一度縮めてから引き伸ばしてぼかす(どのブラウザでも同じになる)
      const scaled = (from: HTMLCanvasElement, size: number) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const g = canvas.getContext('2d')!;
        g.imageSmoothingQuality = 'high';
        g.drawImage(from, 0, 0, size, size);
        return canvas;
      };
      const map = toTexture(scaled(scaled(source, 84), 168));
      map.magFilter = map.minFilter = THREE.LinearFilter;
      return map;
    }));
    return views.get(key)!;
  };
  const rainGeometry = new THREE.BufferGeometry();
  const drops: number[] = [];
  for (let i = 0; i < 620; i++) {
    const x = ((i * 97) % 700) / 100 - 3.5, y = ((i * 53) % 260) / 100, z = -2.6 - ((i * 31) % 100) / 100;
    drops.push(x, y + 0.8, z, x - 0.025, y + 0.68, z);
  }
  rainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(drops, 3));
  const rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({ color: 0xa9c6ee, transparent: true, opacity: 0.5 }));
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
  add(new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.044, 10), new THREE.MeshBasicMaterial({ color: 0xffb84a })), 0, 0.095, 0, siphon);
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
  const guest = plane(guestCanvas, guestTexture('yuno', 'normal'));
  const guestY = 1.03 + (64 - 104) * -PX;
  add(guest, 0.06, guestY, -0.8);
  guest.receiveShadow = false;

  // 吊り灯り: 昭和の喫茶店や古い家にある、縁が波打つ乳白ガラスの笠と布巻きのコード
  const profile = [[0.27, 0], [0.235, 0.028], [0.17, 0.07], [0.105, 0.125], [0.06, 0.17], [0.04, 0.19]].map(([r, y]) => new THREE.Vector2(r, y));
  const shade = new THREE.LatheGeometry(profile, 72);
  const vertex = shade.attributes.position;
  for (let i = 0; i < vertex.count; i++) {
    const [x, y, z] = [vertex.getX(i), vertex.getY(i), vertex.getZ(i)];
    const wave = Math.cos(Math.atan2(x, z) * 12) * Math.max(0, 1 - y / 0.09);
    vertex.setXYZ(i, x * (1 + wave * 0.05), y - wave * 0.016, z * (1 + wave * 0.05));
  }
  shade.computeVertexNormals();
  add(new THREE.Mesh(shade, new THREE.MeshStandardMaterial({
    color: 0xf2ead8, emissive: 0xffdca8, emissiveIntensity: 0.34, roughness: 0.18, side: THREE.DoubleSide,
  })), 0, 2.92, -0.7);
  add(cylinder(0.04, 0.048, 0.07, brass), 0, 3.14, -0.7);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.006, 8, 24), brass), 0, 3.11, -0.7).rotation.x = Math.PI / 2;
  add(cylinder(0.007, 0.007, 1.2, mat(0x2a1a12)), 0, 3.77, -0.7);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })), 0, 2.915, -0.7);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialGlow('rgba(255,196,120,0.4)'), blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.set(0.75, 0.55, 1);
  add(halo, 0, 2.9, -0.65);

  // 窓の外をゆっくり昇る灯籠(朝は光の花びら)
  const glow = radialGlow('rgba(255,255,255,1)');
  const floats = Array.from({ length: 12 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, toneMapped: false }));
    scene.add(s);
    return s;
  });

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

  function setTime(id: TimeId, scenery: SceneryId = 'town'): void {
    const t = times[id];
    const [h, m] = t.clock;
    room.hour.rotation.z = -(((h % 12) + m / 60) / 12) * Math.PI * 2;
    room.minute.rotation.z = -(m / 60) * Math.PI * 2;
    viewTextures(scenery, id).forEach((map, i) => {
      const material = viewPlanes[i].material as THREE.MeshBasicMaterial;
      material.map = map;
      material.needsUpdate = true;
    });
    sun.color.set(t.sun); sun.intensity = t.sunPower;
    rim.color.set(t.sun); rim.intensity = t.sunPower * 1.2;
    hemisphere.color.set(t.ambient); hemisphere.intensity = t.ambientPower;
    lamp.intensity = t.lamp; counterLamp.intensity = t.lamp * 0.35;
    rain.visible = t.rain;
    floats.forEach((s) => {
      s.visible = !t.rain && (scenery === 'town' || scenery === 'lane' || scenery === 'sakura');
      s.material.color.set(scenery === 'sakura' || id === 'morning' ? 0xffc8dc : 0xffc060);
    });
  }

  function setGuest(id: GuestId, expr: Expr) {
    const material = guest.material as THREE.MeshStandardMaterial;
    material.map = material.emissiveMap = guestTexture(id, expr);
    drink.color.set(id === 'yuno' ? 0xc4621f : 0x4a2210); // ユノはお茶、ほかは珈琲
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
    // 視点をわずかに動かすと、手前と奥がずれて奥行きが出る
    eye.lerp(still.matches ? eye.set(0, 0) : pointer, 0.05);
    camera.position.set(eye.x * 0.14 + Math.sin(t * 0.23) * 0.05, 2.16 - eye.y * 0.1 + Math.sin(t * 0.31) * 0.015, 3.65);
    camera.lookAt(0, 1.72, -0.9);
    guest.position.y = guestY + (Math.sin(t * 1.4) > 0.6 ? -PX : 0);
    rain.position.y = -((t * 2.2) % 0.5);
    floats.forEach((s, i) => {
      const k = (t * (0.018 + (i % 3) * 0.004) + i * 0.37) % 1;
      const side = i % 2 ? 1 : -1; // 中央は客がいるので左右に分ける
      s.position.set(side * (0.32 + ((i * 7) % 9) * 0.045) + Math.sin(t * 0.4 + i) * 0.04, 1.15 + k * 1.5, -2.55);
      s.scale.setScalar(0.035 + (i % 4) * 0.012);
      s.material.opacity = Math.min(1, Math.sin(k * Math.PI) * 1.6);
    });
    steam.forEach((s, i) => {
      const k = (t * 0.28 + i / steam.length) % 1;
      s.position.set(Math.sin(k * 7 + i) * 0.025, 0.14 + k * 0.28, 0);
      s.scale.setScalar(0.05 + k * 0.08);
      s.material.opacity = Math.sin(k * Math.PI) * 0.65;
    });
    post.render(t);
  });

  /** 景色の候補を見比べるときだけ、客を隠す */
  const showGuest = (visible: boolean) => { guest.visible = visible; };

  return { setTime, setGuest, showGuest };
}
