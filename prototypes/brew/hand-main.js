import { VW, VH, MILL, PRESS, MUG, CLUMPS, JARS, project, pick, moveCamera, render, tiltPose, setGuest } from './hand-scene.js';
import { drawGuest } from './guests.js';

/* ── 文章と注文。正解は bean 0浅 1中 2深 / grind 0粗 1中 2細 / temp 0熱 1中 2ぬるい / time 0短 1中 2長 ── */
const ORDERS = [
  { id: 'bald', who: 'バルド', o: '雨の日みたいに、重くて苦いのを。', bean: 2, grind: 2, temp: 0, time: 2 },
  { id: 'theo', who: 'テオ', o: '目の覚める、酸味のあるやつを。軽めで。', bean: 0, grind: 0, temp: 2, time: 0 },
  { id: 'yuno', who: 'ユノ', o: 'どこにも寄らない、真ん中の一杯を。', bean: 1, grind: 1, temp: 1, time: 1 },
  { id: 'bald', who: 'バルド', o: '苦いのは要るが、重いのは困る。', bean: 2, grind: 0, temp: 0, time: 0 },
  { id: 'theo', who: 'テオ', o: '果物みたいな酸味を、重たく濃く。', bean: 0, grind: 2, temp: 2, time: 2 },
];
const NAMES = { bean: ['浅煎り', '中煎り', '深煎り'], grind: ['粗め', '中くらい', '細かめ'], temp: ['熱め', 'ふつう', 'ぬるめ'], time: ['短め', 'ふつう', '長め'] };
const LABEL = { bean: '豆', grind: '挽き目', temp: '湯の熱さ', time: '時間' };
const HINT = {
  bean: '客の好みに合う豆の瓶をタッチ',
  mill: '調節ねじで粗さを決めて、ハンドルをぐるぐる回す。一定の調子で回すと香りが立つ',
  pour: '湯は少しずつ冷めていく。金色の所で、粉を指で押さえて湯をかける。全体をぬらして、真鍮の輪まで',
  steep: '匙で泡の蓋をそっとくずす。金色の頃合いで蓋をのせる',
  press: 'つまみを下へ、ゆっくり押す。底に近いほど重くなる',
  serve: '下へなぞるとプレスが傾く。マグの内側の青い線まで注いで、指をはなす',
  end: '',
};
const SAY = {
  good: { bald: '……うむ。この一瞬は、残しておきたい。', yuno: 'これよ。黙って飲ませて。', theo: 'うわ、おいしい。種の人も本望ですよ。' },
  ok: { bald: '悪くない。次の瞬間の私もそう言うだろう。', yuno: 'いただけるわ。', theo: 'いいですね。ほっとします。' },
  mud: { bald: '味はいい。だが、粉が舞っておるな。', yuno: '舌に砂が残るわ。慌てたでしょう。', theo: 'ちょっと粉っぽいかも。' },
  bean: { bald: '頼んだ豆と違うようだな。', yuno: '豆が違うわ。畏れ多いことに。', theo: 'この豆じゃない気がします。' },
  strong: { bald: '重いな。引き止めすぎだ。', yuno: '濃いわ。引き際というものがあるの。', theo: 'ちょっと濃いです。' },
  weak: { bald: '薄い。急ぎすぎたな。', yuno: '薄いわ。急いだのね。', theo: 'もう少し濃くてもよかったです。' },
  hot: { bald: '苦みが立ちすぎだ。', yuno: '苦いわ。お湯が熱かったのね。', theo: 'にがっ。お湯、熱かったですか。' },
  cold: { bald: '苦みが足りん。湯が冷めていたな。', yuno: 'ぼんやりした味。お湯が冷めていたのね。', theo: 'お湯、冷めちゃってましたか。' },
};

/* ── 音 ── */
let ac, noise, T = 0;
const wake = () => { if (!ac) try { ac = new AudioContext(); } catch { /* 音なしで続ける */ } ac?.resume?.(); };
function tone(f, d = 0.1, type = 'sine', v = 0.07, to = f) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); }
function hiss(d = 0.1, f = 1500, v = 0.06, q = 1) { if (!ac) return; if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(b).connect(g).connect(ac.destination); s.start(t, Math.random() * 0.5, d); }
const chime = (n = 3) => [523, 659, 784, 1047].slice(0, n).forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.07), i * 75));
const gate = {}; const every = (k, s) => (T - (gate[k] ?? -9) > s ? ((gate[k] = T), true) : false);
const buzz = (n) => navigator.vibrate?.(n);

/* ── 状態 ── */
const $ = (id) => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const third = (v) => (v < 0.34 ? 0 : v < 0.67 ? 1 : 2);
let oi = 0, G, pops = [], puffs = [], shake = 0, stop = 0, best = {}, faceTimer = 0, ptr = null;
try { best = JSON.parse(localStorage.getItem('hand') || '{}'); } catch { /* 記録なしで続ける */ }
const order = () => ORDERS[oi];

function face(expr, hold = 0) { const f = $('face').getContext('2d'); f.clearRect(0, 0, 48, 48); f.drawImage(drawGuest(order().id, expr), 24, 8, 48, 48, 0, 0, 48, 48); faceTimer = hold; }
function start() {
  G = { step: 'bean', time: 0, hover: -1, bean: null, beanT: 0, grind: 1, angle: 0.6, aim: 0.6, crank: 0, ground: 0, rot: 0, rotT: 0, turns: 0, nice: 0, hotTurns: 0, temp: 1, tempAt: null, pouring: false, px: null, pz: 0, water: 0, idle: 0, steep: 0, timeAt: null, sx: null, sz: 0, broken: 0, lid: 0, plunge: 0, v: 0, moved: 0, over: 0, pot: null, tilt: 0, tiltT: 0, flow: 0, mug: 0, mud: 0, marks: {} };
  for (const c of CLUMPS) c.wet = c.sunk = 0;
  $('card').hidden = true; pops = []; puffs = [];
  $('words').innerHTML = `<small>${order().who} ${'★'.repeat(best[oi] || 0)}</small><br>「${order().o}」`;
  face('normal'); moveCamera('bean', 0, true); controls();
}
function controls() {
  $('hint').textContent = HINT[G.step]; const box = $('controls'); box.innerHTML = '';
  const add = (label, fn, on) => { const b = document.createElement('button'); b.textContent = label; if (on !== undefined) b.setAttribute('aria-pressed', on); b.onclick = () => { wake(); fn(); }; box.append(b); };
  if (G.step === 'mill' && G.turns < 0.05) NAMES.grind.forEach((n, i) => add(n, () => { G.grind = i; tone(900 - i * 120, 0.05, 'square', 0.04); hiss(0.04, 2500, 0.08); controls(); }, G.grind === i));
  if (G.step === 'steep') add('蓋をのせる', () => { G.timeAt = third(G.steep); mark('foam', G.broken >= 27 ? 2 : G.broken >= 15 ? 1 : 0, '泡くずし'); go('press'); });
  if (G.step === 'end') { add('もう一度', start); add('次の客', () => { oi = (oi + 1) % ORDERS.length; start(); }); }
}
function go(step) { G.step = step; G.time = 0; ptr = null; G.pouring = false; controls(); }
function pop(text, x, y, color = '#fff1b0', size = 11) { pops.push({ text, x, y, color, size, l: 1 }); }
/* 一工程の出来。2=◎ 1=○ 0=△ */
function mark(key, n, label) {
  G.marks[key] = n; pop(`${label} ${['△', '○', '◎'][n]}`, VW / 2, 62, ['#ff9c7a', '#fff1b0', '#ffe27a'][n], n === 2 ? 17 : 14);
  if (n === 2) { chime(3); stop = 0.1; buzz(20); face('smile', 1.4); for (let i = 0; i < 16; i++) puffs.push({ x: VW / 2, y: 58, vx: Math.cos(i * 0.4) * 55, vy: Math.sin(i * 0.4) * 55, l: 0.5, c: 'spark' }); } else if (n === 1) tone(660, 0.15, 'triangle'); else { tone(200, 0.25, 'triangle', 0.07, 130); face('surprise', 1.2); }
}
const mudded = (x, y) => { if (every('mudpop', 0.7)) { pop('粉が舞った!', x, y, '#ff9c7a', 12); face('surprise', 1); buzz(15); } shake = 0.1; };

/* ── 指 ── */
const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * VW, y: ((e.clientY - r.top) / r.height) * VH }; };
const millAngle = (p) => { const w = pick(p.x, p.y, MILL.h); return Math.atan2(w.z - MILL.z, w.x - MILL.x); };
const potPoint = (p) => { const w = pick(p.x, p.y, 10 + G.water * 56); let dx = w.x - PRESS.x, dz = w.z - PRESS.z; const d = Math.hypot(dx, dz), m = 23; if (d > m) { dx *= m / d; dz *= m / d; } return [dx, dz, d]; };
cv.addEventListener('pointerdown', (e) => {
  wake(); cv.setPointerCapture(e.pointerId); const p = pos(e); ptr = { ...p, last: null, y0: p.y };
  if (G.step === 'bean' && G.bean === null) {
    let hit = -1, bd = 34; JARS.forEach((j, i) => { const q = project(j.position.x, 32, j.position.z), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; hit = i; } });
    if (hit >= 0) { G.bean = hit; tone(420 + hit * 90, 0.12, 'triangle'); controls(); }
  }
  if (G.step === 'mill') { G.aim = millAngle(p); ptr.last = G.aim; if (G.rot === 0) G.rotT = T; }
  if (G.step === 'press') ptr.last = p.y;
  drag(p);
});
cv.addEventListener('pointermove', (e) => { if (ptr) drag(pos(e)); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { ptr = null; G.pouring = false; if (G.step === 'serve') G.tiltT = 0; });
function drag(p) {
  ptr.x = p.x; ptr.y = p.y;
  if (G.step === 'mill' && ptr.last !== null && G.ground < 1) {
    const a = millAngle(p); let d = a - ptr.last; d = Math.atan2(Math.sin(d), Math.cos(d)); ptr.last = a; G.aim = a;
    const t = Math.abs(d) / 6.283; if (G.turns < 0.05 && G.turns + t >= 0.05) { G.turns += t; controls(); } else G.turns += t;
    G.rot += t; G.crank += t; G.ground = clamp(G.turns / 6);
    if (t > 0.004 && every('crunch', 0.055)) { hiss(0.06, [500, 800, 1200][G.grind] + Math.random() * 300, 0.16, 2); if (Math.random() < 0.3) tone(120 + Math.random() * 60, 0.04, 'square', 0.03); }
    if (G.rot >= 1) { const dt = T - G.rotT; G.rot -= 1; G.rotT = T; const q = project(MILL.x, 100, MILL.z);
      if (dt < 0.33) { G.hotTurns++; pop('速すぎ! 豆が焼ける', q.x, q.y - 26, '#ff9c7a', 11); face('surprise', 0.8); } else if (dt < 1.05) { G.nice++; tone(500 + G.nice * 70, 0.12, 'triangle', 0.06); pop(G.nice > 1 ? `いい調子 ×${G.nice}` : 'いい調子', q.x, q.y - 26); for (let i = 0; i < 3; i++) puffs.push({ x: q.x + Math.random() * 40 - 20, y: q.y, vx: 0, vy: -24, l: 1, c: 'aroma' }); } else pop('ゆっくり', q.x, q.y - 26, '#d9c9a4', 9); }
    if (G.ground >= 1) { mark('mill', G.nice >= 4 && !G.hotTurns ? 2 : G.nice >= 2 ? 1 : 0, '挽き'); G.time = 0; }
  }
  if (G.step === 'pour') { const [dx, dz, d] = potPoint(p); G.px = PRESS.x + dx; G.pz = PRESS.z + dz; if (!G.pouring && d < 46 && G.time > 0.5 && !G.done) { G.pouring = true; if (G.tempAt === null) { G.tempAt = 2 - third(G.temp); } } }
  if (G.step === 'steep') {
    const [dx, dz, d] = potPoint(p); if (d > 60) return; const x = PRESS.x + dx, z = PRESS.z + dz, moved = G.sx === null ? 0 : Math.hypot(x - G.sx, z - G.sz); G.sx = x; G.sz = z; G.stirV = (G.stirV || 0) + moved;
    for (const c of CLUMPS) if (!c.sunk && Math.hypot(c.x - dx, c.z - dz) < 8 && moved > 0) { c.sunk = 0.01; G.broken++; tone(260 + G.broken * 18, 0.07, 'sine', 0.06, 420 + G.broken * 20); hiss(0.08, 900, 0.07); if (G.broken === CLUMPS.length) { pop('きれいにくずれた', VW / 2, 60, '#ffe27a', 13); chime(2); } }
  }
  if (G.step === 'press' && G.lid >= 1 && ptr.last !== null) { const dy = p.y - ptr.last; ptr.last = p.y; if (dy > 0 && G.plunge < 1) { const k = dy * 0.0162; G.plunge = Math.min(1, G.plunge + k); G.moved += k; } }
  if (G.step === 'serve' && !G.done) { const d = Math.max(0, p.y - ptr.y0); G.tiltT = d < 16 ? (d / 16) * 0.66 : Math.min(1.45, 0.66 + ((d - 16) / 90) * 0.8); }
}
/* 押してよい速さ。深いほど、細かいほど遅くする */
const limit = () => 0.85 - G.plunge * 0.4 - G.grind * 0.07;

/* ── 進行 ── */
function update(dt) {
  G.time += dt; if (faceTimer > 0 && (faceTimer -= dt) <= 0) face('normal');
  if (G.step === 'bean' && G.bean !== null) { G.beanT += dt * 0.95; if (every('fall', 0.05) && G.beanT < 0.95) hiss(0.04, 2400 + Math.random() * 1200, 0.07, 4); if (G.beanT >= 1) { G.beanT = 1; go('mill'); } }
  if (G.step === 'mill') { let d = G.aim - G.angle; d = Math.atan2(Math.sin(d), Math.cos(d)); G.angle += d * 0.6; if (G.ground >= 1 && G.time > 1.1) go('pour'); }
  if (G.step === 'pour') {
    if (G.time > 0.9 && G.tempAt === null) G.temp = Math.max(0, G.temp - dt * 0.13);
    if (G.pouring) { G.idle = 0; G.water += dt * 0.3; if (every('pour', 0.07)) hiss(0.1, 900 + G.water * 1600, 0.08); for (const c of CLUMPS) { const q = Math.hypot(PRESS.x + c.x - G.px, PRESS.z + c.z - G.pz); if (q < 14) c.wet = Math.min(1, c.wet + dt * 3.2); } if (every('pst', 0.12)) steam(PRESS.x, 80, PRESS.z); if (G.water > 1.25) G.pouring = false; }
    else if (G.water > 0) { G.idle += dt; if (!G.done && G.water >= 0.8 && G.idle > 0.6) { G.done = true; const wet = CLUMPS.filter((c) => c.wet > 0.5).length / CLUMPS.length, e = Math.abs(G.water - 1); G.wet = wet; mark('pour', e < 0.07 && wet > 0.85 ? 2 : e < 0.16 && wet > 0.6 ? 1 : 0, wet < 0.6 ? 'ぬれ残り' : G.water > 1.16 ? '入れすぎ' : '注ぎ'); G.idle = 0; } if (G.done && G.idle > 0.9) { G.done = false; for (const c of CLUMPS) c.wet = Math.max(c.wet, 0.7); go('steep'); } }
    else if (every('kst', 0.1 + (1 - G.temp) * 0.3)) steam(2, 50, -62);
  }
  if (G.step === 'steep' || G.step === 'press') {
    G.steep = Math.min(1, G.steep + dt * (G.step === 'steep' ? (G.broken >= CLUMPS.length && G.steep > 0.34 ? 0.11 : 0.06) : 0.02)); for (const c of CLUMPS) if (c.sunk) c.sunk = Math.min(1, c.sunk + dt * 2.4);
    if (G.step === 'steep') { const v = (G.stirV || 0) / dt; G.stirV = 0; G.sv = (G.sv || 0) + (v - (G.sv || 0)) * Math.min(1, dt * 8); if (G.sv > 190) { G.mud += dt * 0.8; mudded(VW / 2, 90); } if (every('sst', 0.3)) steam(PRESS.x, 95, PRESS.z); }
  }
  if (G.step === 'press') {
    if (G.lid < 1) { G.lid = Math.min(1, G.lid + dt * 2.2); if (G.lid >= 1) { tone(900, 0.06, 'triangle', 0.08); hiss(0.05, 3000, 0.1); } }
    G.v += (G.moved / dt - G.v) * Math.min(1, dt * 9); G.moved = 0;
    if (G.v > limit() && G.plunge < 1) { G.over += dt; G.mud += dt * 1.1; mudded(VW / 2, 120); } else if (G.v > 0.03 && every('pl', 0.1)) hiss(0.13, 260 + G.plunge * 200, 0.07);
    if (G.plunge >= 1 && !G.done) { G.done = true; G.time = 0; tone(150, 0.12, 'square', 0.06, 90); mark('press', G.over < 0.08 ? 2 : G.over < 0.45 ? 1 : 0, '押し'); } if (G.done && G.time > 1) { G.done = false; G.pot = 6 + G.water * (PRESS.line - 6); go('serve'); }
  }
  if (G.step === 'serve') {
    G.tilt += (G.tiltT - G.tilt) * Math.min(1, dt * (G.tiltT < G.tilt ? 9 : 12)); const p = tiltPose(G.tilt, G.pot); G.flow = G.tilt > 0.5 ? clamp(p.over / 7) : 0;
    if (G.flow > 0.02) { G.mug += G.flow * dt * 0.42; G.pot -= G.flow * dt * 0.42 * 30; G.idle = 0; if (every('sv', 0.06)) { tone(260 + G.mug * 620, 0.08, 'sine', 0.03 + G.flow * 0.04); hiss(0.07, 1200, 0.04); } if (every('svs', 0.15)) steam(MUG.x, 56, MUG.z); if (G.mug > 1.02) { G.tiltT = 0; } }
    else if (G.mug > 0) { G.idle += dt; if (G.mug < 0.55 && !ptr && every('more', 2)) pop('もう少し', VW / 2, 60); if (!G.done && G.mug >= 0.55 && !ptr && G.idle > 0.35) { G.done = true; G.idle = 0; const e = Math.abs(G.mug - MUG.line); mark('serve', e < 0.035 ? 2 : e < 0.1 ? 1 : 0, e < 0.035 ? 'ぴたり' : G.mug > MUG.line ? '多め' : '少なめ'); } if (G.done && G.idle > 1) finish(); }
  }
  if (G.step === 'end' && every('est', 0.25)) steam(MUG.x, 56, MUG.z);
}
function steam(x, y, z) { const q = project(x + Math.random() * 16 - 8, y, z); puffs.push({ x: q.x, y: q.y, vx: Math.random() * 6 - 3, vy: -14, l: 1.3, c: 'steam' }); }
function finish() {
  const o = order(), got = { bean: G.bean, grind: G.grind, temp: G.tempAt, time: G.timeAt }, keys = Object.keys(got), m = G.marks;
  const miss = keys.filter((k) => got[k] !== o[k]), taste = keys.reduce((a, k) => a + Math.max(0, 14 - Math.abs(got[k] - o[k]) * 9), 0), skill = ['mill', 'pour', 'foam', 'press', 'serve'].reduce((a, k) => a + [2, 6, 9][m[k] ?? 0], 0);
  const total = Math.max(0, Math.round(Math.min(100, taste + skill - 1 - Math.min(10, G.mud * 8) + 0))), stars = total >= 88 ? 3 : total >= 68 ? 2 : total >= 45 ? 1 : 0;
  const body = got.grind - o.grind + got.time - o.time;
  const key = stars === 3 ? 'good' : got.bean !== o.bean ? 'bean' : body > 0 ? 'strong' : body < 0 ? 'weak' : got.temp < o.temp ? 'hot' : got.temp > o.temp ? 'cold' : G.mud > 0.3 ? 'mud' : 'ok';
  best[oi] = Math.max(best[oi] || 0, stars); try { localStorage.setItem('hand', JSON.stringify(best)); } catch { /* 保存できなくても遊べる */ }
  const expr = stars >= 2 ? 'smile' : key === 'ok' ? 'normal' : 'surprise';
  setGuest(drawGuest(o.id, expr)); face(expr); G.step = 'end'; moveCamera('end', 0, true); controls(); if (stars === 3) chime(4);
  const row = (a, b) => `<li>${a}<i>${b}</i></li>`, sk = { mill: '挽き', pour: '湯', foam: '泡くずし', press: '押し', serve: '注ぎ' };
  $('card').innerHTML = `<strong>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</strong> ${total}点<br>${o.who}「${SAY[key][o.id]}」<ul>${keys.map((k, i) => row(`${LABEL[k]}:${NAMES[k][got[k]]}`, got[k] === o[k] ? '○' : `→${NAMES[k][o[k]]}`) + (Object.keys(sk)[i] ? row(sk[Object.keys(sk)[i]], ['△', '○', '◎'][m[Object.keys(sk)[i]] ?? 0]) : '')).join('')}${row('雑味', G.mud > 0.3 ? 'あり' : 'なし')}${row('注ぎ', ['△', '○', '◎'][m.serve ?? 0])}</ul>`;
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
  const s = G.step;
  if (s === 'bean' && G.bean === null) JARS.forEach((j, i) => { const q = project(j.position.x, 0, j.position.z + 30); txt(NAMES.bean[i], q.x, q.y + 6, '#fff1b0', 11); });
  if (s === 'mill') {
    const q = project(MILL.x, MILL.h + 6, MILL.z); g.fillStyle = '#1c0d07c0'; g.fillRect(36, 208, 120, 6); g.fillStyle = '#d9a94e'; g.fillRect(36, 208, 120 * G.ground, 6); txt(G.ground >= 1 ? '挽き終わり' : '豆がなくなるまで', 96, 203, '#efe4c8', 9);
    if (G.turns < 0.3) { const a = T * 3.2, p = project(MILL.x + Math.cos(a) * MILL.r * 1.35, MILL.h, MILL.z + Math.sin(a) * MILL.r * 1.35); txt('●', p.x, p.y + 3, '#fff1b0', 9); txt('ぐるぐる回す', q.x, q.y - 34, '#fff1b0', 10); }
  }
  if (s === 'pour') { dial(36, 42, 1 - G.temp, NAMES.temp, order().temp, '湯の熱さ'); const q = project(PRESS.x - 32, PRESS.line, PRESS.z); txt('ここまで ▶', q.x - 2, q.y + 3, '#f0c46a', 9, 'right'); if (!G.water && G.tempAt === null && third(1 - G.temp) === order().temp && G.time > 0.9) txt('いまだ', 36, 66, '#ffe27a', 12); }
  if (s === 'steep') { const q = project(118, 62, -26); dial(Math.min(162, q.x + 2), 42, G.steep, NAMES.time, order().time, '浸す時間'); if (third(G.steep) === order().time) txt('いまだ', Math.min(162, q.x + 2), 66, '#ffe27a', 12); txt(`泡 あと${CLUMPS.length - G.broken}`, 96, 212, '#efe4c8', 10); }
  if (s === 'press') { const x = 168, y = 56, h = 110, m = 1.3, l = limit(); g.fillStyle = '#1c0d07d9'; g.fillRect(x - 3, y - 3, 14, h + 6); g.fillStyle = '#b04a34'; g.fillRect(x, y, 8, h * (1 - l / m)); g.fillStyle = '#86b65e'; g.fillRect(x, y + h * (1 - l / m), 8, (h * l) / m); g.fillStyle = '#fff'; g.fillRect(x - 5, y + h * (1 - clamp(G.v / m)) - 1, 18, 2.6); txt('速さ', x + 4, y + h + 14, '#efe4c8', 9); if (G.lid >= 1 && G.plunge < 0.04) txt('↓', 96, 48 + Math.sin(T * 6) * 3, '#fff1b0', 20); }
  if (s === 'serve' && G.mug < 0.05) txt('↓ 傾ける', 130, 196 + Math.sin(T * 5) * 2, '#fff1b0', 12);
}
let prev = performance.now();
function frame(now) {
  let dt = Math.min(0.05, (now - prev) / 1000); prev = now; if (stop > 0) { stop -= dt; dt = 0.0001; } T += dt;
  update(dt); moveCamera(G.step, dt); render(G, dt, T);
  g.setTransform(4, 0, 0, 4, 0, 0); g.clearRect(0, 0, VW, VH); if (shake > 0) { shake -= dt; g.translate(Math.random() * 3 - 1.5, Math.random() * 3 - 1.5); } $('gl').style.transform = shake > 0 ? `translate(${Math.random() * 5 - 2.5}px,${Math.random() * 5 - 2.5}px)` : '';
  puffs = puffs.filter((p) => (p.l -= dt) > 0);
  for (const p of puffs) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.c === 'aroma') txt('✦', p.x, p.y, '#ffd76a', 8); else if (p.c === 'spark') { g.fillStyle = '#ffe27a'; g.fillRect(p.x, p.y, 2, 2); } else { const r = 12 - p.l * 4, q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); q.addColorStop(0, `rgba(255,250,240,${Math.min(0.2, p.l * 0.2)})`); q.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = q; g.fillRect(p.x - r, p.y - r, r * 2, r * 2); } }
  overlay();
  pops = pops.filter((p) => (p.l -= dt * 0.9) > 0); for (const p of pops) { g.globalAlpha = Math.min(1, p.l * 2.5); txt(p.text, p.x, p.y - (1 - p.l) * 12, p.color, p.size * (1 + Math.max(0, p.l - 0.88) * 3)); g.globalAlpha = 1; }
  requestAnimationFrame(frame);
}
window.dev = { get G() { return G; }, get T() { return T; }, order, limit, project, MILL, PRESS, MUG, set oi(v) { oi = v; }, start };
start(); requestAnimationFrame((t) => { prev = t; frame(t); });
