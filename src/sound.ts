// 効果音。音の出どころは src/assets/sfx/README.md。
import bell from './assets/sfx/bell.mp3';
import book from './assets/sfx/book.mp3';
import curtain from './assets/sfx/curtain.mp3';
import cup from './assets/sfx/cup.mp3';
import doorClose from './assets/sfx/door-close.mp3';
import doorOpen from './assets/sfx/door-open.mp3';
import sign from './assets/sfx/sign.mp3';
import sit from './assets/sfx/sit.mp3';
import step1 from './assets/sfx/step-1.mp3';
import step2 from './assets/sfx/step-2.mp3';
import lamp from './assets/sfx/switch.mp3';

const files = { bell, book, cup, curtain, doorClose, doorOpen, sign, sit, step1, step2, lamp };
export type SoundId = keyof typeof files;
const volume: Record<SoundId, number> = { bell: 1, book: 0.9, cup: 0.45, curtain: 0.9, doorClose: 0.35, doorOpen: 0.35, sign: 0.9, sit: 0.5, step1: 0.5, step2: 0.5, lamp: 0.5 };

const KEY = 'cafe-sound';
let enabled = true;
try { enabled = localStorage.getItem(KEY) !== 'off'; } catch { /* 保存できない場所では、毎回「あり」から */ }
export const soundOn = () => enabled;
export function setSound(on: boolean): void {
  enabled = on;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* 同上 */ }
}

let context: AudioContext | null = null;
const buffers = new Map<SoundId, AudioBuffer>();

/** 音は画面にふれてからでないと出せない。タイトルで最初に押されたときに呼ぶ */
export async function unlock(): Promise<void> {
  try {
    context ??= new AudioContext();
    void context.resume();
    if (buffers.size) return;
    await Promise.all((Object.keys(files) as SoundId[]).map(async (id) => {
      const url = files[id];
      // 1ファイルにまとめると data: になる。通信なしで読む
      const bytes = url.startsWith('data:')
        ? Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer
        : await (await fetch(url)).arrayBuffer();
      buffers.set(id, await context!.decodeAudioData(bytes));
    }));
  } catch { /* 音が使えない端末では、音なしで進む */ }
}

export function play(id: SoundId, level = 1): void {
  const buffer = buffers.get(id);
  if (!enabled || !context || !buffer) return;
  const source = context.createBufferSource(), gain = context.createGain();
  source.buffer = buffer;
  gain.gain.value = volume[id] * level;
  source.connect(gain).connect(context.destination);
  source.start();
}
