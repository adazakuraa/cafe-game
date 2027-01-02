// 物語の試作の進行。一日の時間、客の出入り、手帳、歴史の変化。
import type { Expr, GuestId } from './art/figures';
import { guests } from './data/guests';
import { scripts, type Say } from './data/scripts';
import * as text from './data/story';
import { orders, pours, type Order } from './data/orders';

type Saved = {
  day: number; time: number; queue: string[]; guest: string | null;
  notes: string[]; heard: string[]; done: string[];
  outcome: text.Outcome | null; met: boolean; visited: boolean; reported: boolean; served: boolean; count: number;
};

export type View = {
  guest: GuestId; expr: Expr; name: string; color: string; line: string; small?: string;
  choices: [label: string, run: () => void, strong?: boolean][];
  notebook: { id: string; text: string }[];
  tell: ((ids: string[]) => void) | null;
  status: string; time: number; map: text.Outcome | null; empty?: boolean;
  /** 注文を聞いて、まだ出していない間は false */
  cup?: boolean;
  /** 店の支度。dark=灯りをつける前、sign=開店の前、closing=閉店の前、closed=最後の日の閉店後 */
  phase?: 'dark' | 'sign' | 'closing' | 'closed';
  /** 朝になる前の暗い画面に出す文 */
  note?: { text: string; hint: string };
};

/** 閉店の確認用の版(`vite build --mode closing`)。最後の客が帰る直前から始まり、記録は本編と分ける */
const TEST = import.meta.env.MODE === 'closing';
const KEY = TEST ? 'cafe-story-closing' : 'cafe-story';
const fresh = (): Saved => ({
  day: 0, time: text.OPEN, queue: [...text.days[0]], guest: null, notes: [], heard: [], done: [], outcome: null, met: false, visited: false, reported: false, served: false, count: 0,
  ...(TEST ? { time: text.CLOSE - 30, queue: [], guest: 'yuno', met: true, visited: true } : {}),
});
const clock = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
/** 時間を進める。閉店時刻は越えない */
const pass = (s: { time: number }, minutes: number) => { s.time = Math.min(s.time + minutes, text.CLOSE); };
const faces = { n: 'normal', s: 'smile', u: 'surprise' } as const;

/** brew は淹れる画面。星の数(描けない端末では null)を返す */
export function createStory(show: (view: View) => void, brew: (order: Order & { id: string; name: string }) => Promise<number | null>) {
  let s = fresh();
  if (!TEST) try { s = { ...s, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* 保存できない場所では、開いている間だけ覚える */ }
  let last: View;

  /** 続きから始められるのは、客と客の間と、客が座った場面 */
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 同上 */ } };

  const noteText = (id: string) => id === 'merged' ? text.keys.find((k) => k.merged)!.merged! : id === 'original' ? text.original : scripts[id].note;
  const learn = (id: string) => { if (!s.notes.includes(id)) s.notes.push(id); };

  function say(who: string, [f, line]: Say, choices: View['choices'], more: Partial<View> = {}): void {
    const person = who === 'inami' ? text.inami : scripts[who];
    last = {
      guest: who as GuestId, expr: faces[f], name: person.name, color: person.color, line, choices,
      notebook: s.notes.map((id) => ({ id, text: noteText(id) })), tell: null,
      status: `${s.day + 1}日目　${clock(s.time)}`, time: s.time, map: s.reported ? s.outcome ?? 'none' : null,
      ...more,
    };
    show(last);
  }

  /** 何行かを順に話してから、then へ */
  function lines(who: string, list: Say[], then: () => void): void {
    const [head, ...rest] = list;
    say(who, head, [['……', () => (rest.length ? lines(who, rest, then) : then())]]);
  }

  function next(): void {
    s.guest = null;
    const pending = s.day < 2 ? !s.outcome && !s.visited : !s.reported;
    // 地図の老人は昼過ぎに来る。ほかに客がいなくなったときと、その日の最後の席になるときも来る
    if (s.count >= text.PER_DAY) s.guest = null;
    else if (pending && (s.time >= 13 * 60 || !s.queue.length || s.count >= text.PER_DAY - 1)) s.guest = 'inami';
    else if (s.time < text.CLOSE && s.queue.length) s.guest = s.queue.shift()!;
    if (!s.guest) return close();
    pass(s, 30);
    s.count += 1;
    s.served = false;
    save();
    arrive();
  }

  /** 開店の支度。客はこのあとに来る */
  function opening(note?: View['note']): void {
    const scene = { name: '', empty: true };
    const first = text.days[s.day][0];
    say(first, ['n', ''], [[text.opening.light, () => {
      say(first, ['n', ''], [[text.opening.open, next]], { ...scene, phase: 'sign' });
    }]], { ...scene, phase: 'dark', note });
  }

  function arrive(): void {
    const who = s.guest!;
    if (who === 'inami') return s.served ? visit() : pour(who, ['n', text.inami.ask], visit);
    const changed = s.day === 2 && (who === 'noboru' || who === 'hal');
    const hello = changed ? text.after[who as 'noboru' | 'hal'][s.outcome ?? 'none'] : scripts[who].hello;
    if (s.served) serve(who, hello);
    else if (orders[who]) take(who, hello);
    else pour(who, hello, () => serve(who, pours[who].thanks!));
  }

  /** 淹れる画面のない客。出すまでカップは無い */
  function pour(who: string, hello: Say, then: () => void): void {
    say(who, hello, [[pours[who].give, () => { s.served = true; save(); then(); }]], { cup: false });
  }

  /** 注文を聞いて淹れる。出来は出したあとのひと言に出る。話の進み方は変わらない */
  function take(who: string, hello: Say): void {
    const order = orders[who], waiting = { cup: false };
    say(who, hello, [[text.order.ask, () => say(who, order.ask, [[text.order.make, () => {
      void brew({ ...order, id: who, name: scripts[who].name }).then((stars) => {
        s.served = true;
        save();
        serve(who, stars === null ? ['n', text.order.plain] : order.reply[stars >= 3 ? 0 : stars === 2 ? 1 : 2]);
      });
    }]], waiting)]], waiting);
  }

  /** いつもの客との場面 */
  function serve(who: string, line: Say, more: Partial<View> = {}): void {
    const script = scripts[who];
    const choices: View['choices'] = [];
    script.topics.forEach(([label, reply], i) => {
      if (s.heard.includes(`${who}${i}`) || s.time >= text.CLOSE) return; // 閉店時刻には話し込めない
      choices.push([label, () => {
        s.heard.push(`${who}${i}`);
        pass(s, 40);
        if (i === 1) learn(who);
        serve(who, reply, i === 1 ? { small: '手帳に書いた' } : {});
      }]);
    });
    choices.push(['お会計', next]);
    say(who, line, choices, { tell: (ids) => tell(who, ids), ...more });
  }

  function tell(who: string, ids: string[]): void {
    const need = guests[who as GuestId].event.need;
    pass(s, 20);
    if (ids.length === 1 && ids[0] === need && !s.done.includes(who)) {
      const { beats, choices } = scripts[who].event;
      s.done.push(who);
      pass(s, 30);
      const [head, ...rest] = [...beats].reverse();
      lines(who, rest.reverse(), () => say(who, head, choices.map(([label, reply]) => [label, () => serve(who, reply)])));
    } else serve(who, ['n', text.shrug[who]]);
  }

  function visit(): void {
    if (s.day === 2) {
      const outcome = s.outcome ?? 'none';
      return lines('inami', text.report[outcome], () => {
        s.reported = true;
        learn('original');
        say('inami', ['s', 'では、達者で。'], [['壁に地図を掛ける', next]], { small: '手帳に「もとの歴史」を書き足した' });
      });
    }
    s.visited = true;
    const ask = () => say('inami', text.askFuture.line, text.askFuture.choices.map(([label, reply]) => [label, () => say('inami', reply, [['……', () => wait(text.waiting)]])]));
    if (!s.met) {
      s.met = true;
      lines('inami', text.meet, ask);
    } else wait(text.again);
  }

  function wait(line: Say): void {
    say('inami', line, [[s.day === 0 ? 'また今度' : '道中お気をつけて', () => {
      say('inami', s.day === 0 ? text.leaveUnasked : text.lastLeave, [['お会計', next]]);
    }]], {
      tell: (ids) => {
        const key = text.keys.find((k) => k.notes.length === ids.length && k.notes.every((n) => ids.includes(n)));
        if (!key) { pass(s, 10); return wait(text.unmoved); }
        s.outcome = key.outcome;
        pass(s, 40);
        if (key.merged) learn('merged');
        lines('inami', key.replies, () => say('inami', ['s', '……腹が決まりました。行ってまいります。'], [['見送る', next]]));
      },
    });
  }

  function close(): void {
    save();
    const scene = { name: '', empty: true, status: `${s.day + 1}日目　${clock(text.CLOSE)}`, time: text.CLOSE };
    say(text.days[s.day][0], ['n', ''], [[text.closing.button, closed]], { ...scene, phase: 'closing' });
  }

  function closed(): void {
    if (s.day >= text.days.length - 1) {
      say(text.days[s.day][0], ['n', text.closing.last], [[text.closing.restart, restart]], { name: '', empty: true, status: `${s.day + 1}日目　閉店`, time: text.CLOSE, phase: 'closed' });
      return;
    }
    const page = text.handwriting[s.day];
    s.day += 1; s.time = text.OPEN; s.queue = [...text.days[s.day]]; s.visited = false; s.count = 0;
    save();
    opening({ text: page, hint: text.closing.wake });
  }

  const start = () => (s.guest ? arrive() : s.time === text.OPEN ? opening() : next());

  function restart(): void {
    s = fresh();
    try { localStorage.removeItem(KEY); } catch { /* 同上 */ }
    start();
  }

  return {
    hasSave: () => { if (TEST) return false; try { return localStorage.getItem(KEY) !== null; } catch { return false; } },
    start,
    restart,
  };
}
