// タイトル画面。手帳の表紙。絵はいつも同じで、記録があるときだけ「つづきから」が加わる。
import cover from './assets/cover.webp';
import { title as text } from './data/title';
import { play, setSound, soundOn, unlock } from './sound';

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** 画面を暗くして、その間に中身を入れ替える */
export function createCurtain(app: HTMLElement) {
  const black = Object.assign(document.createElement('div'), { className: 'black' });
  app.append(black);
  /** note があれば暗い画面に出し、ふれるまで待つ */
  return async (change: () => void, note?: { text: string; hint: string }) => {
    black.classList.add('on');
    await wait(600);
    change();
    if (note) {
      const page = Object.assign(document.createElement('button'), { type: 'button', textContent: note.text });
      page.append(Object.assign(document.createElement('small'), { textContent: note.hint }));
      black.append(page);
      await new Promise<void>((done) => page.addEventListener('click', () => done(), { once: true }));
      page.remove();
    } else await wait(350);
    black.classList.remove('on');
  };
}

export function createTitle(app: HTMLElement, curtain: ReturnType<typeof createCurtain>, hooks: { hasSave: () => boolean; start: (fresh: boolean) => void }) {
  const root = document.createElement('div');
  root.className = 'title';
  const [a, b, c] = text.large;
  root.innerHTML = `
    <img src="${cover}" alt="">
    <div class="cover">
      <h1 aria-label="${text.small}${text.large.join('')}"><small>${text.small}</small><span>${a}<i>${b}</i>${c}</span></h1>
      <nav></nav>
    </div>
    <dialog></dialog>`;
  app.append(root);
  const nav = root.querySelector('nav')!, dialog = root.querySelector('dialog')!;
  let leaving = false;

  const button = (label: string, run: () => void, className = '') => {
    const el = Object.assign(document.createElement('button'), { type: 'button', textContent: label, className });
    el.addEventListener('click', run);
    return el;
  };

  async function leave(fresh: boolean): Promise<void> {
    if (leaving) return;
    leaving = true;
    dialog.close();
    await Promise.race([unlock(), wait(400)]);
    play('book');
    await curtain(() => { root.hidden = true; hooks.start(fresh); });
    leaving = false;
  }

  function settings(): void {
    const row = document.createElement('div');
    row.className = 'switch';
    const draw = () => row.replaceChildren(...[true, false].map((on) => {
      const el = button(on ? text.on : text.off, async () => { setSound(on); draw(); await unlock(); play('bell'); });
      el.setAttribute('aria-pressed', String(soundOn() === on));
      return el;
    }));
    draw();
    dialog.replaceChildren(Object.assign(document.createElement('p'), { textContent: text.sound }), row, button(text.close, () => dialog.close()));
    dialog.showModal();
  }

  function again(): void {
    dialog.replaceChildren(Object.assign(document.createElement('p'), { textContent: text.erase }), button(text.eraseYes, () => void leave(true)), button(text.cancel, () => dialog.close()));
    dialog.showModal();
  }

  function open(): void {
    const row = document.createElement('div');
    if (hooks.hasSave()) row.append(button(text.again, again));
    row.append(button(text.settings, settings));
    nav.replaceChildren(hooks.hasSave() ? button(text.resume, () => void leave(false), 'first') : button(text.start, () => void leave(true), 'first'), row);
    root.hidden = false;
  }
  open();
  return { open, isOpen: () => !root.hidden };
}
