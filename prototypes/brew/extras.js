/* 仕上げの道具:牛乳、クリーム、氷のグラス、角砂糖と炎 */
import { kit } from './stage3d.js';
import { stream as makeStream } from './liquid.js';
const { THREE, MAKE, std, steel, brass, knobWood, glassMat, mesh, group, lathe, cyl, ring, glow, warm, key } = kit;
export const AFTER = ['cream', 'stir', 'brandy', 'flame'];
export const CREAM = { R: 20.5, n: 52 };
export function milkPose(theta, M) {
  const c = Math.cos(theta), s = Math.sin(theta), k = THREE.MathUtils.smoothstep(theta, 0, 0.5), L = THREE.MathUtils.lerp;
  const lx = 21 * c + 47 * s, ly = -21 * s + 47 * c;
  return { x: L(M.x - 56, M.x - 12 - lx, k), y: L(0, 80 - ly, k), z: L(M.z - 8, M.z, k), lipX: L(M.x - 56, M.x - 12 - lx, k) + lx, lip: L(0, 80 - ly, k) + ly };
}
export function makeExtras(root, MUG, mugParts, cup, splash) {
  const at = group(); at.position.set(MUG.x, 0, MUG.z); root.add(at);
  /* 牛乳差し */
  const shell = steel.clone(); shell.side = THREE.DoubleSide;
  const jug = group(lathe([[0, 0], [17, 0], [18.5, 2], [18, 20], [14.5, 36], [16, 47]], shell), ring(16, 0.9, steel, 47));
  const spout = mesh(new THREE.ConeGeometry(6, 15, 20, 1, true), shell, 15.5, 43); spout.rotation.z = -2.5; spout.scale.z = 0.9; jug.add(spout);
  const jh = mesh(new THREE.TorusGeometry(12, 2, 12, 28, Math.PI), steel, -16, 25); jh.rotation.z = Math.PI / 2; jug.add(jh);
  const inJug = mesh(new THREE.CylinderGeometry(15, 15, 0.6, 32), std(0xf6efe0, { roughness: 0.5 }), 0, 40); jug.add(inJug); root.add(jug);
  const milk = makeStream(root);
  /* クリーム。絞った跡の高さを持つ一枚の面 */
  const { R, n } = CREAM, H = new Float32Array(n * n), geo = new THREE.PlaneGeometry(R * 2, R * 2, n - 1, n - 1); geo.rotateX(-Math.PI / 2);
  const cream = mesh(geo, std(0xfff6e6, { roughness: 0.55 })); cream.frustumCulled = false; at.add(cream);
  const px = geo.attributes.position; for (let k = 0; k < px.count; k++) { const d = Math.hypot(px.getX(k), px.getZ(k)); if (d > R) { px.setX(k, px.getX(k) * R / d); px.setZ(k, px.getZ(k) * R / d); } } // 四隅を丸める
  let dirty = true;
  const bag = group(mesh(new THREE.ConeGeometry(13, 46, 24), std(0xe9e2d2, { roughness: 0.8 }), 0, 36), mesh(new THREE.ConeGeometry(4, 15, 16), steel, 0, 8), mesh(new THREE.SphereGeometry(7, 16, 10), std(0xe9e2d2, { roughness: 0.8 }), 0, 62));
  bag.children[0].rotation.x = bag.children[1].rotation.x = Math.PI; at.add(bag);
  /* 氷とグラス */
  const clear = glassMat.clone(); clear.fragmentShader = clear.fragmentShader.replace('f*.6', 'f*.16'); // 上から見ても中の色が濁らないガラス
  const glass = group(lathe([[0, 0], [20, 0], [22.6, 3], [23.4, 54], [23, 55]], clear), ring(23.3, 0.7, glassMat, 54.5), cyl(21, 20, 4, std(0xb8d4dc, { roughness: 0.15 }), 0, 2, 0));
  const mark = ring(23.4, 0.7, std(0x3b6ea8), 4 + MUG.h * 0.8); glass.add(mark);
  const frost = mesh(new THREE.CylinderGeometry(23.5, 22.6, 50, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0xe8f6fa, transparent: true, opacity: 0, depthWrite: false }), 0, 27); frost.castShadow = false; glass.add(frost); at.add(glass);
  const cubes = [[-9, 7], [9, 5], [0, -9], [-8, -3], [8, -6], [1, 8]].map(([x, z], i) => { const m = MAKE.ice(); m.scale.setScalar(1.12); at.add(m); return { m, x, z, lvl: i < 3 ? 0 : 1, a: i * 1.3, fell: 0 }; });
  const spoon = MAKE.spoon(); at.add(spoon);
  /* 縁に渡した匙と角砂糖 */
  const bridge = group(mesh(new THREE.BoxGeometry(66, 1.4, 4), steel, 24, 0.5), mesh(new THREE.SphereGeometry(8, 24, 12), steel));
  bridge.children[1].scale.set(1.25, 0.28, 1); at.add(bridge);
  const sugar = mesh(new THREE.BoxGeometry(9, 8, 9), std(0xfbf7ee, { roughness: 0.9 })); at.add(sugar);
  const fire = [0, 1, 2].map((i) => { const a = glow(0x3f7bff), b = glow(0xcfe0ff); for (const q of [a, b]) q.material.depthTest = false; at.add(a, b); return { a, b, i }; });
  const bottle = group(lathe([[0, 0], [11, 0], [12, 2], [12, 34], [4, 46], [4, 58], [5, 59], [5, 61]], std(0x7a3a12, { roughness: 0.12 })), lathe([[12.2, 8], [12.3, 9], [12.3, 26], [12.2, 27]], std(0xe8d9b4))); root.add(bottle);
  const brandy = makeStream(root), A = new THREE.Vector3(), B = new THREE.Vector3(), white = new THREE.Color('#fbf7ee'), amber = new THREE.Color('#c27a2c'), burnt = new THREE.Color('#2e160a');
  const keyI = key.intensity; let wasMilk = false;
  return {
    reset() { H.fill(0); dirty = true; for (const c of cubes) c.fell = 0; },
    /* 絞り口の跡を1つ足す。前の跡の上なら少し高くなる */
    pipe(x, z) { const ci = Math.round(((x / R + 1) / 2) * (n - 1)), cj = Math.round(((z / R + 1) / 2) * (n - 1)), under = (H[cj * n + ci] || 0) * 0.72, r = 5.4, q = Math.ceil((r / (2 * R)) * n);
      for (let j = Math.max(0, cj - q); j <= Math.min(n - 1, cj + q); j++) for (let i = Math.max(0, ci - q); i <= Math.min(n - 1, ci + q); i++) { const X = (i / (n - 1) - 0.5) * 2 * R, Z = (j / (n - 1) - 0.5) * 2 * R, d = Math.hypot(X - x, Z - z); if (d < r && Math.hypot(X, Z) < R) H[j * n + i] = Math.max(H[j * n + i], Math.min(24, under + Math.sqrt(r * r - d * d) * 1.15)); } dirty = true; },
    creamAt(x, z) { const i = Math.round(((x / R + 1) / 2) * (n - 1)), j = Math.round(((z / R + 1) / 2) * (n - 1)); return H[j * n + i] || 0; },
    update(G, cupY, dt, t) {
      const s = G.step, m = G.menu, end = s === 'end', on = s === 'serve' || AFTER.includes(s) || end;
      for (const p of mugParts) p.visible = m !== 'ice'; glass.visible = m === 'ice'; cup.mesh.scale.setScalar(1);
      /* 牛乳 */
      jug.visible = m === 'aulait' && (s === 'serve' || s === 'press'); const q = milkPose(G.mTilt, MUG); jug.position.set(q.x, q.y, q.z); jug.rotation.z = -G.mTilt; inJug.rotation.z = G.mTilt * 0.5;
      const mf = m === 'aulait' && s === 'serve' && G.mFlow > 0.02;
      milk.update(mf, A.set(q.lipX, q.lip - 1, MUG.z), B.set(q.lipX + 3 + G.mFlow * 6, cupY, MUG.z), 1 + G.mFlow * 2.4, dt, t); milk.u.col.value.set('#efe6d4'); milk.u.rimc.value.set('#fffaf0'); milk.u.a.value = 0.95;
      if (milk.landed) { cup.u.hit.value.set(milk.p1.x, 0, milk.p1.z); cup.slosh.amp += (1 - cup.slosh.amp) * Math.min(1, dt * 9); cup.slosh.vx += (Math.random() - 0.5) * dt * 4; if (Math.random() < dt * 14) splash(milk.p1, cupY, '#f2e8d6', MUG, 19); }
      wasMilk = mf;
      /* クリーム */
      cream.visible = m === 'wiener' && (s === 'cream' || end); cream.position.y = cupY - 1.2;
      if (cream.visible && dirty) { dirty = false; for (let k = 0; k < H.length; k++) px.setY(k, H[k] > 0 ? H[k] * 0.9 : -4); px.needsUpdate = true; geo.computeVertexNormals(); }
      bag.visible = s === 'cream' && G.fx !== null; if (bag.visible) { const h = this.creamAt(G.fx, G.fz); bag.position.lerp(A.set(G.fx, cupY + 1 + h * 0.8, G.fz), 0.6); bag.rotation.z = -0.28; bag.scale.set(G.squeeze ? 0.95 + Math.sin(t * 20) * 0.02 : 1, 1, 1); }
      /* 氷 */
      for (const [i, c] of cubes.entries()) {
        c.m.visible = m === 'ice' && on; if (!c.m.visible) continue;
        if (s === 'serve') c.fell = Math.min(1, c.fell + dt / (0.28 + i * 0.09)); c.a += dt * (G.spin || 0) * 1.1;
        const melt = 1.12 - 0.42 * Math.min(1, G.cold), base = 10 + c.lvl * 11, float = cupY - 2 + (c.lvl - 1) * 8 * 0.6, y = Math.max(base, Math.min(48, float)) + Math.sin(t * 2.3 + i) * 0.3 * (G.mug > 0.3 ? 1 : 0);
        const ca = Math.cos(c.a - i * 1.3), sa = Math.sin(c.a - i * 1.3); c.m.position.set(c.x * ca - c.z * sa, y + (1 - c.fell * c.fell) * 90, c.x * sa + c.z * ca); c.m.rotation.set(0.25 * Math.sin(i * 2), -c.a, 0.3 * Math.cos(i * 3)); c.m.scale.setScalar(melt);
      }
      frost.material.opacity = Math.min(0.045, G.cold * 0.07);
      spoon.visible = s === 'stir' && m === 'ice'; if (spoon.visible) { spoon.position.set(Math.cos(G.sa) * 14, 12, Math.sin(G.sa) * 14); spoon.rotation.set(Math.sin(G.sa) * 0.22, 0, -Math.cos(G.sa) * 0.22); }
      /* 角砂糖と炎 */
      const ry = m === 'royal' && (s === 'brandy' || s === 'flame'), sink = G.sink || 0;
      bridge.visible = ry; bridge.rotation.x = Math.min(1, sink * 3.5) * 1.2; const away = Math.max(0, sink - 0.45); bridge.position.set(away * 70, 53 + away * 26, 0);
      sugar.visible = ry && sink < 0.75; sugar.position.set(0, 59 - Math.max(0, sink - 0.15) ** 2 * 120 - G.burn * 1.6, Math.min(1, sink * 3) * 5); sugar.scale.set(1, 1 - G.burn * 0.3, 1);
      sugar.material.color.copy(white).lerp(amber, Math.min(1, G.soak * 0.45 + G.burn * 1.3)).lerp(burnt, Math.max(0, G.burn - 0.62) * 2.6); if (s === 'flame') { sugar.material.emissive.copy(sugar.material.color).multiplyScalar(0.62); sugar.material.color.multiplyScalar(0.1); } else sugar.material.emissive.set(0); sugar.material.roughness = 0.9 - 0.6 * Math.min(1, G.burn * 1.5);
      const lit = s === 'flame' ? (sink > 0.5 ? Math.max(0, 1 - (sink - 0.5) * 1.6) : Math.min(1, G.time * 3)) : 0;
      for (const { a, b, i } of fire) { a.visible = b.visible = lit > 0.02; const w = Math.sin(t * 13 + i * 2) * 1.6 + Math.sin(t * 29 + i) * 0.9, wide = sink > 0.5 ? 12 : 4.5, y0 = sink > 0.5 ? cupY : 73; a.position.set((i - 1) * wide + w * 0.5, y0 + 7 * lit, 3); a.scale.set((sink > 0.5 ? 15 : 17) * lit, (30 + w * 3 - Math.abs(i - 1) * 9) * lit * (sink > 0.5 ? 0.6 : 1), 1); b.position.set((i - 1) * wide * 0.8 + w * 0.4, y0 + 4 * lit, 3.5); b.scale.set(8 * lit, (15 + w) * lit, 1); if (sink > 0.5) b.visible = false; }
      warm.color.set(0x4a74ff); warm.position.set(MUG.x, 30, MUG.z + 14); warm.intensity = lit * (1500 + Math.sin(t * 21) * 260); key.intensity = keyI * (s === 'flame' ? 1 - 0.7 * Math.min(1, G.time * 2) : 1);
      bottle.visible = s === 'brandy'; const bt = G.drip ? 1 : 0; G.bt = (G.bt || 0) + (bt - (G.bt || 0)) * Math.min(1, dt * 10); const th = 1.1 + G.bt * 0.75;
      bottle.rotation.z = th; bottle.position.set(MUG.x + 2 + 61 * Math.sin(th) + (1 - G.bt) * 22, 88 - 61 * Math.cos(th) + (1 - G.bt) * 12, MUG.z - (1 - G.bt) * 14);
      brandy.update(s === 'brandy' && G.drip && G.bt > 0.8, A.set(MUG.x + 2, 87, MUG.z), B.set(MUG.x, 63, MUG.z), 0.95, dt, t); brandy.u.col.value.set('#b4641c'); brandy.u.rimc.value.set('#f0b050'); brandy.u.a.value = 0.8;
    },
  };
}
