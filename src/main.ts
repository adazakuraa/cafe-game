import './style.css';
import type { GuestId } from './art/figures';
import { createCafe, times, type TimeId } from './scene/cafe';
import { guests } from './data/guests';
import { streets, type StreetId } from './art/street';
import { lamps, type LampId } from './scene/lamps';

const state: { time: TimeId; street: StreetId; lamp: LampId; guest: GuestId; node: string } = { time: 'evening', street: 'brick', lamp: 'milk', guest: 'yuno', node: 'start' };
let hidden = false;

const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML = `
  <div class="stage">
    <canvas role="img"></canvas>
    <button type="button" class="toggle" aria-expanded="false">見本</button>
  </div>
  <div class="panel" hidden>
    <div class="switch times" role="group" aria-label="時間帯"></div>
    <div class="switch views" role="group" aria-label="窓の外の候補"></div>
    <div class="switch lamps" role="group" aria-label="灯りの候補"></div>
    <div class="switch tabs" role="group" aria-label="客"></div>
  </div>
  <div class="talk">
    <div class="box" aria-live="polite"><div class="name"></div><p class="line"></p></div>
    <div class="choices"></div>
  </div>`;

const $ = <T extends Element>(selector: string) => app.querySelector<T>(selector)!;

function button(label: string, pressed: boolean | null, onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  if (pressed !== null) b.setAttribute('aria-pressed', String(pressed));
  b.addEventListener('click', onClick);
  return b;
}

const canvas = $<HTMLCanvasElement>('canvas');
let cafe: ReturnType<typeof createCafe> | null = null;
try {
  cafe = createCafe(canvas);
} catch {
  canvas.replaceWith(Object.assign(document.createElement('p'), { className: 'nogl', textContent: 'この端末では店内を表示できません(WebGLが必要です)。' }));
}

function render(): void {
  const guest = guests[state.guest];
  const node = guest.nodes[state.node];
  cafe?.setTime(state.time, state.street, state.lamp);
  cafe?.setGuest(state.guest, node.expr);
  cafe?.showGuest(!hidden);
  canvas.setAttribute('aria-label', `カフェの店内、${times[state.time].label}。カウンターの向こうに${guest.name}がいる`);

  const name = $<HTMLElement>('.name');
  name.textContent = guest.name;
  name.style.background = guest.color;
  $('.line').textContent = node.line;

  $('.times').replaceChildren(...(Object.keys(times) as TimeId[]).map((id) =>
    button(times[id].label, id === state.time, () => { state.time = id; render(); })));
  $('.views').replaceChildren(...(Object.keys(streets) as StreetId[]).map((id) =>
    button(streets[id], id === state.street, () => { state.street = id; render(); })),
    button('客を隠す', hidden, () => { hidden = !hidden; render(); }));
  $('.lamps').replaceChildren(...(Object.keys(lamps) as LampId[]).map((id) =>
    button(lamps[id], id === state.lamp, () => { state.lamp = id; render(); })));
  $('.tabs').replaceChildren(...(Object.keys(guests) as GuestId[]).map((id) =>
    button(guests[id].name, id === state.guest, () => { state.guest = id; state.node = 'start'; render(); })));
  $('.choices').replaceChildren(...node.choices.map(([label, next]) =>
    button(label, null, () => { state.node = next; render(); })));
}

// 見本の切り替え。本番の画面には出さないので、場所を取らないよう重ねて表示する。
const toggle = $<HTMLButtonElement>('.toggle');
toggle.addEventListener('click', () => {
  const panel = $<HTMLElement>('.panel');
  panel.hidden = !panel.hidden;
  toggle.setAttribute('aria-expanded', String(!panel.hidden));
});

render();
