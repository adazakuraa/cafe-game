import './style.css';
import { wrap } from './wrap';
import type { GuestId } from './art/figures';
import { createCafe } from './scene/cafe';
import { createStory, type Memo, type View } from './story';
import { coming, going, opening, ui, waitingFor } from './data/story';
import { play } from './sound';
import { createCurtain, createTitle } from './title';
import { brew } from './brew';

let picked: string[] = [];
let view: View | undefined;

const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML = `
  <div class="stage">
    <canvas role="img"></canvas>
    <button type="button" class="toggle pocket" aria-expanded="false">手帳</button>
    <div class="status"></div>
    <div class="plate" aria-hidden="true" hidden><span></span><span></span></div>
  </div>
  <div class="panel notebook" hidden>
    <div class="memo"></div>
    <button type="button" class="tell" hidden></button>
    <button type="button" class="home">タイトルへ</button>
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

const wait = (ms: number) => new Promise<void>((done) => { const id = setTimeout(done, ms); hurry.push(() => { clearTimeout(id); done(); }); });
/** 待ち時間を飛ばすための一覧。画面にふれると全部すぐ終わる */
let hurry: (() => void)[] = [];
let seated: GuestId | null = null;
let lit = false;
/** 出入りの途中か。数字は、途中で別の場面に移ったことを知るため */
let busy = false, turn = 0;
/** 開店の支度が済み、次に札を返すところか */
let opens = false;
/** 閉店の前で、次に札を戻すところか */
let closes = false;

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
  closes = false;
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
  const justClosed = closes && next.phase !== 'closing';
  closes = next.phase === 'closing';
  const dark = () => { setScene(next); cafe?.setGuest(next.guest, 'normal', false); cafe?.lights(false, true); cafe?.curtains(false, true); lit = false; };
  if (justClosed) {
    // 札を「準備中」に返して、暗転する。明けると次の日の朝
    narrate('');
    plate.className = 'plate open';
    plate.hidden = false;
    await wait(900);
    if (gone()) return;
    play('sign');
    plate.classList.remove('open');
    await wait(1600);
    if (gone()) return;
    await curtain(() => { if (!gone()) { plate.hidden = true; dark(); } }, next.note);
  } else if (next.phase === 'dark') {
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
    // 札を見せる → 返す → ひと言 → 札を下げて、静かな店で客を待つ
    narrate('');
    plate.className = 'plate';
    plate.hidden = false;
    await wait(900);
    if (gone()) return;
    play('sign');
    plate.classList.add('open');
    await wait(900);
    if (gone()) return;
    narrate(opening.opened);
    await wait(2200);
    if (gone()) return;
    narrate(waitingFor);
    plate.classList.add('away');
    await wait(400);
    if (gone()) return;
    plate.hidden = true;
    await wait(1200);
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
    if (next.cup !== false) { cafe?.serve(); play('cup'); }
    await wait(350);
    if (gone()) return;
  }
  seated = who;
  busy = false;
  hurry = [];
  renderStory();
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
  cafe?.setGuest(view.guest, view.expr, !view.empty);
  if (view.cup === false) cafe?.serve(false);
  canvas.setAttribute('aria-label', `カフェの店内。${view.status}`);

  const name = $<HTMLElement>('.name');
  name.hidden = !view.name;
  name.textContent = view.name;
  name.style.background = view.color;
  $('.line').textContent = wrap(view.line);
  $<HTMLElement>('.box').hidden = !view.line;
  if (view.small) $('.line').append(Object.assign(document.createElement('small'), { textContent: view.small }));
  const choices = view.choices.map(([label, run]) => button(label, null, () => { picked = []; run(); }));
  if (view.tell && view.notebook.some((n) => n.kind !== 'people')) choices.unshift(button(ui.notebook, null, () => pocket.click()));
  $('.choices').replaceChildren(...choices);
  $('.choices').classList.toggle('many', choices.length > 2);

  const { notebook } = view;
  picked = picked.filter((id) => notebook.some((n) => n.id === id));
  const groups = (Object.keys(ui.groups) as Memo['kind'][]).map((kind) => [kind, notebook.filter((n) => n.kind === kind).reverse()] as const).filter(([, list]) => list.length);
  $('.memo').replaceChildren(...(groups.length ? groups.flatMap(([kind, list]) => {
    const ul = document.createElement('ul');
    ul.append(...list.map((n) => {
      const li = document.createElement('li');
      // 話せる相手がいるときは押して選ぶ。2つまで
      if (view!.tell && kind !== 'people' && n.id !== 'original') {
        li.append(button(n.text, picked.includes(n.id), () => {
          picked = picked.includes(n.id) ? picked.filter((x) => x !== n.id) : [...picked, n.id].slice(-2);
          renderStory();
        }));
      } else li.textContent = n.text;
      if (n.more) li.append(Object.assign(document.createElement('small'), { textContent: n.more }));
      return li;
    }));
    return [Object.assign(document.createElement('h2'), { textContent: ui.groups[kind] }), ul];
  }) : [Object.assign(document.createElement('p'), { textContent: 'まだ何も書いていない' })]));
  const tell = $<HTMLButtonElement>('.tell');
  tell.hidden = !view.tell || !notebook.some((n) => n.kind !== 'people');
  tell.disabled = !picked.length;
  tell.textContent = picked.length === 2 ? '2つを合わせて話す' : picked.length ? 'この話をする' : '話を選ぶ(2つまで)';
  tell.onclick = () => {
    const chosen = picked;
    picked = [];
    closeSheets();
    view?.tell?.(chosen);
  };
}

// 手帳。場所を取らないよう重ねて表示する
const pocket = $<HTMLButtonElement>('.pocket'), notebook = $<HTMLElement>('.notebook');
function closeSheets(): void {
  notebook.hidden = true;
  pocket.setAttribute('aria-expanded', 'false');
}
pocket.addEventListener('click', () => {
  notebook.hidden = !notebook.hidden;
  pocket.setAttribute('aria-expanded', String(!notebook.hidden));
});
$('.home').addEventListener('click', () => { closeSheets(); void curtain(() => { settle(); title.open(); }); });

const story = createStory((next) => {
  // 出したばかりの一杯は、置く音をつける
  const served = view?.cup === false && next.cup !== false;
  view = next;
  void present(next);
  if (served) play('cup');
}, async (order) => {
  cafe?.pause(true);
  try { return await brew(app, order); } finally { cafe?.pause(false); }
});
const curtain = createCurtain(app);
const title = createTitle(app, curtain, {
  hasSave: story.hasSave,
  start: (fresh) => { settle(); if (fresh) story.restart(); else story.start(); },
});
[...$('.plate').children].forEach((side, i) => { side.textContent = opening.plate[i]; });
cafe?.setLight(true, true);
cafe?.lights(false, true);
cafe?.curtains(false, true);

// 出入りの途中で画面にふれると、すぐ次へ進む
app.addEventListener('pointerdown', (e) => {
  if (!busy || title.isOpen() || (e.target as Element).closest('button')) return;
  hurry.splice(0).forEach((f) => f());
  cafe?.skip();
});
