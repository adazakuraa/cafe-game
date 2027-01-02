import './style.css';
import { drawGuest, type GuestId } from './art/figures';
import { createCafe, times, type TimeId } from './scene/cafe';
import { guests } from './data/guests';

const state: { time: TimeId; guest: GuestId; node: string } = { time: 'evening', guest: 'yuno', node: 'start' };
const looks = {
  full: '光と影', sharp: 'ぼけなし', old: '今まで',
};
let look: keyof typeof looks = 'full';

const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML = `
  <div class="stage">
    <canvas role="img"></canvas>
    <button type="button" class="toggle" aria-expanded="false">見本</button>
  </div>
  <div class="panel" hidden>
    <div class="switch times" role="group" aria-label="時間帯"></div>
    <div class="switch looks" role="group" aria-label="見た目の比較"></div>
    <div class="roster" role="group" aria-label="客"></div>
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

/** 客の一覧。顔を押すと、その客がカウンターに座る。 */
const ids: GuestId[] = ['yuno', 'theo', 'bald', ...(Object.keys(guests) as GuestId[]).filter((id) => !['yuno', 'theo', 'bald'].includes(id))];
const roster = $<HTMLElement>('.roster');
roster.replaceChildren(...ids.map((id) => {
  const b = button('', false, () => { state.guest = id; state.node = 'start'; render(); });
  b.dataset.id = id;
  const portrait = document.createElement('canvas');
  portrait.width = 72;
  portrait.height = 80;
  portrait.getContext('2d')!.drawImage(drawGuest(id, 'normal'), 12, 0, 72, 80, 0, 0, 72, 80);
  const label = document.createElement('span');
  label.textContent = guests[id].name;
  b.append(portrait, label);
  return b;
}));

function render(): void {
  const guest = guests[state.guest];
  const node = guest.nodes[state.node];
  cafe?.setTime(state.time);
  cafe?.setLight(look !== 'old', look === 'full');
  cafe?.setGuest(state.guest, node.expr);
  canvas.setAttribute('aria-label', `カフェの店内、${times[state.time].label}。カウンターの向こうに${guest.name}がいる`);

  const name = $<HTMLElement>('.name');
  name.textContent = guest.name;
  name.style.background = guest.color;
  $('.line').textContent = node.line;

  $('.times').replaceChildren(...(Object.keys(times) as TimeId[]).map((id) =>
    button(times[id].label, id === state.time, () => { state.time = id; render(); })));
  $('.looks').replaceChildren(...(Object.keys(looks) as (keyof typeof looks)[]).map((id) =>
    button(looks[id], id === look, () => { look = id; render(); })));
  for (const b of roster.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.id === state.guest));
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
