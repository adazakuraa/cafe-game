import './style.css';
import { drawGuest, type GuestId } from './art/figures';
import { createCafe, times, type TimeId } from './scene/cafe';
import { guests } from './data/guests';
import { createStory, type View } from './story';
import { coming, going, opening, waitingFor } from './data/story';
import { play } from './sound';
import { createCurtain, createTitle } from './title';

const state: { time: TimeId; guest: GuestId; node: string } = { time: 'evening', guest: 'yuno', node: 'start' };
const looks = {
  full: '光と影', sharp: 'ぼけなし', old: '今まで',
};
let look: keyof typeof looks = 'full';
/** 物語の試作と、人物の見本のどちらを出しているか */
let mode: 'story' | 'sample' = 'story';
let picked: string[] = [];
let view: View | undefined;

const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML = `
  <div class="stage">
    <canvas role="img"></canvas>
    <button type="button" class="toggle sample" aria-expanded="false">見本</button>
    <button type="button" class="toggle pocket" aria-expanded="false">手帳</button>
    <div class="status" hidden></div>
    <div class="plate" aria-hidden="true" hidden><span></span><span></span></div>
  </div>
  <div class="panel" hidden>
    <div class="switch modes" role="group" aria-label="内容"></div>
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
  $('.modes').replaceChildren(
    button('物語の試作', mode === 'story', () => { mode = 'story'; picked = []; settle(); story.refresh(); }),
    button('人物の見本', mode === 'sample', () => { mode = 'sample'; settle(); render(); }),
    button('試作を最初から', null, () => { mode = 'story'; closeSheets(); settle(); story.restart(); }),
    button('タイトルへ', null, () => { closeSheets(); void curtain(() => { settle(); mode = 'story'; title.open(); }); }));
  for (const el of [$<HTMLElement>('.times'), roster]) el.hidden = mode === 'story';
  $<HTMLElement>('.status').hidden = mode !== 'story';
  if (mode === 'story') return renderStory();
  $<HTMLElement>('.tell').hidden = true;
  cafe?.setMap(null);
  cafe?.lights(true, true);
  cafe?.curtains(true, true);
  const guest = guests[state.guest];
  const node = guest.nodes[state.node];
  cafe?.setTime(state.time);
  cafe?.setLight(look !== 'old', look === 'full');
  cafe?.setGuest(state.guest, node.expr);
  canvas.setAttribute('aria-label', `カフェの店内、${times[state.time].label}。カウンターの向こうに${guest.name}がいる`);

  $<HTMLElement>('.box').hidden = false;
  const name = $<HTMLElement>('.name');
  name.hidden = false;
  name.textContent = guest.name;
  name.style.background = guest.color;
  $('.line').textContent = node.line;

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

const wait = (ms: number) => new Promise<void>((done) => { const id = setTimeout(done, ms); hurry.push(() => { clearTimeout(id); done(); }); });
/** 待ち時間を飛ばすための一覧。画面にふれると全部すぐ終わる */
let hurry: (() => void)[] = [];
let seated: GuestId | null = null;
let lit = false;
/** 出入りの途中か。数字は、途中で別の場面に移ったことを知るため */
let busy = false, turn = 0;
/** 開店の支度が済み、次に札を返すところか */
let opens = false;

/** 途中の動きをやめて、今の場面に落ち着かせる */
function settle(): void {
  turn += 1;
  busy = false;
  hurry.splice(0).forEach((f) => f());
  cafe?.skip();
  cafe?.door(false);
  $<HTMLElement>('.plate').hidden = true;
  seated = null;
  lit = false;
  opens = false;
}

/** 客の足音と腰かける音 */
const steps = { step: (n: number) => play(n % 2 ? 'step2' : 'step1', 0.6 + n * 0.1), sit: () => play('sit') };
const stepsAway = { step: (n: number) => play(n % 2 ? 'step2' : 'step1', 1 - n * 0.12), sit: () => {} };

/** 会話欄を一行だけにする(選択肢は出さない) */
function narrate(line: string): void {
  $<HTMLElement>('.name').hidden = true;
  $<HTMLElement>('.box').hidden = !line;
  $('.line').textContent = line;
  $('.choices').replaceChildren();
}

/** 次の場面へ。灯り、札、客の出入りの動きを済ませてから会話を出す */
async function present(next: View): Promise<void> {
  const mine = ++turn;
  const gone = () => mine !== turn;
  const who = next.empty ? null : next.guest;
  const plate = $<HTMLElement>('.plate');
  busy = true;
  closeSheets();
  if (seated && seated !== who) {
    narrate(going);
    await (cafe?.leave(stepsAway) ?? wait(300));
    if (gone()) return;
    cafe?.door(true); play('doorOpen', 0.7); play('bell', 0.55);
    await wait(650);
    if (gone()) return;
    cafe?.door(false); play('doorClose', 0.7);
    seated = null;
    await wait(500);
    if (gone()) return;
  }
  if (next.phase === 'dark') {
    const dark = () => { setScene(next); cafe?.setGuest(next.guest, 'normal', false); cafe?.lights(false, true); cafe?.curtains(false); lit = false; };
    if (lit) await curtain(() => { if (!gone()) { dark(); narrate(''); } });
    else dark();
  } else if (!lit) {
    lit = true;
    cafe?.lights(true, next.phase !== 'sign');
    if (next.phase === 'sign') {
      narrate('');
      play('lamp');
      await wait(650);
      if (gone()) return;
      play('curtain');
      cafe?.curtains(true);
      await wait(1400);
    } else cafe?.curtains(true, true);
  }
  if (gone()) return;
  const justOpened = opens && next.phase !== 'sign';
  opens = next.phase === 'sign';
  if (justOpened) {
    // 札を見せる → 返す → 「営業中」をしばらく見せる → 静かな店で客を待つ
    narrate('');
    plate.className = 'plate';
    plate.hidden = false;
    await wait(1000);
    if (gone()) return;
    play('sign');
    plate.classList.add('open');
    await wait(900);
    if (gone()) return;
    narrate(opening.opened);
    play('bell', 0.35);
    plate.classList.add('shine');
    await wait(2200);
    if (gone()) return;
    plate.classList.add('away');
    await wait(400);
    if (gone()) return;
    plate.hidden = true;
    await wait(1800);
    if (gone()) return;
  }
  if (who && seated !== who) {
    cafe?.prepare(who);
    setScene(next);
    narrate(waitingFor);
    await wait(900);
    if (gone()) return;
    narrate(coming);
    cafe?.door(true); play('doorOpen'); play('bell');
    await wait(450);
    if (gone()) return;
    setTimeout(() => { if (!gone()) { cafe?.door(false); play('doorClose', 0.6); } }, 1100);
    await cafe?.enter(steps);
    if (gone()) return;
    await wait(250);
    if (gone()) return;
    cafe?.serve(); play('cup');
    await wait(350);
    if (gone()) return;
  }
  seated = who;
  busy = false;
  hurry = [];
  render();
}

/** 時刻、天気、壁の地図 */
function setScene(v: View): void {
  cafe?.setTime(v.time < 15 * 60 ? 'morning' : v.time < 18 * 60 ? 'evening' : 'night', v.time);
  cafe?.setMap(v.map);
  $('.status').textContent = v.status;
}

function renderStory(): void {
  if (!view || busy) return;
  setScene(view);
  cafe?.setLight(look !== 'old', look === 'full');
  cafe?.setGuest(view.guest, view.expr, !view.empty);
  canvas.setAttribute('aria-label', `カフェの店内。${view.status}`);

  $<HTMLElement>('.box').hidden = false;
  const name = $<HTMLElement>('.name');
  name.hidden = !view.name;
  name.textContent = view.name;
  name.style.background = view.color;
  $('.line').textContent = view.line;
  if (view.small) $('.line').append(Object.assign(document.createElement('small'), { textContent: view.small }));
  $('.looks').replaceChildren(...(Object.keys(looks) as (keyof typeof looks)[]).map((id) =>
    button(looks[id], id === look, () => { look = id; render(); })));

  $('.choices').replaceChildren(...view.choices.map(([label, run]) => button(label, null, () => { picked = []; run(); })));
  $('.choices').classList.toggle('many', view.choices.length > 2);

  const { notebook } = view;
  picked = picked.filter((id) => notebook.some((n) => n.id === id));
  $('.memo').replaceChildren(...(view.notebook.length ? view.notebook.map((n) => {
    const li = document.createElement('li');
    // 話せる相手がいるときは押して選ぶ。2つまで
    if (view!.tell && n.id !== 'original') {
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
    view?.tell?.(chosen);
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
  if (mode === 'story') void present(next);
});
const curtain = createCurtain(app);
const title = createTitle(app, curtain, {
  hasSave: story.hasSave,
  start: (fresh) => { settle(); if (fresh) story.restart(); else story.start(); },
});
[...$('.plate').children].forEach((side, i) => { side.textContent = opening.plate[i]; });
cafe?.setLight(true, true);
cafe?.lights(false, true);
cafe?.curtains(false);

// 出入りの途中で画面にふれると、すぐ次へ進む
app.addEventListener('pointerdown', (e) => {
  if (!busy || title.isOpen() || (e.target as Element).closest('button')) return;
  hurry.splice(0).forEach((f) => f());
  cafe?.skip();
});
