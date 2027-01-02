/* 道具と液体の音。湯は実際の録音、ほかは物の鳴り方(部分音・粒・摩擦)から組み立てる。 */
import { SOUNDS } from './sounds.js';
let ac, out, room; const loops = {}, bufs = {};
const R = Math.random, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function make(sec, f) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / ac.sampleRate, i); return b; }
function filt(type, f, q = 1, gain = 0) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = gain; return b; }
function bytes(s) { const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a.buffer; }
/* 鳴りっぱなしの音。大きさと音色だけを動かす */
function loop(name, buf, nodes, end) {
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; if (end) { s.loopStart = 0.15; s.loopEnd = 0.15 + end; } g.gain.value = 0;
  let n = s; for (const f of nodes) { n.connect(f); n = f; } n.connect(g); g.connect(out); g.connect(room); s.start(0, s.loopStart); loops[name] = { s, g, nodes };
}
const level = (name, v, k = 0.05) => loops[name]?.g.gain.setTargetAtTime(v, ac.currentTime, k);
const glide = (p, v) => p.setTargetAtTime(v, ac.currentTime, 0.08);

export function wake() {
  if (ac) { ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(ac.destination);
  out = ac.createGain(); out.gain.value = 0.85; out.connect(comp);
  /* 木の部屋の短い響き */
  const conv = ac.createConvolver(), wet = ac.createGain(); conv.buffer = make(0.45, (t) => (R() * 2 - 1) * Math.exp(-t * 15) * (t < 0.004 ? 0 : 1)); wet.gain.value = 0.16;
  room = ac.createGain(); room.connect(filt('lowpass', 3800)).connect(conv).connect(wet).connect(comp);
  let brown = 0; const white = make(2, () => R() * 2 - 1), rumble = make(2, () => (brown = brown * 0.985 + (R() * 2 - 1) * 0.12));
  for (let i = 0; i < 7; i++) {
    /* 豆が割れる音:数ミリ秒の破裂がいくつか重なる */
    const p = Array.from({ length: 3 }, () => [R() * 0.022, 0.4 + R() * 0.6, 260 + R() * 500]); let lp = 0;
    bufs['crack' + i] = make(0.05, (t) => { let v = 0; for (const [a, g, k] of p) if (t > a) v += g * Math.exp(-(t - a) * k); lp += (R() * 2 - 1 - lp) * 0.55; return lp * v; });
    const f = 1500 + R() * 1400; bufs['tick' + i] = make(0.045, (t) => Math.sin(6.283 * f * t) * Math.exp(-t * 210) * 0.5 + (R() * 2 - 1) * Math.exp(-t * 900) * 0.6);
  }
  loop('burr', rumble, [filt('bandpass', 210, 0.9), filt('peaking', 520, 2, 7)]);
  loop('grit', white, [filt('bandpass', 2300, 0.7)]);
  loop('mesh', white, [filt('bandpass', 700, 1.1), filt('peaking', 2600, 3, 5)]);
  loop('squash', rumble, [filt('lowpass', 420)]);
  loop('sand', white, [filt('highpass', 5200)]);
  for (const [k, o] of Object.entries(SOUNDS)) ac.decodeAudioData(bytes(o.data), (b) => {
    if (k === 'boil') loop('boil', b, [filt('lowpass', 1100)], o.loop);
    else { loop('hot', b, [filt('peaking', 500, 3.5, 11), filt('highshelf', 3500, 1, 0)], o.loop); loop('cup', b, [filt('peaking', 420, 4, 13), filt('lowpass', 4200)], o.loop); loops.cup.s.playbackRate.value = 0.88; }
  }, () => {});
}
function shot(name, v, rate = 1, f = 0, q = 1) { if (!ac) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[name + Math.floor(R() * 7)]; s.playbackRate.value = rate; g.gain.value = v; let n = s; if (f) { const b = filt('bandpass', f, q); s.connect(b); n = b; } n.connect(g); g.connect(out); g.connect(room); s.start(); }
/* 固い物が触れる音。部分音の比と減り方で材質が決まる */
const STUFF = { glass: [[1, 1, 9], [2.32, 0.6, 13], [4.25, 0.35, 20], [6.63, 0.18, 30]], china: [[1, 1, 22], [2.1, 0.6, 30], [3.7, 0.35, 44]], metal: [[1, 0.8, 12], [1.58, 0.6, 15], [2.74, 0.5, 20], [4.1, 0.3, 28]], wood: [[1, 1, 46], [2.57, 0.4, 70], [4.6, 0.2, 110]], bell: [[1, 1, 3.6], [2.76, 0.35, 6], [5.4, 0.12, 11]] };
export function hit(kind, f, v = 0.1, at = 0) {
  if (!ac) return; const t = ac.currentTime + at;
  for (const [m, a, d] of STUFF[kind]) { const o = ac.createOscillator(), g = ac.createGain(), L = 5 / d; o.frequency.value = f * m * (1 + (R() - 0.5) * 0.006); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + L); o.connect(g); g.connect(out); g.connect(room); o.start(t); o.stop(t + L); }
  if (kind !== 'bell') shot('crack', v * 0.9, 1, clamp(f * 2, 300, 5000), 0.8);
}
/* 水に空気の玉ができて鳴る「ぽこ」。小さい玉ほど高い */
export function bubble(f = 700, v = 0.05) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + R() * 0.02, d = clamp(28 / f, 0.018, 0.09); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.35, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); g.connect(room); o.start(t); o.stop(t + d); }
export const crack = (grind) => shot('crack', 0.35 + R() * 0.45, 0.75 + grind * 0.22 + R() * 0.5, 900 + grind * 500 + R() * 1600, 0.8);
export const bean = (v = 0.3) => shot('tick', v * 1.2 * (0.5 + R() * 0.5), 0.7 + R() * 0.7);
/* 毎フレーム呼ぶ。s は いま動いている物の勢い */
export function flow(s, dt) {
  if (!ac) return;
  /* 器が満ちるほど、残った空気の柱が短くなって高く響く */
  const air = (h) => 340000 / (4 * (h + 22)) / 2;
  const hf = air(130 * (1 - 0.66 * clamp(s.potFill))), cf = air(95 * (1 - 0.85 * clamp(s.cupFill)));
  if (loops.hot) { level('hot', s.hot * 0.55); glide(loops.hot.nodes[0].frequency, hf); level('cup', s.cup * 0.55); glide(loops.cup.nodes[0].frequency, cf); level('boil', s.boil * 0.55, 0.3); }
  if (R() < s.hot * dt * 26) bubble(hf * (0.8 + R() * 1.5), 0.012 + R() * 0.03);
  if (R() < s.cup * dt * 24) bubble(cf * (0.8 + R() * 1.4), 0.015 + R() * 0.035);
  const m = clamp(s.mill); level('burr', m * 0.75, 0.03); level('grit', m * 0.035 * (1 + s.grind * 0.5), 0.03); if (loops.burr) glide(loops.burr.nodes[0].frequency, 150 + m * 130);
  const p = clamp(s.press); level('mesh', p * 0.1, 0.04); level('squash', p * 0.6, 0.05); if (loops.mesh) glide(loops.mesh.nodes[0].frequency, 500 + p * 700);
  level('sand', s.sand * 0.006);
}
export const sndState = () => (ac ? Object.fromEntries(Object.entries(loops).map(([k, l]) => [k, +l.g.gain.value.toFixed(3)])) : null);
