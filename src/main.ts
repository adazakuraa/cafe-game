import './style.css';
import { figures, type GuestId } from './art/figures';
import { back, front, times, type TimeId } from './art/scene';
import { guests } from './data/guests';

const state: { time: TimeId; guest: GuestId; node: string } = { time: 'evening', guest: 'yuno', node: 'start' };

const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML = `
  <div class="stage">
    <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMax slice" role="img">
      ${back()}
      <g transform="translate(75 170)"><g class="guest"></g></g>
      ${front()}
      <rect class="tint" width="390" height="560"/>
      <radialGradient id="lamp"><stop offset="0" stop-color="#ffd68c" stop-opacity=".55"/><stop offset=".65" stop-color="#ffd68c" stop-opacity="0"/></radialGradient>
      <circle class="glow" cx="318" cy="118" r="125" fill="url(#lamp)"/>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter>
      <rect class="grain" width="390" height="560" filter="url(#grain)"/>
    </svg>
    <div class="switch times" role="group" aria-label="時間帯(見本の切り替え)"></div>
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

function render(): void {
  const time = times[state.time];
  const guest = guests[state.guest];
  const node = guest.nodes[state.node];
  const svg = $<SVGSVGElement>('svg');
  const vars: Record<string, string> = {
    '--sky-top': time.skyTop, '--sky-low': time.skyLow, '--town': time.town, '--lights': time.lights,
    '--orb': time.orb, '--orb-x': `${time.orbX}px`, '--orb-y': `${time.orbY}px`,
    '--tint': time.tint, '--tint-opacity': String(time.tintOpacity), '--glow': String(time.glow),
    '--rain': time.rain ? '.7' : '0',
  };
  for (const [key, value] of Object.entries(vars)) svg.style.setProperty(key, value);
  svg.setAttribute('aria-label', `カフェの店内、${time.label}。カウンターの向こうに${guest.name}がいる`);
  $('.guest').innerHTML = figures[state.guest](node.expr);

  const name = $<HTMLElement>('.name');
  name.textContent = guest.name;
  name.style.background = guest.color;
  $('.line').textContent = node.line;

  $('.times').replaceChildren(...(Object.keys(times) as TimeId[]).map((id) =>
    button(times[id].label, id === state.time, () => { state.time = id; render(); })));
  $('.tabs').replaceChildren(...(Object.keys(guests) as GuestId[]).map((id) =>
    button(guests[id].name, id === state.guest, () => { state.guest = id; state.node = 'start'; render(); })));
  $('.choices').replaceChildren(...node.choices.map(([label, next]) =>
    button(label, null, () => { state.node = next; render(); })));
}

render();
