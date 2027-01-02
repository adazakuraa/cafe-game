import './style.css';
import { drawGuest, type GuestId } from './art/figures';
import { createCafe, times, type TimeId } from './scene/cafe';
import { guests } from './data/guests';
import { wrap } from './wrap';
import { createStory, type View } from './story';

const state: { time: TimeId; guest: GuestId; node: string } = { time: 'evening', guest: 'yuno', node: 'start' };
const looks = {
  full: '光と影', sharp: 'ぼけなし', old: '今まで',
};
let look: keyof typeof looks = 'full';
/** 物語の試作と、人物の見本のどちらを出しているか */
/** 文字の見本。利用者が選んだら一つに絞る */
const fonts = { 'BIZ UDPGothic': 'UDゴシック', 'Zen Maru Gothic': '丸ゴシック', 'Klee One': '手書き風', 'Shippori Antique': 'アンチック', 'BIZ UDPMincho': 'UD明朝', DotGothic16: 'ドット' };
let font = 'BIZ UDPGothic';
try { const saved = localStorage.getItem('cafe-font'); if (saved && saved in fonts) font = saved; } catch { /* 保存できない場所では、開いている間だけ覚える */ }
const setFont = (id: string) => {
  font = id;
  document.documentElement.style.setProperty('--font', `'${id}', sans-serif`);
  try { localStorage.setItem('cafe-font', id); } catch { /* 同上 */ }
};
setFont(font);
let mode: 'story' | 'sample' = 'story';
let picked: string[] = [];
let view: View;

const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML = `
  <div class="stage">
    <canvas role="img"></canvas>
    <button type="button" class="toggle sample" aria-expanded="false">見本</button>
    <button type="button" class="toggle pocket" aria-expanded="false">手帳</button>
    <div class="status" hidden></div>
  </div>
  <div class="panel" hidden>
    <div class="switch modes" role="group" aria-label="内容"></div>
    <div class="switch fonts" role="group" aria-label="文字"></div>
    <div class="switch times" role="group" aria-label="時間帯"></div>
    <div class="switch looks" role="group" aria-label="見た目の比較"></div>
    <div class="roster" role="group" aria-label="客"></div>
  </div>
  <div class="panel notebook" hidden>
    <ul class="memo"></ul>
    <button type="button" class="tell" hidden></button>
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

/** 手帳に書いた話(客ごと)と、済んだ出来事。端末に保存できれば続きから。 */
const saved: { notes: GuestId[]; done: GuestId[] } = { notes: [], done: [] };
try {
  Object.assign(saved, JSON.parse(localStorage.getItem('cafe-sample') ?? '{}'));
} catch { /* 保存できない場所では、開いている間だけ覚える */ }
function remember(list: GuestId[], id: GuestId): void {
  if (list.includes(id)) return;
  list.push(id);
  try { localStorage.setItem('cafe-sample', JSON.stringify(saved)); } catch { /* 同上 */ }
}
const ready = (id: GuestId) => !saved.done.includes(id) && saved.notes.includes(guests[id].event.need);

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
  $('.fonts').replaceChildren(...Object.entries(fonts).map(([id, label]) => {
    const b = button(label, id === font, () => { setFont(id); render(); });
    b.style.fontFamily = `'${id}'`;
    return b;
  }));
  $('.modes').replaceChildren(
    button('物語の試作', mode === 'story', () => { mode = 'story'; picked = []; story.refresh(); }),
    button('人物の見本', mode === 'sample', () => { mode = 'sample'; render(); }),
    button('試作を最初から', null, () => { mode = 'story'; closeSheets(); story.restart(); }));
  for (const el of [$<HTMLElement>('.times'), roster]) el.hidden = mode === 'story';
  $<HTMLElement>('.status').hidden = mode !== 'story';
  if (mode === 'story') return renderStory();
  $<HTMLElement>('.tell').hidden = true;
  cafe?.setMap(null);
  const guest = guests[state.guest];
  const node = guest.nodes[state.node];
  cafe?.setTime(state.time);
  cafe?.setLight(look !== 'old', look === 'full');
  cafe?.setGuest(state.guest, node.expr);
  canvas.setAttribute('aria-label', `カフェの店内、${times[state.time].label}。カウンターの向こうに${guest.name}がいる`);

  const name = $<HTMLElement>('.name');
  name.hidden = false;
  name.textContent = guest.name;
  name.style.background = guest.color;
  $('.line').textContent = wrap(node.line);

  $('.times').replaceChildren(...(Object.keys(times) as TimeId[]).map((id) =>
    button(times[id].label, id === state.time, () => { state.time = id; render(); })));
  $('.looks').replaceChildren(...(Object.keys(looks) as (keyof typeof looks)[]).map((id) =>
    button(looks[id], id === look, () => { look = id; render(); })));
  if (node.note) remember(saved.notes, state.guest);
  if (node.finish) remember(saved.done, state.guest);
  for (const b of roster.children) {
    const id = (b as HTMLElement).dataset.id as GuestId;
    b.setAttribute('aria-pressed', String(id === state.guest));
    // 印: いま伝える話がある客と、出来事が済んだ客
    (b as HTMLElement).dataset.mark = saved.done.includes(id) ? '済' : ready(id) ? '話' : '';
  }
  const choices = node.choices.filter((c) => !c.need || ready(state.guest));
  $('.choices').replaceChildren(...choices.map((c) => {
    const b = button(c.label, null, () => { state.node = c.next; render(); });
    if (c.need) b.className = 'told';
    return b;
  }));
  $('.choices').classList.toggle('many', choices.length > 2);
  if (node.note) $('.line').append(Object.assign(document.createElement('small'), { textContent: '手帳に書いた' }));

  $('.memo').replaceChildren(...(saved.notes.length ? saved.notes.map((id) => {
    const li = document.createElement('li');
    li.textContent = guests[id].note;
    return li;
  }) : [Object.assign(document.createElement('li'), { textContent: 'まだ何も書いていない' })]));
}

function renderStory(): void {
  cafe?.setTime(view.time < 15 * 60 ? 'morning' : view.time < 18 * 60 ? 'evening' : 'night', view.time);
  cafe?.setLight(look !== 'old', look === 'full');
  cafe?.setGuest(view.guest, view.expr, !view.empty);
  cafe?.setMap(view.map);
  canvas.setAttribute('aria-label', `カフェの店内。${view.status}`);
  $('.status').textContent = view.status;

  const name = $<HTMLElement>('.name');
  name.hidden = !view.name;
  name.textContent = view.name;
  name.style.background = view.color;
  $('.line').textContent = wrap(view.line);
  if (view.small) $('.line').append(Object.assign(document.createElement('small'), { textContent: view.small }));
  $('.looks').replaceChildren(...(Object.keys(looks) as (keyof typeof looks)[]).map((id) =>
    button(looks[id], id === look, () => { look = id; render(); })));

  $('.choices').replaceChildren(...view.choices.map(([label, run]) => button(label, null, () => { picked = []; run(); })));
  $('.choices').classList.toggle('many', view.choices.length > 2);

  picked = picked.filter((id) => view.notebook.some((n) => n.id === id));
  $('.memo').replaceChildren(...(view.notebook.length ? view.notebook.map((n) => {
    const li = document.createElement('li');
    // 話せる相手がいるときは押して選ぶ。2つまで
    if (view.tell && n.id !== 'original') {
      li.append(button(n.text, picked.includes(n.id), () => {
        picked = picked.includes(n.id) ? picked.filter((x) => x !== n.id) : [...picked, n.id].slice(-2);
        render();
      }));
    } else li.textContent = n.text;
    return li;
  }) : [Object.assign(document.createElement('li'), { textContent: 'まだ何も書いていない' })]));
  const tell = $<HTMLButtonElement>('.tell');
  tell.hidden = !view.tell || !view.notebook.length;
  tell.disabled = !picked.length;
  tell.textContent = picked.length === 2 ? '2つを合わせて話す' : picked.length ? 'この話をする' : '話を選ぶ(2つまで)';
  tell.onclick = () => {
    const chosen = picked;
    picked = [];
    closeSheets();
    view.tell?.(chosen);
  };
}

// 見本の切り替えと手帳。場所を取らないよう重ねて表示し、開くのはどちらか一つ。
const sheets = [['.sample', '.panel:not(.notebook)'], ['.pocket', '.notebook']].map(([b, p]) =>
  [$<HTMLButtonElement>(b), $<HTMLElement>(p)] as const);
function closeSheets(): void {
  for (const [b, p] of sheets) { p.hidden = true; b.setAttribute('aria-expanded', 'false'); }
}
for (const [toggle, panel] of sheets) {
  toggle.addEventListener('click', () => {
    const open = panel.hidden;
    for (const [b, p] of sheets) {
      p.hidden = p !== panel || !open;
      b.setAttribute('aria-expanded', String(!p.hidden));
    }
  });
}

const story = createStory((next) => {
  view = next;
  if (mode === 'story') render();
});
story.start();
