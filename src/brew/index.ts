// 淹れる画面を店内の上に重ねる。描く側(WebGL)は、最初に淹れるときに読み込む。
import './brew.css';
import type { Order } from '../data/orders';

let layer: HTMLElement | undefined;

/** 星の数を返す。淹れずに出したとき、この端末で描けないときは null */
export async function brew(host: HTMLElement, order: Order & { id: string; name: string }): Promise<number | null> {
  if (!layer) {
    layer = Object.assign(document.createElement('div'), { className: 'brew', hidden: true });
    layer.innerHTML = `
      <div class="order"><canvas id="face" width="48" height="48" aria-hidden="true"></canvas><div id="words"></div></div>
      <div class="hands"><canvas class="v" id="gl" aria-hidden="true"></canvas><canvas class="v" id="c" width="768" height="896" aria-label="カウンターの手元"></canvas><div id="card" hidden></div></div>
      <p id="hint" aria-live="polite"></p>
      <div id="controls"></div>
      <p id="memo"></p>`;
    host.append(layer);
  }
  layer.hidden = false;
  try {
    const { run } = await import('./hand-main.js');
    return await run(order);
  } catch (error) {
    console.error(error);
    return null;
  } finally {
    layer.hidden = true;
  }
}
