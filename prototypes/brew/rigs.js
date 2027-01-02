/* プレスを使わない2つの淹れ方。砂で沸かすトルココーヒーと、レバー式の機械で淹れるアフォガート。
   それぞれが、器具・指の動き・進行・目盛りをひとまとまりで持つ。座標はカップの位置が原点 */
import { kit } from './stage3d.js';
import { stream } from './liquid.js';
import { MUG, VIEWS, root, drops, rigs, pick, project } from './hand-scene.js';
import { makeDemitasse } from './mugs.js';
import { RIG } from './menus.js';
const { THREE, std, steel, brass, mesh, group, lathe, ring, tex, glassMat } = kit;
const copper = std(0xb8683c, { metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide }), wood = std(0x4a2614, { roughness: 0.5 }), white = std(0xe9e1d0, { roughness: 0.4, side: THREE.DoubleSide }), blue = std(0x4a78a8), coffee = std(0x2c1208, { roughness: 0.15 }), steel2 = Object.assign(steel.clone(), { side: THREE.DoubleSide });
const rod = (r, h, m, x = 0, y = 0, z = 0) => mesh(new THREE.CylinderGeometry(r, r, h, 40), m, x, y, z), box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const tube = (pts, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 32, r, 10), m);
const dome = (r, m, k) => { const d = mesh(new THREE.SphereGeometry(r, 40, 16, 0, 6.2832, 0, 1.5708), m); d.scale.y = k; return d; };
const dots = (base, cols, n, size, S = 256) => tex(S, S, (g) => { g.fillStyle = base; g.fillRect(0, 0, S, S); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(Math.random() * S, Math.random() * S, Math.random() * size + 0.8, 0, 7); g.fill(); } });
const X = MUG.x, Z = MUG.z, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, A = new THREE.Vector3(), B = new THREE.Vector3();
const at = (x, y, z) => project(X + x, y, Z + z), view = (x, y, z, d, p) => [[X + x, y, Z + z], d, p];
Object.assign(VIEWS, { tmix: view(130, 22, 2, 430, 50), sand: view(40, 36, 2, 400, 42), tpour: view(-14, 32, 20, 300, 44), tamp: view(112, 24, 22, 290, 38), pull: view(0, 68, 0, 410, 20), drizzle: view(-44, 34, 30, 250, 52) });
const rig = () => { const g = group(); g.position.set(X, 0, Z); g.visible = false; root.add(g); return g; };
/* 3段階の出来の平均 → 点 */
const score = (ms) => Math.round((ms.reduce((a, m) => a + [0.25, 0.68, 1][m], 0) / ms.length) * 100);

export function makeRigs(h) {
  const { pop, mark, go, hit, bubble, bean, steam, txt, dial, every, served, chime, g, VW } = h, G = () => h.G(), bar = (x, y, w, v, c) => { g.fillStyle = '#1c0d07d0'; g.fillRect(x - 2, y - 2, w + 4, 10); g.fillStyle = '#5d4638'; g.fillRect(x, y, w, 6); g.fillStyle = c; g.fillRect(x, y, w * clamp(v), 6); };
  const bob = () => Math.sin(h.T() * 5) * 2;

  /* ───── トルココーヒー ───── */
  const turk = (() => {
    const gr = rig(), sand = std(0xffffff, { roughness: 1, map: dots('#cfa468', ['#b98a4e', '#e2bd84'], 2600, 0.7) });
    const TRAY = { x: 40, z: -8 }, MIX = { x: 131, z: 44 }, CUP = { x: -30, z: 24 };
    const ripples = [25, 29, 33].map((r) => ring(r, 0.7, sand, 18.2)), tray = group(rod(44, 16, brass, 0, 9), ring(44, 1.8, brass, 17), rod(41.6, 1, sand, 0, 17.6), ...ripples); tray.position.set(TRAY.x, 0, TRAY.z);
    const foamMat = new THREE.MeshStandardMaterial({ roughness: 0.75, map: dots('#a8713f', ['#8a5228', '#c08a54', '#6f3d1a', '#b77d48'], 600, 4) });
    const foam = dome(13.2, foamMat, 0.5), inside = rod(13.6, 1, std(0x6a3b1c, { roughness: 1 })), pot = group(lathe([[0, 0], [20, 0], [23, 4], [22, 16], [14, 30], [13.5, 34], [17, 41], [16, 41], [12.8, 34], [13, 30], [21, 15], [21, 4], [0, 2]], copper), tube([[16, 35, 0], [34, 41, 2], [60, 52, 6]], 2.2, brass), foam, inside);
    const tin = group(rod(14, 22, std(0x6b2f26, { roughness: 0.4 }), 0, 11), ring(14, 0.9, brass, 22), dome(12.6, std(0x4a2814, { roughness: 1 }), 0.35)); tin.children[2].position.y = 21; tin.position.set(104, 0, -14);
    const sugar = group(lathe([[0, 1], [8, 1], [14, 8], [15, 18], [14, 18], [0, 4]], white), ring(14.6, 0.5, blue, 18), dome(13, std(0xfffaf0, { roughness: 1 }), 0.5)); sugar.children[2].position.y = 15; sugar.position.set(136, 0, -42);
    const jug = group(lathe([[0, 1], [12, 1], [14, 4], [13, 24], [10, 32], [12, 40]], glassMat), rod(12, 24, std(0xb9d3d6, { roughness: 0.1, transparent: true, opacity: 0.55 }), 0, 15), tube([[11, 34, 0], [22, 32, 0], [21, 14, 0], [13, 10, 0]], 1.5, glassMat)); const JUG = new THREE.Vector3(166, 0, -20);
    const spoon = group(mesh(new THREE.SphereGeometry(5, 24, 12, 0, 6.2832, 1.5708, 1.5708), steel2), tube([[4, 0, 0], [16, 4, 0], [34, 12, 0]], 1, steel)), load = dome(4.6, std(0xffffff, { roughness: 1 }), 0.7); spoon.add(load);
    const cup = makeDemitasse();
    const drink = rod(1, 0.6, coffee), froth = mesh(new THREE.CircleGeometry(1, 40), Object.assign(foamMat.clone(), { transparent: true })); froth.rotation.x = -Math.PI / 2; cup.add(drink, froth);
    gr.add(tray, pot, tin, sugar, jug, spoon, cup); const water = stream(gr), pour = stream(gr);
    const GOLD = 0.72, SRC = { coffee: tin, sugar }, k = () => G().k;
    return {
      group: gr, first: 'tmix', rows: ['sugar', 'boil', 'froth'],
      init: () => ({ coffee: 0, sugar: 0, water: 0, act: null, heat: 0.3, rise: 0, lifts: [], depth: -0.6, dx: 0, held: false, tilt: 0, want: 0, cup: 0, froth: 1, flow: 0, wait: 0 }),
      down(p) {
        const s = G().step, q = k();
        if (s === 'tmix' && !q.act) {
          const d = (x, y, z) => { const o = at(x, y, z); return Math.hypot(o.x - p.x, o.y - p.y); }, c = [['coffee', d(104, 14, -14)], ['sugar', d(136, 12, -42)], ['water', d(166, 18, -20)]].sort((a, b) => a[1] - b[1])[0];
          if (c[1] > 34) return; if (c[0] === 'water' && !q.coffee) { pop(RIG.turk.first, VW / 2, 62, '#ff9c7a', 13); return; } if (c[0] === 'coffee' && q.coffee) return; if (c[0] === 'sugar' && q.sugar >= 2) { pop(RIG.turk.full, VW / 2, 62); return; }
          q.act = { kind: c[0], t: 0 }; hit(c[0] === 'water' ? 'glass' : 'metal', c[0] === 'water' ? 1900 : 2100, 0.05);
        }
        if (s === 'sand' && q.lifts.length < 3) { q.held = true; q.x0 = p.x - q.dx * 4; }
      },
      drag(p, ptr) { const q = k(); if (G().step === 'sand' && q.held) { q.want = clamp(0.7 + (p.y - ptr.y0) / 65, 0.15, 1); q.wantX = clamp((p.x - q.x0) / 4, -13, 13); } if (G().step === 'tpour' && !q.done) q.want = h.lean(p.y - ptr.y0); },
      up() {
        const q = k();
        if (G().step === 'sand' && q.held) { q.held = false; if (q.rise < 0.45) { pop(RIG.turk.early, VW / 2, 62); return; } this.lift(q.rise >= GOLD ? 2 : 1, q.rise >= GOLD ? RIG.turk.just : RIG.turk.soon); }
        if (G().step === 'tpour') q.want = 0;
      },
      lift(n, label) { const q = k(); q.lifts.push(n); pop(`${label} ${q.lifts.length}/3`, VW / 2, 62, ['#ff9c7a', '#fff1b0', '#ffe27a'][n], n === 2 ? 17 : 14); if (n === 2) { chime(2); navigator.vibrate?.(20); } else if (!n) hit('metal', 500, 0.1); q.wait = 0; },
      controls() {},
      update(dt) {
        const q = k(), s = G().step;
        if (s === 'tmix' && q.act) {
          const a = q.act, was = a.t; a.t += dt * (a.kind === 'water' ? 0.75 : 1.5); const px = X + MIX.x, pz = Z + MIX.z;
          if (a.kind !== 'water' && a.t > 0.45 && a.t < 0.8) { if (every('gr', 0.02)) drops.add(px + Math.random() * 6 - 3, 56, pz + Math.random() * 6 - 3, 0, 0, 0, a.kind === 'sugar' ? 0.7 : 0.9, a.kind === 'sugar' ? '#fff8ea' : '#4a2814', 20); if (every('gs', 0.03)) bean(0.1); }
          if (a.kind === 'water' && a.t > 0.3 && a.t < 0.9) q.water = clamp(q.water + dt * 1.3);
          if (was < 1 && a.t >= 1) { if (a.kind === 'water') { q.water = 1; q.act = null; const d = q.sugar - h.order().sugar; G().off = Math.sign(d); mark('sugar', d ? 0 : 2, RIG.turk.sugar[q.sugar]); go('sand'); q.depth = -0.6; } else { q[a.kind]++; q.act = null; if (a.kind === 'sugar') pop(RIG.turk.sugar[q.sugar], VW / 2, 62); } }
        }
        if (s === 'sand') {
          const t = q.held ? q.want : -0.6, was = q.depth; q.depth += (t - q.depth) * Math.min(1, dt * 9); q.dx += ((q.held ? q.wantX ?? 0 : q.dx * 0.9) - q.dx) * Math.min(1, dt * 10); if (was < 0 && q.depth >= 0) bean(0.35);
          if (q.depth > 0) { q.heat = clamp(q.heat + q.depth * dt * 0.6); q.rise += q.depth * dt * (0.22 + q.heat * 0.75); if (Math.random() < q.rise * dt * 26) bubble(260 + Math.random() * 500, 0.02 + q.rise * 0.03); } else { q.rise = Math.max(0, q.rise - dt * 1.5); q.heat = Math.max(0, q.heat - dt * 0.05); }
          if (every('tst', 0.28 - q.heat * 0.16) && q.heat > 0.15) steam(X + TRAY.x + q.dx, 62, Z + TRAY.z);
          if (q.rise >= 1) { q.held = false; h.release(); q.rise = 0.98; for (let i = 0; i < 18; i++) { const a = Math.random() * 6.28; drops.add(X + TRAY.x + q.dx + Math.cos(a) * 16, 56, Z + TRAY.z + Math.sin(a) * 16, Math.cos(a) * 22, 20, Math.sin(a) * 22, 1.3, '#8a5228', 18); } this.lift(0, RIG.turk.over); }
          if (q.lifts.length >= 3 && (q.wait += dt) > 0.6) { const n = q.lifts.reduce((a, b) => a + b, 0); mark('boil', n >= 5 ? 2 : n >= 3 ? 1 : 0, RIG.turk.rows.boil); q.want = 0; go('tpour'); }
        }
        if (s === 'tpour') {
          if (q.done) q.want = 0; q.tilt += (q.want - q.tilt) * Math.min(1, dt * (q.want < q.tilt ? 10 : 9)); q.flow = clamp((q.tilt - 0.72 - q.cup * 0.42) / 0.34);
          if (q.flow > 0.02) { q.cup += q.flow * dt * 0.42; q.froth = clamp(q.froth - Math.max(0, q.flow - 0.5) * dt * 1.9); q.wait = 0; if (every('tps', 0.15)) steam(X + CUP.x, 34, Z + CUP.z); } else q.wait += dt;
          const end = q.cup > 1.04 || (q.cup > 0.72 && !h.ptr() && q.wait > 0.35);
          if (end && !q.done) { q.done = true; q.wait = 0; const e = Math.abs(q.cup - 0.9), n = q.froth > 0.75 ? 2 : q.froth > 0.4 ? 1 : 0; mark('froth', Math.max(0, n - (e > 0.13 ? 1 : 0)), n === 2 ? RIG.turk.keep : RIG.turk.lost); } if (q.done && q.wait > 1) served();
        }
      },
      overlay() {
        const q = k(), s = G().step;
        if (s === 'tmix') { const l = (t, x, z, c) => { const p = at(x, 0, z); txt(t, p.x, p.y + 3, c, 11); }; l(RIG.turk.items[0], 100, 5, q.coffee ? '#8f7d62' : '#fff1b0'); l(RIG.turk.items[1] + (q.sugar ? ` ×${q.sugar}` : ''), 136, -29, '#fff1b0'); l(RIG.turk.items[2], 166, 2, q.coffee ? '#fff1b0' : '#8f7d62'); }
        if (s === 'sand') {
          const x = 168, y = 50, H = 110; g.fillStyle = '#1c0d07d9'; g.fillRect(x - 6, y - 18, 24, H + 24); g.fillStyle = '#5d4638'; g.fillRect(x, y, 12, H); g.fillStyle = '#f0c46a'; g.fillRect(x, y + H * 0.02, 12, H * (0.98 - GOLD)); g.fillStyle = '#d0603f'; g.fillRect(x, y - 2, 12, 4);
          g.fillStyle = '#a8713f'; g.fillRect(x + 3, y + H * (1 - q.rise), 6, H * q.rise); g.fillStyle = '#fff'; g.fillRect(x - 2, y + H * (1 - q.rise) - 1, 16, 2); txt(RIG.turk.foam, x + 6, y - 7, '#efe4c8', 9);
          for (let i = 0; i < 3; i++) txt(i < q.lifts.length ? ['△', '○', '◎'][q.lifts[i]] : '・', 20 + i * 15, 24, '#ffe27a', 13);
          if (q.held && q.rise >= GOLD) txt(RIG.turk.now, 96, 40, '#ffe27a', 15); else if (!q.held && q.lifts.length < 3) txt(RIG.turk.hold, 88, 206 + bob(), '#fff1b0', 12);
        }
        if (s === 'tpour') { bar(40, 212, 112, q.froth, q.froth > 0.75 ? '#e0b070' : '#d0603f'); txt(RIG.turk.left, 96, 206, '#efe4c8', 9); const p = at(CUP.x - 24, 26, CUP.z); if (!q.done) txt(`${Math.round(Math.min(1, q.cup / 0.9) * 100)}%`, Math.max(40, p.x - 4), p.y, q.cup > 0.78 && q.cup < 1.02 ? '#ffe27a' : '#efe4c8', 11, 'right'); if (!q.cup && !h.ptr()) txt(RIG.turk.tip, 96, 30 + bob(), '#fff1b0', 12); }
      },
      flow() { const q = k(), s = G().step; return s === 'tmix' ? { hot: q.act?.kind === 'water' && q.act.t > 0.3 && q.act.t < 0.9 ? 0.7 : 0, potFill: q.water } : s === 'sand' ? { boil: q.depth > 0 ? 0.15 + q.rise * 0.7 : q.rise * 0.3, sand: q.held ? 2 : 0 } : { cup: q.flow * 0.7, cupFill: 0.5 + q.cup * 0.5 }; },
      render(dt, t) {
        const q = k(), s = G().step, end = s === 'end', mixing = s === 'tmix'; tray.visible = tin.visible = sugar.visible = jug.visible = pot.visible = !end; spoon.visible = false;
        /* 小鍋。砂では左右に動かせ、なぞるほど深く埋まる */
        let x = MIX.x, y = 0.8, z = MIX.z; if (s === 'sand') { x = TRAY.x + q.dx; z = TRAY.z; y = 18 - q.depth * (q.depth > 0 ? 13 : 24); }
        const th = s === 'tpour' ? q.tilt : 0; if (s === 'tpour') { const c = Math.cos(th), n = Math.sin(th), m = THREE.MathUtils.smoothstep(th, 0, 0.5); x = mix(CUP.x + 50, CUP.x + 9 + 17 * c + 41 * n, m); y = mix(1, 44 + 17 * n - 41 * c, m); z = CUP.z; }
        if (s === 'sand' || s === 'tpour') pot.position.lerp(A.set(x, y, z), s === 'tpour' && th > 0.05 ? 1 : Math.min(1, dt * 14)); else pot.position.set(x, y, z); pot.rotation.z = th;
        ripples.forEach((r, i) => { r.position.x = q.dx * (0.7 - i * 0.2); r.visible = s !== 'tmix'; });
        /* 泡は熱で盛り上がり、上げるとしぼむ */
        foam.visible = !mixing && q.cup < 0.85; foam.position.y = 27 + q.rise * 11; const fr = clamp(0.92 + Math.max(0, q.rise - 0.5) * 0.5, 0, 1.18); foam.scale.set(fr, 0.16 + q.rise * 0.62 + Math.sin(t * 9) * 0.02 * q.rise, fr); foam.rotation.y = t * 0.15;
        inside.visible = mixing && (q.coffee > 0 || q.sugar > 0); inside.position.y = 9 + q.coffee * 3 + q.sugar * 2 + q.water * 15; inside.scale.setScalar(1); inside.material.color.set(q.water > 0.1 ? '#5a3018' : q.sugar && !q.coffee ? '#fff6e6' : '#5a3018');
        /* 匙と水差し */
        const a = q.act; jug.position.copy(JUG); jug.rotation.z = 0; let wet = false;
        if (a && a.kind !== 'water') { const src = SRC[a.kind].position, m = THREE.MathUtils.smoothstep(a.t, 0.1, 0.42), r = THREE.MathUtils.smoothstep(a.t, 0.42, 0.55); spoon.visible = a.t < 0.95; spoon.position.set(mix(src.x, MIX.x, m), 22 + Math.sin(m * 1.57) * 38, mix(src.z, MIX.z, m)); spoon.rotation.x = r * 1.7; load.visible = r < 0.6; load.material.color.set(a.kind === 'sugar' ? '#fffaf0' : '#4a2814'); }
        if (a?.kind === 'water') { const m = THREE.MathUtils.smoothstep(a.t, 0, 0.28) * (1 - THREE.MathUtils.smoothstep(a.t, 0.9, 1)); jug.position.lerp(A.set(MIX.x + 46, 44, MIX.z), m); jug.rotation.z = m * 1.05; wet = a.t > 0.3 && a.t < 0.9; }
        water.update(wet, A.set(MIX.x + 6, 54, MIX.z), B.set(MIX.x - 1, 14 + q.water * 12, MIX.z), 2, dt, t); water.u.col.value.set('#a9c4c8'); water.u.rimc.value.set('#f2fafa'); water.u.a.value = 0.4;
        /* 小さなカップ */
        cup.visible = s === 'tpour' || end; cup.position.set(end ? 0 : CUP.x, 0.8, end ? 0 : CUP.z); const f = Math.min(1, q.cup), cy = 6 + f * 20, r = mix(10, 14.3, f); drink.visible = f > 0.02; drink.position.y = cy; drink.scale.set(r, 1, r); froth.visible = f > 0.04; froth.position.y = cy + 0.5; froth.scale.set(r * 0.97, r * 0.97, 1); froth.material.opacity = 0.1 + q.froth * 0.9;
        const on = s === 'tpour' && q.flow > 0.02; pour.update(on, A.set(CUP.x + 8.5, 43, CUP.z), B.set(CUP.x + 3 - q.flow * 5, cy, CUP.z), 1 + q.flow * 1.6, dt, t); pour.u.col.value.set('#5a2f14'); pour.u.rimc.value.set('#b87c44'); pour.u.a.value = 0.95;
      },
      result() { const m = G().marks; return { total: score([m.sugar, m.sugar, m.boil, m.froth]), miss: !m.sugar ? (G().off > 0 ? 'sweet' : 'bitter') : !m.boil ? 'boil' : !m.froth ? 'froth' : null }; },
    };
  })();

  /* ───── レバー式アフォガート ───── */
  const lever = (() => {
    const gr = rig(), red = std(0x6b2f26, { roughness: 0.35 }), dark = std(0x2c2a2b, { metalness: 0.6, roughness: 0.4 }), TAMP = { x: 112, y: 17, z: 14 };
    const face = mesh(new THREE.CylinderGeometry(9, 9, 3, 32), white, 30, 100, 0); face.rotation.x = 1.5708; const bez = ring(9, 1.2, brass, 0); bez.position.set(30, 100, 2); bez.rotation.x = 0; const needle = group(box(1.2, 7, 0.8, dark, 0, 3, 0)); needle.position.set(30, 100, 2.6);
    const body = group(box(96, 7, 62, dark, 6, 3.5, -4), box(56, 1.6, 34, steel, 0, 7.6, 8), rod(25, 62, red, 30, 62, -26), dome(25, steel, 0.9), ring(25.4, 1.3, brass, 92), ring(25.4, 1.3, brass, 32), rod(5, 30, brass, 30, 20, -26), box(40, 15, 15, steel, 8, 84, -14), rod(13, 30, steel, 0, 86, -2), rod(15, 7, steel, 0, 71, -2), face, bez, needle); body.children[3].position.set(30, 93, -26); for (const i of [4, 5]) { body.children[i].position.x = 30; body.children[i].position.z = -26; }
    const arm = group(rod(2.2, 52, steel, 0, 26), rod(3.8, 20, wood, 0, 58), mesh(new THREE.SphereGeometry(4.2, 20, 14), wood, 0, 68)); arm.position.set(0, 100, 2); const pin = rod(4, 20, steel, 0, 100, 2); pin.rotation.z = 1.5708;
    const handle = mesh(new THREE.CylinderGeometry(3.6, 2.8, 32, 20), wood, 0, 0, 30); handle.rotation.x = 1.45; const mound = dome(11.6, std(0x4a2814, { roughness: 1 }), 0.6); mound.position.y = 2;
    const pf = group(lathe([[0, -4], [12, -4], [13.5, -2], [13.5, 4], [12, 4], [12, 0], [0, 0]], steel2), rod(3.4, 5, steel, 0, -6), handle, mound), stand = group(box(46, 5, 46, wood, 0, 2.5, 0), lathe([[10, 5], [13, 5], [12, 12], [10.6, 12]], steel2)); stand.position.set(TAMP.x, 0, TAMP.z);
    const tamper = group(rod(11.5, 4, steel, 0, 2), rod(2.4, 10, steel, 0, 8), lathe([[0, 12], [5, 13], [7.4, 20], [6.6, 28], [0, 31]], wood));
    const geo = new THREE.SphereGeometry(13, 48, 32), ice = mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), 0, 33, 0), col = new Float32Array(geo.attributes.position.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const C0 = new THREE.Color('#fbeecb'), C1 = new THREE.Color('#5a2a10'), C2 = new THREE.Color('#b07a48'), cc = new THREE.Color();
    const pool = rod(1, 0.6, coffee, 0, 26), coupe = group(lathe([[0, 0], [14, 0], [14.5, 1], [4, 3.5], [3, 11], [9, 15], [18, 22], [21, 34], [20.2, 34], [17, 23], [0, 16]], steel2), ice, pool);
    /* 淹れたコーヒーを受ける、小さなガラスの器 */
    const shot = group(lathe([[0, 1], [8, 1], [9, 2.5], [9.6, 20], [10.4, 21]], glassMat), rod(1, 1, coffee), tube([[9.6, 17, 0], [17, 17, 0], [17, 7, 0], [9.2, 5, 0]], 1.3, glassMat));
    gr.add(body, arm, pin, pf, stand, tamper, coupe, shot); const sh = [stream(gr), stream(gr)], pour = stream(gr), k = () => G().k;
    const CP = { x: -44, z: 30 }, GOLD = [0.6, 0.86], n = geo.attributes.position.count, acc = new Float32Array(n);
    const DOTS = Array.from({ length: 30 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 30) * 11.5; return { x: Math.cos(a) * r, z: Math.sin(a) * r }; });
    const say = RIG.lever;
    return {
      group: gr, first: 'tamp', rows: ['tamp', 'amt', 'cover'],
      init() { acc.fill(0); return { force: 0, held: false, pressed: false, turn: 0, pull: 0, want: 0, amt: 0, left: 1, dots: DOTS.map(() => 0), cover: 0, fx: null, fz: 0, wait: 0 }; },
      down() { k().held = true; },
      drag(p, ptr) {
        const q = k(), s = G().step; if (s === 'pull' && !q.done) q.want = clamp(0.35 + (p.y - ptr.y0) / 70);
        if (s === 'drizzle') { const w = pick(p.x, p.y, 42); let dx = w.x - X - CP.x, dz = w.z - Z - CP.z; const d = Math.hypot(dx, dz), m = 12.5; if (d > m) { dx *= m / d; dz *= m / d; } q.fx = dx; q.fz = dz; }
      },
      up() { const q = k(); q.held = false; q.want = 0; if (G().step === 'tamp' && q.force > 0.12 && !q.pressed) this.pressed(); },
      pressed() { const q = k(), f = q.force, ok = f >= GOLD[0] && f <= GOLD[1]; q.pressed = true; q.wait = 0; mark('tamp', ok ? 2 : Math.abs(f - 0.73) < 0.27 ? 1 : 0, ok ? say.rows.tamp : f < GOLD[0] ? say.soft : say.hard); hit('wood', 150, 0.14); },
      controls() {},
      update(dt) {
        const q = k(), s = G().step;
        if (s === 'tamp') { if (q.held && !q.pressed && G().time > 0.3) { q.force = Math.min(1, q.force + dt * 0.62); if (every('tm', 0.14)) bean(0.16); if (q.force >= 1) this.pressed(); } if (q.pressed && (q.wait += dt) > 0.9) { q.wait = 0; go('pull'); } }
        if (s === 'pull') {
          /* 持ち手はひとりでに機械へはまる */
          const was = q.turn; q.turn = Math.min(1, q.turn + dt * 1.8); if (was < 1 && q.turn >= 1) { hit('metal', 420, 0.12); hit('wood', 200, 0.08); }
          q.pull += ((q.turn < 1 ? 0 : q.want) - q.pull) * Math.min(1, dt * 9); q.f = q.pull > 0.15 && !q.done ? 0.3 + q.pull * 0.8 : 0;
          if (q.f) { q.amt = Math.min(1, q.amt + q.f * dt * 0.27); q.wait = 0; if (every('ls', 0.2)) steam(X, 40, Z); }
          else q.wait += dt;
          if (!q.done && (q.amt >= 1 || (q.amt > 0.08 && !h.ptr() && q.wait > 0.4))) { const a = h.third(Math.min(0.99, q.amt)), d = a - h.order().amt; q.done = true; q.want = 0; q.wait = 0; G().off = Math.sign(d); mark('amt', d ? 0 : 2, say.amt[a]); }
          if (q.done && q.wait > 0.9) { q.done = false; q.wait = 0; go('drizzle'); }
        }
        if (s === 'drizzle') {
          q.f = q.held && q.fx !== null && q.left > 0 && !q.done && G().time > 0.4 ? 1 : 0;
          if (q.f) {
            q.left = Math.max(0, q.left - dt * 0.27); const put = (x, z, v) => Math.min(1, v + dt * 5 * Math.exp(-((x - q.fx) ** 2 + (z - q.fz) ** 2) / 15));
            q.dots = q.dots.map((v, i) => put(DOTS[i].x, DOTS[i].z, v)); q.cover = q.dots.filter((v) => v > 0.45).length / DOTS.length; const p = geo.attributes.position; for (let i = 0; i < n; i++) acc[i] = put(p.getX(i), p.getZ(i), acc[i]); if (every('ls', 0.2)) steam(X + CP.x, 50, Z + CP.z);
          }
          if (!q.done && (q.left <= 0 || q.cover >= 1)) { q.done = true; q.wait = 0; mark('cover', q.cover >= 0.9 ? 2 : q.cover >= 0.65 ? 1 : 0, q.cover >= 0.9 ? say.all : say.miss); }
          if (q.done && (q.wait += dt) > 1.1) served();
        }
      },
      overlay() {
        const q = k(), s = G().step;
        if (s === 'tamp') { const x = 36, w = 120, y = 210; bar(x, y, w, q.force, '#d9a94e'); g.fillStyle = '#ffe27a'; for (const v of GOLD) g.fillRect(x + w * v - 1, y - 4, 2, 14); g.fillStyle = '#ffe27a44'; g.fillRect(x + w * GOLD[0], y, w * (GOLD[1] - GOLD[0]), 6); txt(say.force, 96, 203, '#efe4c8', 10); if (q.held && q.force >= GOLD[0] && q.force <= GOLD[1]) txt(say.now, 96, 40, '#ffe27a', 15); else if (!q.held && !q.pressed) { const p = at(TAMP.x, 22, TAMP.z); txt(say.powder, p.x + 52, p.y, '#fff1b0', 11); txt(say.press, 96, 34 + bob(), '#fff1b0', 13); } }
        if (s === 'pull' && q.turn >= 1) { const w = h.order().amt; dial(156, 42, q.amt, say.amt, w, say.amount); if (!q.done) { if (q.held && h.third(q.amt) === w && q.amt > 0.08) txt(say.now, 80, 40, '#ffe27a', 15); else if (!q.held && !q.amt) txt(say.pull, 78, 40 + bob(), '#fff1b0', 13); } }
        if (s === 'drizzle') { bar(36, 210, 120, q.left, '#9a5a30'); txt(`${say.cover} ${Math.round(q.cover * 100)}%`, 96, 203, '#efe4c8', 10); if (q.left === 1) txt(say.tip, 96, 30 + bob(), '#fff1b0', 13); }
      },
      flow() { const q = k(), s = G().step; return s === 'tamp' ? { press: q.held && !q.pressed ? 0.3 : 0 } : { cup: q.f ? 0.4 : 0, cupFill: 0.8, press: s === 'pull' && q.f ? 0.25 : 0 }; },
      render(dt, t) {
        const q = k(), s = G().step, end = s === 'end', tamping = s === 'tamp', dz = s === 'drizzle';
        for (const o of [body, arm, pin, pf]) o.visible = !end; stand.visible = tamper.visible = tamping; coupe.visible = !tamping; shot.visible = s === 'pull' || dz;
        if (tamping) { pf.position.set(TAMP.x, TAMP.y, TAMP.z); pf.rotation.y = 0.35; } else { pf.position.set(0, mix(56, 66, q.turn), -2); pf.rotation.y = mix(-0.6, 0.95, q.turn); }
        mound.scale.set(1, 0.95 - Math.min(0.85, q.force * 1.1), 1); mound.visible = s !== 'drizzle'; const top = q.pressed ? 1 + q.wait * 46 : q.held ? 7 - q.force * 6 : 20; tamper.position.lerp(A.set(TAMP.x + (q.pressed ? q.wait * 20 : 0), TAMP.y + 2.5 + top, TAMP.z), tamper.position.y ? Math.min(1, dt * 16) : 1);
        arm.rotation.x = 0.1 + q.pull * 1.15; needle.rotation.z = 1.9 - q.pull * 3;
        coupe.position.set(end ? 0 : CP.x, 0.8, end ? 0 : CP.z); const used = 1 - q.left, full = used * (0.35 + q.amt * 0.65);
        ice.scale.set(1, 1 - full * 0.16, 1); ice.position.y = 31 - full * 2;
        /* アイスの表面を、かかった所だけコーヒー色に染める。下ほど筋になって垂れる */
        if (q.f || q.left === 1) { const p = geo.attributes.position; for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), run = 0.5 + 0.5 * Math.sin(Math.atan2(z, x) * 9 + Math.sin(y * 0.4)), a = clamp((acc[i] * 1.1 - (1 - y / 13) * (0.1 + run * 0.8) - run * 0.08) * 3); cc.copy(C0).lerp(C2, Math.min(1, a * 2)).lerp(C1, Math.max(0, a * 1.5 - 0.6)); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; } geo.attributes.color.needsUpdate = true; }
        pool.visible = full > 0.03; pool.position.y = 19 + full * 11; const pr = 12 + full * 7.2; pool.scale.set(pr, 1, pr);
        /* 受けた器。かけるときは、指の少し右から傾ける */
        const fill = (dz ? q.left : 1) * q.amt, cy = 2.5 + fill * 15; shot.children[1].visible = fill > 0.02; shot.children[1].position.y = cy; shot.children[1].scale.set(8.4, 1, 8.4);
        if (dz) { const fx = q.fx ?? 14, fz = q.fx === null ? 0 : q.fz; shot.position.lerp(A.set(CP.x + fx + 27, q.f ? 64 : 58, CP.z + fz), Math.min(1, dt * 14)); shot.rotation.z += ((q.f ? 1.25 : 0.25) - shot.rotation.z) * Math.min(1, dt * 14); shot.rotation.y = 0; } else { shot.position.set(0, 8.6, -2); shot.rotation.z = 0; }
        sh.forEach((m, i) => { const x = i ? 2.2 : -2.2; m.update(s === 'pull' && !!q.f, A.set(x, 59, -2), B.set(x, 9 + cy, -2), 0.7 + q.pull * 0.9, dt, t); m.u.col.value.set('#4a210c'); m.u.rimc.value.set('#b87038'); m.u.a.value = 0.95; });
        const fx = q.fx ?? 0, fz = q.fz, iy = 0.8 + ice.position.y + 13 * ice.scale.y * Math.sqrt(Math.max(0, 1 - (fx * fx + fz * fz) / 169)); pour.update(dz && !!q.f && shot.rotation.z > 1, A.set(CP.x + fx + 7, 70, CP.z + fz), B.set(CP.x + fx, iy, CP.z + fz), 1.5, dt, t); pour.u.col.value.set('#4a210c'); pour.u.rimc.value.set('#b87038'); pour.u.a.value = 0.95;
        if (pour.landed && Math.random() < dt * 8) drops.add(X + CP.x + fx, iy + 1, Z + CP.z + fz, Math.random() * 30 - 15, 40, 20, 0.5, '#6a3212', 10);
      },
      result() { const m = G().marks; return { total: score([m.amt, m.amt, m.tamp, m.cover]), miss: !m.amt ? (G().off > 0 ? 'much' : 'less') : !m.cover ? 'cover' : !m.tamp ? 'tamp' : null }; },
    };
  })();
  Object.assign(rigs, { turk, lever }); return rigs;
}
