/* 仕上げの道具:牛乳とクリーム */
import { kit } from './stage3d.js';
import { stream as makeStream } from './liquid.js';
const { THREE, MAKE, std, steel, brass, knobWood, mesh, group, lathe, cyl, ring, warm } = kit;
export const AFTER = ['cream'];
export const CREAM = { R: 20.5, n: 52 };
export function milkPose(theta, M) {
  const c = Math.cos(theta), s = Math.sin(theta), k = THREE.MathUtils.smoothstep(theta, 0, 0.5), L = THREE.MathUtils.lerp;
  const lx = 21 * c + 47 * s, ly = -21 * s + 47 * c;
  return { x: L(M.x - 56, M.x - 12 - lx, k), y: L(0, 80 - ly, k), z: L(M.z - 8, M.z, k), lipX: L(M.x - 56, M.x - 12 - lx, k) + lx, lip: L(0, 80 - ly, k) + ly };
}
export function makeExtras(root, MUG, cup, splash) {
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
  let wasMilk = false; const A = new THREE.Vector3(), B = new THREE.Vector3();
  warm.intensity = 0;
  return {
    reset() { H.fill(0); dirty = true; },
    /* 絞り口の跡を1つ足す。前の跡の上なら少し高くなる */
    pipe(x, z) { const ci = Math.round(((x / R + 1) / 2) * (n - 1)), cj = Math.round(((z / R + 1) / 2) * (n - 1)), under = (H[cj * n + ci] || 0) * 0.72, r = 5.4, q = Math.ceil((r / (2 * R)) * n);
      for (let j = Math.max(0, cj - q); j <= Math.min(n - 1, cj + q); j++) for (let i = Math.max(0, ci - q); i <= Math.min(n - 1, ci + q); i++) { const X = (i / (n - 1) - 0.5) * 2 * R, Z = (j / (n - 1) - 0.5) * 2 * R, d = Math.hypot(X - x, Z - z); if (d < r && Math.hypot(X, Z) < R) H[j * n + i] = Math.max(H[j * n + i], Math.min(24, under + Math.sqrt(r * r - d * d) * 1.15)); } dirty = true; },
    creamAt(x, z) { const i = Math.round(((x / R + 1) / 2) * (n - 1)), j = Math.round(((z / R + 1) / 2) * (n - 1)); return H[j * n + i] || 0; },
    update(G, cupY, dt, t) {
      const s = G.step, m = G.menu, end = s === 'end';
      /* 牛乳 */
      jug.visible = m === 'aulait' && (s === 'serve' || s === 'press'); const q = milkPose(G.mTilt, MUG); jug.position.set(q.x, q.y, q.z); jug.rotation.z = -G.mTilt; inJug.rotation.z = G.mTilt * 0.5;
      const mf = m === 'aulait' && s === 'serve' && G.mFlow > 0.02;
      milk.update(mf, A.set(q.lipX, q.lip - 1, MUG.z), B.set(q.lipX + 3 + G.mFlow * 6, cupY, MUG.z), 1 + G.mFlow * 2.4, dt, t); milk.u.col.value.set('#efe6d4'); milk.u.rimc.value.set('#fffaf0'); milk.u.a.value = 0.95;
      if (milk.landed) { cup.u.hit.value.set(milk.p1.x, 0, milk.p1.z); cup.slosh.amp += (1 - cup.slosh.amp) * Math.min(1, dt * 9); cup.slosh.vx += (Math.random() - 0.5) * dt * 4; if (Math.random() < dt * 14) splash(milk.p1, cupY, '#f2e8d6', MUG, 19); }
      wasMilk = mf;
      /* クリーム */
      cream.visible = m === 'wiener' && (s === 'cream' || end); cream.position.y = cupY - 1.2;
      if (cream.visible && dirty) { dirty = false; for (let k = 0; k < H.length; k++) px.setY(k, H[k] > 0 ? H[k] * 0.9 : -4); px.needsUpdate = true; geo.computeVertexNormals(); }
      bag.visible = s === 'cream' && G.fx !== null; if (bag.visible) { const h = this.creamAt(G.fx, G.fz); bag.position.lerp(A.set(G.fx, cupY + 1 + h * 0.8, G.fz), 0.6); bag.rotation.set(-0.5, 0, -0.95); bag.scale.set(G.squeeze ? 0.95 + Math.sin(t * 20) * 0.02 : 1, 1, 1); }
    },
  };
}
