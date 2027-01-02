/* プレスを使わない2つの淹れ方。砂で沸かすトルココーヒーと、レバー式の機械で淹れるアフォガート。
   それぞれが、器具・指の動き・進行・目盛りをひとまとまりで持つ。座標はカップの位置が原点 */
import { kit } from './stage3d.js';
import { stream } from './liquid.js';
import { MUG, VIEWS, root, drops, rigs, pick, project } from './hand-scene.js';
import { RIG } from './menus.js';
const { THREE, std, steel, brass, mesh, group, lathe, ring, tex, glassMat } = kit;
const copper = std(0xb8683c, { metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide }), wood = std(0x4a2614, { roughness: 0.5 }), white = std(0xe9e1d0, { roughness: 0.4, side: THREE.DoubleSide }), blue = std(0x4a78a8), coffee = std(0x2c1208, { roughness: 0.15 }), steel2 = Object.assign(steel.clone(), { side: THREE.DoubleSide });
const rod = (r, h, m, x = 0, y = 0, z = 0) => mesh(new THREE.CylinderGeometry(r, r, h, 40), m, x, y, z), box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const tube = (pts, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 32, r, 10), m);
const dome = (r, m, k) => { const d = mesh(new THREE.SphereGeometry(r, 40, 16, 0, 6.2832, 0, 1.5708), m); d.scale.y = k; return d; };
const dots = (base, cols, n, size, S = 256) => tex(S, S, (g) => { g.fillStyle = base; g.fillRect(0, 0, S, S); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(Math.random() * S, Math.random() * S, Math.random() * size + 0.8, 0, 7); g.fill(); } });
const X = MUG.x, Z = MUG.z, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, A = new THREE.Vector3(), B = new THREE.Vector3();
const at = (x, y, z) => project(X + x, y, Z + z), view = (x, y, z, d, p) => [[X + x, y, Z + z], d, p];
Object.assign(VIEWS, { tmix: view(130, 22, 2, 430, 50), sand: view(40, 36, 2, 400, 42), tpour: view(-14, 32, 20, 300, 44), tamp: view(112, 26, 22, 290, 32), lock: view(4, 62, 6, 340, 24), pull: view(6, 70, 0, 410, 20) });
const rig = () => { const g = group(); g.position.set(X, 0, Z); g.visible = false; root.add(g); return g; };
/* 3段階の出来の平均 → 点 */
const score = (ms) => Math.round((ms.reduce((a, m) => a + [0.25, 0.68, 1][m], 0) / ms.length) * 100);

export function makeRigs(h) {
  const { pop, mark, go, hit, bubble, bean, steam, txt, dial, every, served, chime, g, VW } = h, G = () => h.G(), bar = (x, y, w, v, c) => { g.fillStyle = '#1c0d07d0'; g.fillRect(x - 2, y - 2, w + 4, 10); g.fillStyle = '#5d4638'; g.fillRect(x, y, w, 6); g.fillStyle = c; g.fillRect(x, y, w * clamp(v), 6); };
  const bob = () => Math.sin(h.T() * 5) * 2;

  /* ───── トルココーヒー ───── */
  const turk = (() => {
    const gr = rig(), sand = std(0xffffff, { roughness: 1, map: dots('#cfa468', ['#b98a4e', '#e2bd84'], 2600, 0.7) });
    const TRAY = { x: 40, z: -8 }, MIX = { x: 126, z: 34 }, CUP = { x: -30, z: 24 };
    const ripples = [25, 29, 33].map((r) => ring(r, 0.7, sand, 18.2)), tray = group(rod(44, 16, brass, 0, 9), ring(44, 1.8, brass, 17), rod(41.6, 1, sand, 0, 17.6), ...ripples); tray.position.set(TRAY.x, 0, TRAY.z);
    const foamMat = new THREE.MeshStandardMaterial({ roughness: 0.75, map: dots('#a8713f', ['#8a5228', '#c08a54', '#6f3d1a', '#b77d48'], 600, 4) });
    const foam = dome(13.2, foamMat, 0.5), inside = rod(13.6, 1, std(0x6a3b1c, { roughness: 1 })), pot = group(lathe([[0, 0], [20, 0], [23, 4], [22, 16], [14, 30], [13.5, 34], [17, 41], [16, 41], [12.8, 34], [13, 30], [21, 15], [21, 4], [0, 2]], copper), tube([[16, 35, 0], [34, 41, 2], [60, 52, 6]], 2.2, brass), foam, inside);
    const tin = group(rod(14, 22, std(0x6b2f26, { roughness: 0.4 }), 0, 11), ring(14, 0.9, brass, 22), dome(12.6, std(0x4a2814, { roughness: 1 }), 0.35)); tin.children[2].position.y = 21; tin.position.set(90, 0, -18);
    const sugar = group(lathe([[0, 1], [8, 1], [14, 8], [15, 18], [14, 18], [0, 4]], white), ring(14.6, 0.5, blue, 18), dome(13, std(0xfffaf0, { roughness: 1 }), 0.5)); sugar.children[2].position.y = 15; sugar.position.set(131, 0, -40);
    const jug = group(lathe([[0, 1], [12, 1], [14, 4], [13, 24], [10, 32], [12, 40]], glassMat), rod(12, 24, std(0xb9d3d6, { roughness: 0.1, transparent: true, opacity: 0.55 }), 0, 15), tube([[11, 34, 0], [22, 32, 0], [21, 14, 0], [13, 10, 0]], 1.5, glassMat)); const JUG = new THREE.Vector3(166, 0, -20);
    const spoon = group(mesh(new THREE.SphereGeometry(5, 24, 12, 0, 6.2832, 1.5708, 1.5708), steel2), tube([[4, 0, 0], [16, 4, 0], [34, 12, 0]], 1, steel)), load = dome(4.6, std(0xffffff, { roughness: 1 }), 0.7); spoon.add(load);
    const cup = group(lathe([[0, 1], [20, 1], [23, 3.4], [22, 4], [0, 2.6]], white), ring(22.6, 0.4, blue, 3.6), lathe([[0, 2.6], [9, 2.6], [13, 12], [15.6, 28], [14.6, 28], [12, 12], [0, 5]], white), ring(15.1, 0.5, blue, 28), tube([[-14.5, 23, 0], [-22, 24, 0], [-21, 14, 0], [-13, 12, 0]], 1.4, white));
    const drink = rod(1, 0.6, coffee), froth = mesh(new THREE.CircleGeometry(1, 40), Object.assign(foamMat.clone(), { transparent: true })); froth.rotation.x = -Math.PI / 2; cup.add(drink, froth);
    gr.add(tray, pot, tin, sugar, jug, spoon, cup); const water = stream(gr), pour = stream(gr);
    const GOLD = 0.72, SRC = { coffee: tin, sugar }, k = () => G().k;
    return {
      group: gr, first: 'tmix', rows: ['sugar', 'boil', 'froth'],
      init: () => ({ coffee: 0, sugar: 0, water: 0, act: null, heat: 0, rise: 0, lifts: [], depth: -0.6, dx: 0, held: false, tilt: 0, want: 0, cup: 0, froth: 1, flow: 0, wait: 0 }),
      down(p) {
        const s = G().step, q = k();
        if (s === 'tmix' && !q.act) {
          const d = (x, y, z) => { const o = at(x, y, z); return Math.hypot(o.x - p.x, o.y - p.y); }, c = [['coffee', d(90, 14, -18)], ['sugar', d(131, 12, -40)], ['water', d(166, 18, -20)]].sort((a, b) => a[1] - b[1])[0];
          if (c[1] > 34) return; if (c[0] === 'water' && !q.coffee) { pop(RIG.turk.first, VW / 2, 62, '#ff9c7a', 13); return; } if (c[0] === 'coffee' && q.coffee) return; if (c[0] === 'sugar' && q.sugar >= 2) { pop(RIG.turk.full, VW / 2, 62); return; }
          q.act = { kind: c[0], t: 0 }; hit(c[0] === 'water' ? 'glass' : 'metal', c[0] === 'water' ? 1900 : 2100, 0.05);
        }
        if (s === 'sand' && q.lifts.length < 3) { q.held = true; q.x0 = p.x - q.dx * 4; }
      },
      drag(p, ptr) { const q = k(); if (G().step === 'sand' && q.held) { q.want = clamp(0.4 + (p.y - ptr.y0) / 65, 0.15, 1); q.wantX = clamp((p.x - q.x0) / 4, -13, 13); } if (G().step === 'tpour' && !q.done) q.want = h.lean(p.y - ptr.y0); },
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
          if (q.depth > 0) { q.heat = clamp(q.heat + q.depth * dt * 0.34); q.rise += q.depth * dt * (0.1 + q.heat * 0.52); if (Math.random() < q.rise * dt * 26) bubble(260 + Math.random() * 500, 0.02 + q.rise * 0.03); } else { q.rise = Math.max(0, q.rise - dt * 0.9); q.heat = Math.max(0, q.heat - dt * 0.05); }
          if (every('tst', 0.28 - q.heat * 0.16) && q.heat > 0.15) steam(X + TRAY.x + q.dx, 62, Z + TRAY.z);
          if (q.rise >= 1) { q.held = false; h.release(); q.rise = 0.98; for (let i = 0; i < 18; i++) { const a = Math.random() * 6.28; drops.add(X + TRAY.x + q.dx + Math.cos(a) * 16, 56, Z + TRAY.z + Math.sin(a) * 16, Math.cos(a) * 22, 20, Math.sin(a) * 22, 1.3, '#8a5228', 18); } this.lift(0, RIG.turk.over); }
          if (q.lifts.length >= 3 && (q.wait += dt) > 0.9) { const n = q.lifts.reduce((a, b) => a + b, 0); mark('boil', n >= 5 ? 2 : n >= 3 ? 1 : 0, RIG.turk.rows.boil); q.want = 0; go('tpour'); }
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
        if (s === 'tmix') { const l = (t, x, z, c) => { const p = at(x, 0, z); txt(t, p.x, p.y + 3, c, 11); }; l(RIG.turk.items[0], 90, 2, q.coffee ? '#8f7d62' : '#fff1b0'); l(RIG.turk.items[1] + (q.sugar ? ` ×${q.sugar}` : ''), 131, -27, '#fff1b0'); l(RIG.turk.items[2], 166, 2, q.coffee ? '#fff1b0' : '#8f7d62'); }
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
    gr.add(body, arm, pin, pf, stand, tamper, coupe); const sh = [stream(gr), stream(gr)], k = () => G().k, N = 9, BX = (i) => (i - (N - 1) / 2) * 2.7;
    return {
      group: gr, first: 'tamp', rows: ['tamp', 'pull', 'cover', 'amt'],
      init: () => ({ force: 0, tilt: 0, err: 0, n: 0, dx: 0, held: false, turn: 0, pull: 0, want: 0, P: 0, amt: 0, good: 0, time: 0, x: 0, wantX: 0, cover: Array(N).fill(0), wait: 0 }),
      down(p) { const q = k(); q.held = true; q.x0 = p.x; q.base = G().step === 'lock' ? q.turn : q.wantX; },
      drag(p, ptr) { const q = k(), s = G().step; if (s === 'tamp') q.dx = (p.x - q.x0) / 42; if (s === 'lock') { const was = q.turn; q.turn = clamp(Math.max(q.turn, q.base + (p.x - q.x0) / 80)); if (Math.floor(was * 5) !== Math.floor(q.turn * 5)) hit('metal', 700 + q.turn * 300, 0.05); } if (s === 'pull' && !q.done) { q.want = clamp((p.y - ptr.y0) / 78); q.wantX = clamp(q.base + (p.x - q.x0) / 3.2, -13, 13); } },
      up() { const q = k(); q.held = false; q.want = 0; q.dx = 0; },
      controls(add) { const q = k(); if (G().step === 'pull' && q.btn && !q.done) add(RIG.lever.serve, () => this.close()); },
      close() { const q = k(); if (q.done) return; q.done = true; q.want = 0; q.wait = 0; const a = h.third(Math.min(0.99, q.amt)), c = q.cover.reduce((x, y) => x + y, 0) / N, r = q.good / Math.max(0.01, q.time), w = h.order().amt; G().off = Math.sign(a - w); G().marks.amt = a === w ? 2 : 0; G().marks.cover = c > 0.88 ? 2 : c > 0.6 ? 1 : 0; mark('pull', r > 0.6 ? 2 : r > 0.3 ? 1 : 0, RIG.lever.rows.pull); h.controls(); },
      update(dt) {
        const q = k(), s = G().step;
        if (s === 'tamp') {
          const t = G().time; if (q.held && q.force < 1) { q.tilt = 0.55 * Math.sin(t * 1.5) + 0.4 * Math.sin(t * 2.5 + 1) + q.dx; q.force = Math.min(1, q.force + dt * 0.42); q.err += Math.abs(q.tilt) * dt; q.n += dt; if (every('tm', 0.16)) bean(0.16); if (q.force >= 1) { const e = q.err / q.n; mark('tamp', e < 0.3 ? 2 : e < 0.55 ? 1 : 0, RIG.lever.rows.tamp); hit('wood', 150, 0.14); q.wait = 0; } } else if (q.force < 1) q.tilt *= 0.9;
          if (q.force >= 1 && (q.wait += dt) > 0.9) go('lock');
        }
        if (s === 'lock' && q.turn >= 1) { if (!q.wait2) { hit('metal', 420, 0.14); hit('wood', 200, 0.1); pop(RIG.lever.locked, VW / 2, 62, '#ffe27a', 15); } if ((q.wait2 = (q.wait2 || 0) + dt) > 0.6) { q.wantX = 0; go('pull'); } }
        if (s === 'pull') {
          /* 湯が通るほど粉の抵抗が減り、同じ力では圧が落ちていく */
          q.pull += (q.want - q.pull) * Math.min(1, dt * 8); q.P = clamp(q.pull * (1.2 - q.amt * 0.5) + (q.pull > 0.1 ? Math.sin(h.T() * 2.3) * 0.03 : 0)); q.x += (q.wantX - q.x) * Math.min(1, dt * 10);
          const f = q.P > 0.14 && !q.done ? 0.5 + q.P : 0; q.f = f;
          if (f) { q.amt = Math.min(1, q.amt + f * dt * 0.115); q.time += dt; if (h.third(q.P) === 1) q.good += dt; for (let i = 0; i < N; i++) q.cover[i] = Math.min(1, q.cover[i] + dt * f * 2.6 * Math.exp(-((BX(i) + q.x) ** 2) / 11)); if (every('ls', 0.2)) steam(X + q.x, 58, Z); if (!q.btn && q.amt > 0.1) { q.btn = true; h.controls(); } if (q.amt >= 1) this.close(); }
          if (q.done && (q.wait += dt) > 1.1) served();
        }
      },
      overlay() {
        const q = k(), s = G().step;
        if (s === 'tamp') { const ok = Math.abs(q.tilt) < 0.3; bar(40, 212, 112, q.force, '#d9a94e'); txt(RIG.lever.force, 96, 206, '#efe4c8', 9); g.fillStyle = '#1c0d07d9'; g.fillRect(44, 26, 104, 18); g.fillStyle = '#7f9a5c'; g.fillRect(48, 30, 96, 10); g.fillStyle = '#f0c46a'; g.fillRect(83, 30, 2, 10); g.fillRect(107, 30, 2, 10); g.fillStyle = ok ? '#f6ffd8' : '#ffb59a'; g.beginPath(); g.ellipse(96 + clamp(q.tilt, -1, 1) * 40, 35, 8, 4, 0, 0, 7); g.fill(); txt(RIG.lever.level, 96, 21, '#efe4c8', 9); if (!q.held && q.force < 1) txt(RIG.lever.press, 96, 62 + bob(), '#fff1b0', 12); }
        if (s === 'lock' && q.turn < 1) txt(RIG.lever.turn, 96, 200 + bob(), '#fff1b0', 13);
        if (s === 'pull') { dial(36, 42, q.P, RIG.lever.P, 1, RIG.lever.pressure); dial(156, 42, q.amt, RIG.lever.amt, h.order().amt, RIG.lever.amount); const y = 205, n = q.cover.length; for (let i = 0; i < n; i++) { g.fillStyle = q.cover[i] > 0.88 ? '#8a4a20' : q.cover[i] > 0.4 ? '#c99a66' : '#fbeecb'; g.fillRect(60 + i * 8, y, 7, 7); } txt(RIG.lever.cover, 96, y - 4, '#efe4c8', 9); if (!q.held && !q.btn) txt(RIG.lever.pull, 96, 92 + bob(), '#fff1b0', 12); }
      },
      flow() { const q = k(), s = G().step; return s === 'pull' ? { cup: q.f ? 0.35 : 0, cupFill: 0.8, press: q.f ? q.P * 0.5 : 0, boil: 0.05 } : { press: s === 'tamp' && q.held && q.force < 1 ? 0.3 : 0 }; },
      render(dt, t) {
        const q = k(), s = G().step, end = s === 'end'; body.visible = arm.visible = pin.visible = pf.visible = !end; stand.visible = tamper.visible = s === 'tamp';
        if (s === 'tamp') { pf.position.set(TAMP.x, TAMP.y, TAMP.z); pf.rotation.y = 0.35; } else { pf.position.set(0, 66, -2); pf.rotation.y = mix(-0.6, 0.95, q.turn); pf.position.y = 62 + q.turn * 4; }
        mound.scale.set(1, 0.6 - q.force * 0.45, 1); mound.visible = s === 'tamp' || s === 'lock'; const up = q.held || q.force > 0 ? 0 : 18; tamper.position.set(TAMP.x, TAMP.y + 8.6 - q.force * 5 + up + (q.force >= 1 ? q.wait * 50 : 0), TAMP.z); tamper.rotation.z = -clamp(q.tilt, -1.2, 1.2) * 0.3;
        arm.rotation.x = 0.15 + q.pull * 0.85 + q.amt * 0.35; needle.rotation.z = 1.9 - q.P * 3.8;
        coupe.visible = s === 'lock' || s === 'pull' || end; coupe.position.set(end ? 0 : q.x, end ? 0.8 : 8.6, end ? 0 : -2); const cv = q.cover.reduce((a, b) => a + b, 0) / N;
        ice.scale.set(1 + cv * 0.03, 1 - q.amt * 0.2, 1); ice.position.y = 31 - q.amt * 2;
        /* アイスの表面を、かかった所だけコーヒー色に染める。下ほど筋になって垂れる */
        const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = clamp(x / 2.7 + (N - 1) / 2, 0, N - 1.001), j = Math.floor(f), c = mix(q.cover[j], q.cover[j + 1] ?? 0, f - j), run = 0.5 + 0.5 * Math.sin(x * 1.7 + z * 1.1 + Math.sin(z * 0.9) * 1.3), a = clamp((c * (0.75 + q.amt * 0.7) - (1 - y / 13) * (0.1 + run * 0.95) - run * 0.12) * 3); cc.copy(C0).lerp(C2, Math.min(1, a * 2)).lerp(C1, Math.max(0, a * 1.5 - 0.6)); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; } geo.attributes.color.needsUpdate = true;
        pool.visible = q.amt > 0.03; pool.position.y = 19 + q.amt * 11; const pr = 12 + q.amt * 7.2; pool.scale.set(pr, 1, pr);
        sh.forEach((m, i) => { const x = i ? 2.2 : -2.2, rx = x - q.x, top = 8.6 + ice.position.y + 13 * ice.scale.y * Math.sqrt(Math.max(0, 1 - Math.min(1, (rx / 13) ** 2))); m.update(s === 'pull' && !!q.f, A.set(x, 59, -2), B.set(x, top, 1), 0.9 + q.P * 0.8, dt, t); m.u.col.value.set('#4a210c'); m.u.rimc.value.set('#b87038'); m.u.a.value = 0.95; if (m.landed && Math.random() < dt * 6) drops.add(X + x, top + 1, Z + 1, Math.random() * 30 - 15, 40, 20, 0.5, '#6a3212', 10); });
      },
      result() { const m = G().marks; return { total: score([m.amt, m.amt, m.tamp, m.pull, m.cover]), miss: !m.amt ? (G().off > 0 ? 'much' : 'less') : !m.pull ? 'pull' : !m.cover ? 'cover' : null }; },
    };
  })();
  Object.assign(rigs, { turk, lever }); return rigs;
}
