import { VW, VH, MILL, PRESS, MUG, CLUMPS, JARS, project, pick, moveCamera, render, tiltPose, setGuest, events, extras, setMug, rigs, AFTER, CREAM } from './hand-scene.js';
import { wake, hit, bubble, crack, bean, flow, sndState } from './sound.js';
import { drawGuest } from './guests.js';
import { MENUS, ORDERS, WHO, FIN_SAY, HINT_FIN, RIG } from './menus.js';
import { makeRigs } from './rigs.js';
import { MUGS } from './mugs.js';

/* ── 共通の文章 ── */
const NAMES = { bean: ['浅煎り', '中煎り', '深煎り'], grind: ['粗め', '中くらい', '細かめ'], temp: ['熱め', 'ふつう', 'ぬるめ'], time: ['短め', 'ふつう', '長め'] };
const LABEL = { bean: '豆', grind: '挽き目', temp: '湯の熱さ', time: '時間' };
const HINT = {
  bean: '客の好みに合う豆の瓶をタッチ',
  mill: '調節ねじで粗さを決めて、ハンドルをぐるぐる回す。一定の調子で回すと香りが立つ',
  pour: '湯は少しずつ冷めていく。金色の所で、挽いた粉を指で押さえて湯をかける。粉がふくらんで浮いてくる。全体をぬらして、真鍮の輪まで',
  press: '砂時計が金色の頃合いになったら、ボタンを押す',
  serve: '画面を下へなぞるとプレスが傾く。マグの青い線まで注いで、指をはなす',
  end: '',
};
const SAY = {
  good: { bald: '……うむ。この一瞬は、残しておきたい。', yuno: 'これよ。黙って飲ませて。', theo: 'うわ、おいしい。種の人も本望ですよ。' },
  ok: { bald: '悪くない。次の瞬間の私もそう言うだろう。', yuno: 'いただけるわ。', theo: 'いいですね。ほっとします。' },
  fill: { bald: '味はいい。だが、量が半端だな。', yuno: '味はいいのに。注ぎ方が惜しいわ。', theo: 'おいしいです。量はちょっと変ですけど。' },
  bean: { bald: '頼んだ豆と違うようだな。', yuno: '豆が違うわ。畏れ多いことに。', theo: 'この豆じゃない気がします。' },
  strong: { bald: '重いな。引き止めすぎだ。', yuno: '濃いわ。引き際というものがあるの。', theo: 'ちょっと濃いです。' },
  weak: { bald: '薄い。急ぎすぎたな。', yuno: '薄いわ。急いだのね。', theo: 'もう少し濃くてもよかったです。' },
  hot: { bald: '苦みが立ちすぎだ。', yuno: '苦いわ。お湯が熱かったのね。', theo: 'にがっ。お湯、熱かったですか。' },
  cold: { bald: '苦みが足りん。湯が冷めていたな。', yuno: 'ぼんやりした味。お湯が冷めていたのね。', theo: 'お湯、冷めちゃってましたか。' },
};

/* ── 音 ── */
let T = 0;
const strike = hit; // 下の選択処理では hit を番号に使うため
const chime = (n = 3) => [1175, 1480, 1760, 2349].slice(0, n).forEach((f, i) => hit('bell', f, 0.03, i * 0.09));
const gate = {}; const every = (k, s) => (T - (gate[k] ?? -9) > s ? ((gate[k] = T), true) : false);
const buzz = (n) => navigator.vibrate?.(n);

/* ── 状態 ── */
const $ = (id) => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const third = (v) => (v < 0.34 ? 0 : v < 0.67 ? 1 : 2);
let oi = 0, G, pops = [], puffs = [], shake = 0, stop = 0, best = {}, faceTimer = 0, ptr = null;
try { best = JSON.parse(localStorage.getItem('hand-2') || '{}'); } catch { /* 記録なしで続ける */ }
const order = () => ORDERS[oi], menu = () => MENUS[order().menu], rig = () => rigs[order().menu];
/* クリームで覆えたかを見る点 */
const DOTS = Array.from({ length: 48 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 48) * 18; return [Math.cos(a) * r, Math.sin(a) * r]; });

function face(expr, hold = 0) { const f = $('face').getContext('2d'); f.clearRect(0, 0, 48, 48); f.drawImage(drawGuest(order().id, expr), 24, 8, 48, 48, 0, 0, 48, 48); faceTimer = hold; }
function start() {
  G = { step: 'bean', time: 0, hover: -1, bean: null, beanT: 0, grind: 1, angle: 0.6, aim: 0.6, crank: 0, ground: 0, rot: 0, rotT: 0, turns: 0, nice: 0, hotTurns: 0, temp: 1, tempAt: null, pouring: false, px: null, pz: 0, water: 0, idle: 0, steep: 0, timeAt: null, lid: 0, plunge: 0, v: 0, pot: null, tilt: 0, tiltT: 0, flow: 0, mug: 0, marks: {}, menu: order().menu, line: menu().line, milk: 0, mTilt: 0, mTiltT: 0, hands: {}, mFlow: 0, fx: null, fz: 0, squeeze: false, piped: 0, cover: 0, soak: 0, drip: false, burn: 0, sink: 0, off: 0 };
  if (rig()) { G.step = rig().first; G.k = rig().init(); }
  extras.reset(); tabs();
  for (const c of CLUMPS) c.wet = 0;
  $('card').hidden = true; pops = []; puffs = [];
  $('words').innerHTML = `<small>${WHO[order().id]}・${menu().name} ${'★'.repeat(best[oi] || 0)}</small><br>「${order().o}」`;
  face('normal'); moveCamera(G.step, 0, true); controls();
}
function tabs() {
  const box = $('menus'); box.innerHTML = '';
  for (const [k, m] of Object.entries(MENUS)) { const b = document.createElement('button'); b.textContent = m.name; b.setAttribute('aria-pressed', k === order().menu); b.onclick = () => { wake(); oi = ORDERS.findIndex((o) => o.menu === k); start(); }; box.append(b); }
  $('extra').textContent = menu().memo; $('extra').hidden = !menu().memo; $('base').hidden = !!rig();
}
function controls() {
  $('hint').textContent = HINT_FIN[G.step] ?? (G.step === 'serve' && menu().serve ? menu().serve : HINT[G.step]); const box = $('controls'); box.innerHTML = '';
  const add = (label, fn, on) => { const b = document.createElement('button'); b.textContent = label; if (on !== undefined) b.setAttribute('aria-pressed', on); b.onclick = () => { wake(); fn(); }; box.append(b); };
  if (G.step === 'mill' && G.turns < 0.05) NAMES.grind.forEach((n, i) => add(n, () => { G.grind = i; hit('metal', 2300 + i * 260, 0.05); controls(); }, G.grind === i));
  if (G.step === 'press' && G.lid >= 1 && G.timeAt === null) add('押して抽出する', () => { if (G.timeAt !== null) return; G.timeAt = third(G.steep); const ok = G.timeAt === order().time; pop(ok ? 'ちょうどいい' : NAMES.time[G.timeAt], VW / 2, 62, ok ? '#ffe27a' : '#fff1b0', 15); if (ok) { chime(2); buzz(20); } $('controls').innerHTML = ''; });
  if (both() && G.okBtn && !G.done) add('これで出す', () => { G.done = true; G.hands = {}; G.tiltT = G.mTiltT = 0; G.idle = 0; const e = Math.abs(G.mug - G.milk - (1 - order().milk) * G.line); mark('serve', e < 0.04 ? 2 : e < 0.1 ? 1 : 0, e < 0.04 ? 'コーヒーぴたり' : G.mug - G.milk > (1 - order().milk) * G.line ? 'コーヒー多め' : 'コーヒー少なめ'); $('controls').innerHTML = ''; });
  if (G.step === 'flame' && !G.sink) add('沈める', () => { if (G.sink) return; G.sink = 0.01; const k = third(G.burn); G.off = k - 1; G.burnMark = k === 1 ? 2 : 0; hit('metal', 900, 0.05); $('controls').innerHTML = ''; });
  if (G.step !== 'end') rig()?.controls(add);
  if (G.step === 'end') { add('もう一度', start); add('次の客', () => { oi = (oi + 1) % ORDERS.length; start(); }); }
}
function go(step) { G.step = step; G.time = 0; ptr = null; G.pouring = false; controls(); }
function pop(text, x, y, color = '#fff1b0', size = 11) { pops.push({ text, x, y, color, size, l: 1 }); }
/* 一工程の出来。2=◎ 1=○ 0=△ */
function mark(key, n, label) {
  G.marks[key] = n; pop(`${label} ${['△', '○', '◎'][n]}`, VW / 2, 62, ['#ff9c7a', '#fff1b0', '#ffe27a'][n], n === 2 ? 17 : 14);
  if (n === 2) { chime(3); stop = 0.1; buzz(20); face('smile', 1.4); for (let i = 0; i < 16; i++) puffs.push({ x: VW / 2, y: 58, vx: Math.cos(i * 0.4) * 55, vy: Math.sin(i * 0.4) * 55, l: 0.5, c: 'spark' }); } else if (n === 1) hit('bell', 1175, 0.03); else { hit('wood', 170, 0.16); face('surprise', 1.2); }
}

/* ── 指 ── */
const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * VW, y: ((e.clientY - r.top) / r.height) * VH }; };
const millAngle = (p) => { const w = pick(p.x, p.y, MILL.h); return Math.atan2(w.z - MILL.z, w.x - MILL.x); };
const potPoint = (p) => { const w = pick(p.x, p.y, 10 + G.water * 56); let dx = w.x - PRESS.x, dz = w.z - PRESS.z; const d = Math.hypot(dx, dz), m = 23; if (d > m) { dx *= m / d; dz *= m / d; } return [dx, dz, d]; };
/* なぞった長さ → 傾き */
const lean = (dy) => { const d = Math.max(0, dy); return d < 14 ? (d / 14) * 0.62 : Math.min(1.45, 0.62 + ((d - 14) / 90) * 0.83); };
/* カフェオレは両手。左半分が牛乳、右半分がコーヒーで、2本の指を同時に使ってもよい */
const both = () => G.step === 'serve' && G.menu === 'aulait';
cv.addEventListener('pointerdown', (e) => {
  wake(); cv.setPointerCapture(e.pointerId); const p = pos(e); if (both()) { if (!G.done) G.hands[p.x < VW / 2 ? 'milk' : 'coffee'] ??= { id: e.pointerId, y0: p.y }; return; } ptr = { ...p, last: null, y0: p.y };
  if (G.step === 'bean' && G.bean === null) {
    let hit = -1, bd = 34; JARS.forEach((j, i) => { const q = project(j.position.x, 32, j.position.z), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; hit = i; } });
    if (hit >= 0) { G.bean = hit; strike('wood', 260, 0.08); controls(); }
  }
  if (G.step === 'mill') { G.aim = millAngle(p); ptr.last = G.aim; if (G.rot === 0) G.rotT = T; }
  if (G.step !== 'end') rig()?.down(p);
  drag(p);
});
cv.addEventListener('pointermove', (e) => { if (both()) { for (const [k, h] of Object.entries(G.hands)) if (h.id === e.pointerId && !G.done) G[k === 'milk' ? 'mTiltT' : 'tiltT'] = lean(pos(e).y - h.y0); return; } if (ptr) drag(pos(e)); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, (e) => { if (both()) { for (const [k, h] of Object.entries(G.hands)) if (h.id === e.pointerId) { delete G.hands[k]; G[k === 'milk' ? 'mTiltT' : 'tiltT'] = 0; } return; } const on = ptr; ptr = null; G.pouring = false; if (on && rig() && G.step !== 'end') rig().up(); if (G.step === 'serve') G.tiltT = 0; lift(); });
function drag(p) {
  ptr.x = p.x; ptr.y = p.y; if (rig() && G.step !== 'end') { rig().drag(p, ptr); return; }
  if (G.step === 'mill' && ptr.last !== null && G.ground < 1) {
    const a = millAngle(p); let d = a - ptr.last; d = Math.atan2(Math.sin(d), Math.cos(d)); ptr.last = a; G.aim = a;
    const t = Math.abs(d) / 6.283; if (G.turns < 0.05 && G.turns + t >= 0.05) { G.turns += t; controls(); } else G.turns += t;
    G.rot += t; G.crank += t; G.ground = clamp(G.turns / 3);
    G.crunch = (G.crunch || 0) + t * (34 + G.grind * 12) * (1 - G.ground * 0.6); while (G.crunch > 1) { G.crunch -= 0.5 + Math.random(); crack(G.grind); }
    if (G.rot >= 1) { const dt = T - G.rotT; G.rot -= 1; G.rotT = T; const q = project(MILL.x, 100, MILL.z);
      if (dt < 0.33) { G.hotTurns++; pop('速すぎ! 豆が焼ける', q.x, q.y - 26, '#ff9c7a', 11); face('surprise', 0.8); } else if (dt < 1.05) { G.nice++; hit('bell', 880 * 2 ** (G.nice / 6), 0.022); pop(G.nice > 1 ? `いい調子 ×${G.nice}` : 'いい調子', q.x, q.y - 26); for (let i = 0; i < 3; i++) puffs.push({ x: q.x + Math.random() * 40 - 20, y: q.y, vx: 0, vy: -24, l: 1, c: 'aroma' }); } else pop('ゆっくり', q.x, q.y - 26, '#d9c9a4', 9); }
    if (G.ground >= 1) { mark('mill', G.nice >= 2 && !G.hotTurns ? 2 : G.nice >= 1 ? 1 : 0, '挽き'); G.time = 0; }
  }
  if (G.step === 'pour') { const [dx, dz, d] = potPoint(p); G.px = PRESS.x + dx; G.pz = PRESS.z + dz; if (!G.pouring && d < 46 && G.time > 0.5 && !G.done) { G.pouring = true; if (G.tempAt === null) { G.tempAt = 2 - third(G.temp); } } }
  if (G.step === 'serve' && !G.done) { G.tiltT = lean(p.y - ptr.y0); }
  if (G.step === 'cream' && !G.done) { const w = pick(p.x, p.y, 4 + G.mug * MUG.h + 4); let dx = w.x - MUG.x, dz = w.z - MUG.z; const d = Math.hypot(dx, dz), m = 17.5; if (d > m) { dx *= m / d; dz *= m / d; } G.fx = dx; G.fz = dz; G.squeeze = d < 40; }
  if (G.step === 'brandy' && !G.done && G.time > 0.4) G.drip = true;
}
/* 指をはなしたときに、仕上げの出来を決める */
function lift() {
  G.squeeze = false; G.drip = false; if (G.done) return;
  const seal = (n, off, label) => { G.off = off; G.done = true; G.idle = 0; mark('fin', n, label); };
  if (G.step === 'cream') { if (G.cover < 0.8 && G.piped < 150) return; if (G.cover < 0.8) { seal(0, -1, 'すき間あり'); return; } seal(G.cover >= 0.95 && G.piped <= 110 ? 2 : G.piped < 140 ? 1 : 0, G.piped > 110 ? 1 : -1, G.piped > 110 ? '盛りすぎ' : 'クリーム'); }
  if (G.step === 'brandy') { if (G.soak < 0.2) return; const k = third(G.soak); G.soakMark = k === 1 ? 2 : 1; pop(['少なめ', 'しみた', 'あふれた'][k], VW / 2, 62, k === 1 ? '#ffe27a' : '#fff1b0', 15); if (k === 1) chime(2); G.done = true; G.idle = 0; }
}

/* ── 進行 ── */
function update(dt) {
  G.time += dt; if (faceTimer > 0 && (faceTimer -= dt) <= 0) face('normal');
  if (G.step === 'bean' && G.bean !== null) { const was = G.beanT; G.beanT += dt * 0.46; const at = (k) => was < k && G.beanT >= k; if (at(0.15)) hit('wood', 300, 0.09); if (at(0.89)) { hit('wood', 210, 0.12); } if (at(0.98)) { hit('wood', 300, 0.1); } if (G.beanT > 0.44 && G.beanT < 0.84) { G.rattle = (G.rattle || 0) + dt * 75; while (G.rattle > 1) { G.rattle -= 0.4 + Math.random() * 1.2; bean(0.3 + Math.random() * 0.3); } } if (G.beanT >= 1) { G.beanT = 1; go('mill'); } }
  if (G.step === 'mill') { let d = G.aim - G.angle; d = Math.atan2(Math.sin(d), Math.cos(d)); G.angle += d * 0.6; if (G.ground >= 1 && G.time > 0.8) go('pour'); }
  if (G.step === 'pour') {
    if (G.time > 0.5 && G.tempAt === null) G.temp = Math.max(0, G.temp - dt * 0.26);
    if (G.pouring) { G.idle = 0; G.water += dt * 0.3; for (const c of CLUMPS) { const q = Math.hypot(PRESS.x + c.x - G.px, PRESS.z + c.z - G.pz); if (q < 14) c.wet = Math.min(1, c.wet + dt * 3.2); } if (every('pst', 0.12)) steam(PRESS.x, 80, PRESS.z); if (G.water > 1.25) G.pouring = false; }
    else if (G.water > 0) { G.idle += dt; if (!G.done && G.water >= 0.8 && G.idle > 0.6) { G.done = true; const wet = CLUMPS.filter((c) => c.wet > 0.5).length / CLUMPS.length, e = Math.abs(G.water - 1); G.wet = wet; mark('pour', e < 0.07 && wet > 0.85 ? 2 : e < 0.16 && wet > 0.6 ? 1 : 0, wet < 0.6 ? 'ぬれ残り' : G.water > 1.16 ? '入れすぎ' : '注ぎ'); G.idle = 0; } if (G.done && G.idle > 0.6) { G.done = false; for (const c of CLUMPS) c.wet = Math.max(c.wet, 0.7); hit('metal', 620, 0.06); hit('wood', 190, 0.12); go('press'); } }
    else if (every('kst', 0.1 + (1 - G.temp) * 0.3)) steam(2, 50, -62);
  }
  if (G.step === 'press') {
    if (G.lid < 1) { G.lid = Math.min(1, G.lid + dt * 2.2); if (G.lid >= 1) { G.steep = 0; controls(); hit('metal', 1250, 0.07); hit('glass', 2450, 0.04, 0.015); } }
    if (G.lid >= 1 && G.timeAt === null) { G.steep = Math.min(1, G.steep + dt * 0.22); if (every('sst', 0.3)) steam(PRESS.x, 100, PRESS.z); }
    /* 重みをかけて、ゆっくり沈む。底に近いほど鈍る */
    G.v = G.timeAt !== null && G.plunge < 1 ? 0.72 - G.plunge * 0.28 : 0; G.plunge = Math.min(1, G.plunge + G.v * dt);
    if (G.plunge >= 1 && !G.done) { G.done = true; G.time = 0; hit('wood', 130, 0.2); hit('glass', 1900, 0.02, 0.01); } if (G.done && G.time > 0.5) { G.done = false; G.pot = 6 + G.water * (PRESS.line - 6); go('serve'); }
  }
  /* 傾きは指のまま。口を越えた分だけ流れ、指をはなすと起きて止まる */
  if (G.step === 'serve') {
    if (G.done || G.mug > 1.02) G.tiltT = 0;
    const two = G.menu === 'aulait', want = G.tiltT;
    if (two) {
      if (G.done || G.mug > 1.02) G.mTiltT = 0;
      G.mTilt += (G.mTiltT - G.mTilt) * Math.min(1, dt * (G.mTiltT < G.mTilt ? 10 : 12)); G.mFlow = clamp((G.mTilt - 0.85 - G.milk * 0.2) / 0.155);
      if (G.mFlow > 0.02) { const a = G.mFlow * dt * 0.24; G.milk += a; G.mug += a; G.idle = 0; }
      if (G.mug > 0.25 && !G.okBtn) { G.okBtn = true; controls(); }
    }
    G.tilt += (want - G.tilt) * Math.min(1, dt * (want < G.tilt ? 10 : 12)); G.flow = G.tilt > 0.5 ? clamp(tiltPose(G.tilt, G.pot).over / 7) : 0;
    if (G.flow > 0.02) { G.idle = 0; const a = G.flow * dt * (two ? 0.24 : 0.42); G.mug += a; G.pot -= a * 29; if (every('svs', 0.15)) steam(MUG.x, 56, MUG.z); }
    else if (G.mug > 0 && G.mFlow <= 0.02) {
      G.idle += dt; if (G.mug < G.line - 0.25 && !two && !ptr && every('more', 2)) pop('もう少し', VW / 2, 60);
      if (!G.done && !two && G.mug >= G.line - 0.25 && !ptr && G.idle > 0.35) { G.done = true; G.idle = 0; const e = Math.abs(G.mug - G.line); mark('serve', e < 0.045 ? 2 : e < 0.11 ? 1 : 0, e < 0.045 ? 'ぴたり' : G.mug > G.line ? '多め' : '少なめ'); }
      if (G.done && two && G.idle > 0.8 && G.marks.fin === undefined) { const d = G.milk - order().milk * G.line, e = Math.abs(d); G.off = Math.sign(d); mark('fin', e < 0.04 ? 2 : e < 0.1 ? 1 : 0, e < 0.04 ? '牛乳ぴたり' : d > 0 ? '牛乳多め' : '牛乳少なめ'); G.idle = 0.4; }
      else if (G.done && G.idle > (G.menu === 'plain' || two ? 1 : 0.7)) { G.done = false; G.idle = 0; G.tilt = G.mTilt = 0; const next = { wiener: 'cream', royal: 'brandy' }[G.menu]; if (next) go(next); else served(); }
    }
  }
  if (G.step === 'cream') {
    if (G.squeeze && !G.done) { G.gush = (G.gush || 0) + dt * 30; while (G.gush > 1) { G.gush--; G.piped++; extras.pipe(G.fx, G.fz); } G.cover = DOTS.filter(([x, z]) => extras.creamAt(x, z) > 0.8).length / DOTS.length; if (G.cover >= 0.95 && !G.told) { G.told = true; chime(2); pop('覆えた!', VW / 2, 60, '#ffe27a', 14); } if (G.piped >= 150) lift(); }
    if (G.done && (G.idle += dt) > 1) served();
  }
  if (G.step === 'brandy') { if (G.drip) { G.soak = Math.min(1, G.soak + dt * 0.4); if (every('dr', 0.16)) bubble(1300 + Math.random() * 900, 0.02); if (G.soak >= 1) lift(); } if (G.done && (G.idle += dt) > 0.6) { G.done = false; hit('metal', 1900, 0.05); go('flame'); } }
  if (G.step === 'flame') {
    if (!G.sink) { if (G.time > 0.5) G.burn = Math.min(1, G.burn + dt * 0.24); }
    else { const was = G.sink; G.sink += dt * 1.1; if (was < 0.75 && G.sink >= 0.75) { bubble(420, 0.12); bubble(640, 0.08); mark('fin', Math.min(G.soakMark, G.burnMark), ['まだ白い', '飴色', '焦げた'][G.off + 1]); } if (G.sink > 1.9) served(); }
  }
  if (G.step !== 'end') rig()?.update(dt);
  if (G.step === 'end' && G.menu !== 'lever' && every('est', 0.25)) steam(MUG.x, 56, MUG.z);
}
function steam(x, y, z) { const q = project(x + Math.random() * 16 - 8, y, z); puffs.push({ x: q.x, y: q.y, vx: Math.random() * 6 - 3, vy: -14, l: 1.3, c: 'steam' }); }
function served() { hit('china', 1350, 0.07); hit('wood', 210, 0.14); finish(); }
function finish() {
  pops = [];
  if (rig()) {
    const { total, miss } = rig().result(), T_ = RIG[G.menu], stars = total >= 88 ? 3 : total >= 65 ? 2 : total >= 45 ? 1 : 0, id = order().id;
    show(stars, total, miss ? T_.say[miss][id] : SAY[stars === 3 ? 'good' : 'ok'][id], miss ? 'surprise' : 'smile', rig().rows.map((k) => [T_.rows[k], ['△', '○', '◎'][G.marks[k] ?? 0]])); return;
  }
  const o = order(), got = { bean: G.bean, grind: G.grind, temp: G.tempAt, time: G.timeAt }, keys = Object.keys(got), m = G.marks;
  const miss = keys.filter((k) => got[k] !== o[k]), taste = keys.reduce((a, k) => a + Math.max(0, 14 - Math.abs(got[k] - o[k]) * 9), 0), acts = ['mill', 'pour', 'serve', ...(G.menu === 'plain' ? [] : ['fin'])], skill = acts.reduce((a, k) => a + [0.27, 0.67, 1][m[k] ?? 0] * 45 / acts.length, 0);
  const total = Math.max(0, Math.round(Math.min(100, taste + skill - 1))), stars = total >= 88 ? 3 : total >= 68 ? 2 : total >= 45 ? 1 : 0;
  const body = got.grind - o.grind + got.time - o.time;
  const key = stars === 3 ? 'good' : got.bean !== o.bean ? 'bean' : body > 0 ? 'strong' : body < 0 ? 'weak' : got.temp < o.temp ? 'hot' : got.temp > o.temp ? 'cold' : m.fin === 0 || (m.fin === 1 && G.off) ? 'fin' : m.serve === 0 ? 'fill' : 'ok';
  const sk = [['挽き', m.mill], ['湯', m.pour], ['注ぎ', m.serve], ...(G.menu === 'plain' ? [] : [[menu().fin, m.fin]])], rows = [];
  keys.forEach((k, i) => { rows.push([`${LABEL[k]}:${NAMES[k][got[k]]}`, got[k] === o[k] ? '○' : `→${NAMES[k][o[k]]}`]); if (sk[i]) rows.push([sk[i][0], ['△', '○', '◎'][sk[i][1] ?? 0]]); });
  show(stars, total, key === 'fin' ? FIN_SAY[o.menu][o.id][G.off > 0 ? 1 : 0] : SAY[key][o.id], stars >= 2 ? 'smile' : key === 'ok' ? 'normal' : 'surprise', rows);
}
function show(stars, total, line, expr, rows) {
  const id = order().id;
  best[oi] = Math.max(best[oi] || 0, stars); try { localStorage.setItem('hand-2', JSON.stringify(best)); } catch { /* 保存できなくても遊べる */ }
  setGuest(drawGuest(id, expr)); face(expr); G.step = 'end'; moveCamera('end', 0, true); controls(); if (stars === 3) chime(4);
  $('card').innerHTML = `<strong>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</strong> ${total}点<br>${WHO[id]}「${line}」<ul>${rows.map(([a, b]) => `<li>${a}<i>${b}</i></li>`).join('')}</ul>`;
  $('card').hidden = false;
}

/* ── 重ねて描く目盛りと文字 ── */
const txt = (s, x, y, c = '#efe4c8', size = 9, al = 'center') => { g.font = `bold ${size}px 'Hiragino Sans','Noto Sans JP',sans-serif`; g.textAlign = al; g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = '#1c0d07'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
/* 3つの区分を持つ半円の目盛り。合う所だけ金色 */
function dial(x, y, v, names, want, title) {
  const r = 20; g.fillStyle = '#1c0d07d9'; g.beginPath(); g.arc(x, y, r + 7, Math.PI, 0); g.lineTo(x + r + 7, y + 7); g.lineTo(x - r - 7, y + 7); g.closePath(); g.fill();
  for (let i = 0; i < 3; i++) { g.strokeStyle = i === want ? '#f0c46a' : '#6b5744'; g.lineWidth = i === want ? 7 : 4; g.beginPath(); g.arc(x, y, r, Math.PI * (1 + i / 3) + 0.04, Math.PI * (1 + (i + 1) / 3) - 0.04); g.stroke(); }
  const a = Math.PI * (1 + clamp(v)); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2)); g.stroke();
  txt(names[third(clamp(v, 0, 0.999))], x, y + 5, '#fff1b0', 8); txt(title, x, y - r - 9, '#efe4c8', 8);
}
function overlay() {
  const s = G.step; if (rig()) { if (s !== 'end') rig().overlay(); return; }
  /* 注ぐ間はマグのまわりだけ明るく残す */
  G.spot = clamp((G.spot || 0) + (s === 'serve' || AFTER.includes(s) ? 0.05 : -1));
  if (G.spot > 0) { const q = project(MUG.x, 34, MUG.z), v = g.createRadialGradient(q.x, q.y, 48, q.x, q.y, 135); v.addColorStop(0, 'rgba(16,8,5,0)'); v.addColorStop(1, `rgba(16,8,5,${(s === 'flame' ? 0.93 : 0.72) * G.spot})`); g.fillStyle = v; g.fillRect(0, 0, VW, VH); }
  if (s === 'bean' && G.bean === null) JARS.forEach((j, i) => { const q = project(j.position.x, 0, j.position.z + 30); txt(NAMES.bean[i], q.x, q.y + 6, '#fff1b0', 11); });
  if (s === 'mill') {
    const q = project(MILL.x, MILL.h + 6, MILL.z); g.fillStyle = '#1c0d07c0'; g.fillRect(36, 208, 120, 6); g.fillStyle = '#d9a94e'; g.fillRect(36, 208, 120 * G.ground, 6); txt(G.ground >= 1 ? '挽き終わり' : '豆がなくなるまで', 96, 203, '#efe4c8', 9);
    if (G.turns < 0.3) { txt('ぐるぐる回す', q.x, q.y - 34, '#fff1b0', 10); }
  }
  if (s === 'pour') { if (!G.water) { const q = project(PRESS.x, 10, PRESS.z); txt('挽いた粉', q.x, q.y + 4, '#fff1b0', 11); } dial(36, 42, 1 - G.temp, NAMES.temp, order().temp, '湯の熱さ'); const q = project(PRESS.x - 32, PRESS.line, PRESS.z); txt('ここまで ▶', q.x - 2, q.y + 3, '#f0c46a', 9, 'right'); if (!G.water && G.tempAt === null && third(1 - G.temp) === order().temp && G.time > 0.5) txt('いまだ', 36, 66, '#ffe27a', 12); }
  if (s === 'press' && G.lid >= 1 && G.timeAt === null) { dial(36, 42, G.steep, NAMES.time, order().time, '浸す時間'); if (third(G.steep) === order().time) txt('いまだ', 36, 66, '#ffe27a', 12); }
  if (s === 'serve' && G.menu !== 'aulait' && G.mug < 0.03 && !ptr) { txt('↓ なぞって傾ける', 96, 200 + Math.sin(T * 5) * 2, '#fff1b0', 12); }
  /* 左から牛乳、右からコーヒーが伸びて、金色の印で出会えばちょうどいい */
  if (both()) {
    const x = 26, y = 30, w = 140, o = x + w * order().milk, m = Math.min(w, (w * G.milk) / G.line), k = Math.min(w, (w * (G.mug - G.milk)) / G.line);
    g.fillStyle = '#1c0d07e0'; g.fillRect(x - 8, y - 20, w + 16, 38); g.fillStyle = '#5d4638'; g.fillRect(x, y, w, 10);
    g.fillStyle = '#9a4f22'; g.fillRect(x + w - k, y, k, 10); g.fillStyle = '#fbf3e2'; g.fillRect(x, y, m, 10);
    g.fillStyle = '#ffce5a'; g.fillRect(o - 1.5, y - 5, 3, 20); txt('▼', o, y - 5, '#ffce5a', 9);
    txt('牛乳', x + 12, y - 7, '#fbf3e2', 10); txt('コーヒー', x + w - 21, y - 7, '#e9a063', 10);
    if (!G.done) { const b = Math.sin(T * 5) * 2; txt('↓ 牛乳', 40, 204 + b, G.hands.milk ? '#ffe27a' : '#fff1b0', 12); txt('↓ コーヒー', 148, 204 + b, G.hands.coffee ? '#ffe27a' : '#fff1b0', 12); }
  }
  if (s === 'cream') { const left = clamp(1 - G.piped / 150); g.fillStyle = '#1c0d07c0'; g.fillRect(36, 208, 120, 6); g.fillStyle = G.piped > 110 ? '#d0603f' : '#fff3dc'; g.fillRect(36, 208, 120 * left, 6); txt(G.cover >= 0.95 ? '指をはなす' : `覆えた所 ${Math.round(G.cover * 100)}%`, 96, 203, '#efe4c8', 10); if (!G.piped) { const a = T * 3, p = project(MUG.x + Math.cos(a) * 16, 42, MUG.z + Math.sin(a) * 16); txt('●', p.x, p.y + 3, '#c0702c', 9); txt('円を描く', 96, 30, '#fff1b0', 12); } }
  if (s === 'brandy') { dial(36, 42, G.soak, ['少なめ', 'しみた', 'あふれる'], 1, 'ブランデー'); if (third(G.soak) === 1 && !G.done) txt('いまだ', 36, 66, '#ffe27a', 12); if (!G.soak) txt('長押し', 96, 200 + Math.sin(T * 5) * 2, '#fff1b0', 12); }
  if (s === 'flame' && !G.sink) { dial(36, 42, G.burn, ['まだ白い', '飴色', '焦げる'], 1, '砂糖'); if (third(G.burn) === 1) txt('いまだ', 36, 66, '#ffe27a', 12); }
}
/* カップの絵付けを選ぶ */
let cupNo = 0; try { cupNo = Math.min(MUGS.length - 1, +localStorage.getItem('cup') || 0); } catch { /* 既定のまま */ }
function cups() { const box = $('cups'); box.innerHTML = ''; MUGS.forEach((m, i) => { const b = document.createElement('button'); b.textContent = `${i + 1} ${m.name}`; b.setAttribute('aria-pressed', i === cupNo); b.onclick = () => { cupNo = i; try { localStorage.setItem('cup', i); } catch { /* 覚えなくても使える */ } cups(); }; box.append(b); }); setMug(cupNo); }
makeRigs({ G: () => G, T: () => T, ptr: () => ptr, release: () => { ptr = null; }, order, go, pop, mark, hit, bubble, bean, steam, txt, dial, every, controls, served, chime, lean, third, g, VW });
let prev = performance.now();
function frame(now) {
  let dt = Math.min(0.05, (now - prev) / 1000); prev = now; if (stop > 0) { stop -= dt; dt = 0.0001; } T += dt;
  update(dt);
  flow({ hot: G.pouring ? 1 : 0, potFill: G.water, cup: G.step === 'serve' ? Math.max(G.flow, G.mFlow) : 0, cupFill: G.mug, boil: G.step === 'pour' && !G.pouring ? G.temp : G.step === 'flame' && !G.sink ? 0.35 : 0, press: G.step === 'cream' && G.squeeze ? 0.16 : G.step === 'press' && G.plunge > 0 && G.plunge < 1 ? G.v : 0, sand: G.step === 'press' && G.lid >= 1 && G.timeAt === null ? 1 : 0, ...(G.step !== 'end' ? rig()?.flow() : null) }, dt);
  moveCamera(G.step, dt); render(G, dt, T);
  g.setTransform(4, 0, 0, 4, 0, 0); g.clearRect(0, 0, VW, VH); if (shake > 0) { shake -= dt; g.translate(Math.random() * 3 - 1.5, Math.random() * 3 - 1.5); } $('gl').style.transform = shake > 0 ? `translate(${Math.random() * 5 - 2.5}px,${Math.random() * 5 - 2.5}px)` : '';
  puffs = puffs.filter((p) => (p.l -= dt) > 0);
  for (const p of puffs) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.c === 'aroma') txt('✦', p.x, p.y, '#ffd76a', 8); else if (p.c === 'spark') { g.fillStyle = '#ffe27a'; g.fillRect(p.x, p.y, 2, 2); } else { const r = 12 - p.l * 4, q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); q.addColorStop(0, `rgba(255,250,240,${Math.min(0.2, p.l * 0.2)})`); q.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = q; g.fillRect(p.x - r, p.y - r, r * 2, r * 2); } }
  overlay();
  pops = pops.filter((p) => (p.l -= dt * 0.9) > 0); for (const p of pops) { g.globalAlpha = Math.min(1, p.l * 2.5); txt(p.text, p.x, p.y - (1 - p.l) * 12, p.color, p.size * (1 + Math.max(0, p.l - 0.88) * 3)); g.globalAlpha = 1; }
  requestAnimationFrame(frame);
}
events.drip = () => bubble(900 + Math.random() * 700, 0.06);
window.dev = { sndState, setMug, get G() { return G; }, get T() { return T; }, order, go, project, MILL, PRESS, MUG, set oi(v) { oi = v; }, start };
cups(); start(); requestAnimationFrame((t) => { prev = t; frame(t); });
