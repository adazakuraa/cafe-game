import './style.css';
import type { GuestId } from './art/figures';
import { createCafe, times, type TimeId } from './scene/cafe';
import { rooms, type RoomId } from './scene/rooms';
import { guests } from './data/guests';

const state: { time: TimeId; guest: GuestId; node: string; room: RoomId; cat: boolean } = { time: 'evening', guest: 'yuno', node: 'start', room: 'window', cat: false };

const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML = `
  <header class="picker">
    <div class="switch plans" role="group" aria-label="店内の候補"></div>
    <div class="switch times" role="group" aria-label="時間帯(見本の切り替え)"></div>
  </header>
  <div class="stage">
    <canvas role="img"></canvas>
  </div>
  <div class="talk">
    <div class="switch tabs" role="group" aria-label="客(見本の切り替え)"></div>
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
  cafe?.setTime(state.time);
  cafe?.setRoom(state.room);
  cafe?.setCat(state.cat);
  cafe?.setGuest(state.guest, node.expr);
  canvas.setAttribute('aria-label', `カフェの店内、${times[state.time].label}。カウンターの向こうに${guest.name}がいる`);

  const name = $<HTMLElement>('.name');
  name.textContent = guest.name;
  name.style.background = guest.color;
  $('.line').textContent = node.line;

  $('.times').replaceChildren(...(Object.keys(times) as TimeId[]).map((id) =>
    button(times[id].label, id === state.time, () => { state.time = id; render(); })));
  $('.plans').replaceChildren(
    ...(Object.keys(rooms) as RoomId[]).map((id) => button(rooms[id].label, id === state.room, () => { state.room = id; render(); })),
    button('猫', state.cat, () => { state.cat = !state.cat; render(); }));
  $('.tabs').replaceChildren(...(Object.keys(guests) as GuestId[]).map((id) =>
    button(guests[id].name, id === state.guest, () => { state.guest = id; state.node = 'start'; render(); })));
  $('.choices').replaceChildren(...node.choices.map(([label, next]) =>
    button(label, null, () => { state.node = next; render(); })));
}

render();
