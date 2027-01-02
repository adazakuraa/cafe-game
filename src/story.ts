// 物語の進行。一日の時間、客の出入り、仲良くなる段階、手帳、歴史の変化。
import type { Expr, GuestId } from './art/figures';
import { guests, type Beat, type Say } from './data/talks';
import * as text from './data/story';
import { orders, type Order } from './data/orders';

type Saved = {
  day: number; time: number; count: number; guest: string | null; served: boolean;
  /** 常連の顔ぶれと、それぞれ何段階目まで話したか、最後に来た日 */
  circle: string[]; stage: Record<string, number>; seen: Record<string, number>;
  /** 出来事で選んだ返事(0か1) */
  event: Record<string, number>;
  notes: string[]; ideas: string[]; worries: string[];
  /** 済んだ相談と化学反応、地図の話をした客 */
  done: string[];
  inami: { visits: number; day: number }; outcome: text.Outcome | null; reported: boolean;
};

export type Memo = { id: string; kind: keyof typeof text.ui.groups; text: string; more?: string };
export type View = {
  guest: GuestId; expr: Expr; name: string; color: string; line: string; small?: string;
  choices: [label: string, run: () => void, strong?: boolean][];
  notebook: Memo[];
  tell: ((ids: string[]) => void) | null;
  status: string; time: number; map: text.Outcome | null; empty?: boolean;
  /** 注文を聞いて、まだ出していない間は false */
  cup?: boolean;
  /** 店の支度。dark=灯りをつける前、sign=開店の前、closing=閉店の前、closed=話がすべて終わった日の閉店後 */
  phase?: 'dark' | 'sign' | 'closing' | 'closed';
  /** 朝になる前の暗い画面に出す文 */
  note?: { text: string; hint: string };
};

/** 来るたびに進む話。WAIT では悩みを解く話を待ち、解けたら次に「その後」を話す */
const SCENES = ['1', '2', '話1', '3'];
const WAIT = SCENES.length, DONE = WAIT + 1;

/** 閉店の確認用の版(`vite build --mode closing`)。最後の客が帰る直前から始まり、記録は本編と分ける */
const TEST = import.meta.env.MODE === 'closing';
const KEY = TEST ? 'cafe-talks-closing' : 'cafe-talks';
const fresh = (): Saved => ({
  day: 0, time: text.OPEN, count: 0, guest: null, served: false,
  circle: [...text.visits.start], stage: {}, seen: {}, event: {}, notes: [], ideas: [], worries: [], done: [],
  inami: { visits: 0, day: 0 }, outcome: null, reported: false,
  ...(TEST ? { time: text.CLOSE - 30, count: text.PER_DAY, guest: 'hal', served: true, stage: { hal: WAIT } } : {}),
});
const clock = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
/** 時間を進める。閉店時刻は越えない */
const pass = (s: { time: number }, minutes: number) => { s.time = Math.min(s.time + minutes, text.CLOSE); };
const faces = { n: 'normal', s: 'smile', u: 'surprise' } as const;

/** brew は淹れる画面。星の数(描けない端末では null)を返す */
export function createStory(show: (view: View) => void, brew: (order: Order & { id: string; name: string }) => Promise<number | null>, random: () => number = Math.random) {
  let s = fresh();
  if (!TEST) try { s = { ...s, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* 保存できない場所では、開いている間だけ覚える */ }
  let last: View | undefined;
  /** 帰るときに記録する変化。途中でやめたら、その客との場面を初めからやり直す */
  let onLeave: (() => void)[] = [];

  /** 続きから始められるのは、客と客の間と、客が座った場面 */
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 同上 */ } };
  const add = (list: string[], id: string) => { if (!list.includes(id)) list.push(id); };
  const stage = (who: string) => s.stage[who] ?? 0;
  /** 「theo.1」→ テオの深い話の1つ目 */
  const idea = (id: string) => { const [who, n] = id.split('.'); return guests[who].ideas[`話${n}`]; };
  const reaction = (who: string) => Object.keys(guests[who].scenes).find((k) => k.startsWith('反応 '));

  function notebook(): Memo[] {
    return [
      ...s.worries.map((who): Memo => ({ id: `?${who}`, kind: 'worry', text: guests[who].worry })),
      ...s.notes.map((id): Memo => ({ id, kind: 'talk', text: id === 'merged' ? text.keys.find((k) => k.merged)!.merged! : id === 'original' ? text.original : guests[id].note })),
      ...s.ideas.map((id): Memo => ({ id, kind: 'idea', text: `${idea(id).title}(${guests[id.split('.')[0]].name})`, more: idea(id).text })),
      ...s.circle.filter((who) => stage(who) > 1).map((who): Memo => ({ id: `@${who}`, kind: 'people', text: `${guests[who].name}　${guests[who].role}。${guests[who].field}` })),
    ];
  }

  function say(who: string, [f, line]: Say, choices: View['choices'], more: Partial<View> = {}): void {
    const person = who === 'inami' ? text.inami : guests[who];
    last = {
      guest: who as GuestId, expr: faces[f], name: person.name, color: person.color, line, choices,
      notebook: notebook(), tell: null, cup: s.served,
      status: `${s.day + 1}日目　${clock(s.time)}`, time: s.time, map: s.reported ? s.outcome ?? 'none' : null,
      ...more,
    };
    show(last);
  }

  /** 会話を順に進め、最後の一行で end を出す。line が無ければ、いま出ている一行に続ける */
  function play(who: string, line: Say | null, rest: Beat[], end: (line: Say, small?: string) => void, small?: string): void {
    const at: Say = line ?? (last ? [last.expr === 'smile' ? 's' : last.expr === 'surprise' ? 'u' : 'n', last.line] : ['n', '']);
    const [next, ...after] = rest;
    if (!next) return end(at, small);
    const go = (beats: Beat[]) => {
      const [b, ...others] = beats;
      if (!b) end(at);
      else if ('order' in b) s.served ? go(others) : take(who, (l) => play(who, l, others, end));
      else if ('say' in b) {
        if (b.note) add(s.notes, who);
        play(who, b.say, others, end, b.note ? text.ui.wrote : undefined);
      } else play(who, at, beats, end);
    };
    if (!line && !('me' in next)) return go(rest); // 場面の始まり
    const choices: View['choices'] = 'me' in next ? [[next.me, () => go(after)]]
      : 'fork' in next ? next.fork.map(([label, then], i) => [label, () => { picked = i; go([...then, ...after]); }])
        : ['order' in next && !s.served ? [text.order.ask, () => go(rest)] : [text.ui.more, () => go(rest)]];
    say(who, at, choices, { small });
  }
  /** 直前に選んだ返事 */
  let picked = 0;

  /** 注文を聞いて淹れる。出来は出したあとのひと言に出る。話の進み方は変わらない */
  function take(who: string, then: (line: Say) => void): void {
    const order = orders[who], known = who === 'inami' ? s.inami.visits > 0 : stage(who) > 0;
    say(who, known ? order.again! : order.ask, [[text.order.make, () => {
      void brew({ ...order, id: who, name: who === 'inami' ? text.inami.name : guests[who].name }).then((stars) => {
        s.served = true;
        save();
        then(stars === null ? ['n', text.order.plain] : stars >= 3 ? (known ? order.good! : order.reply[0]) : order.reply[stars === 2 ? 1 : 2]);
      });
    }]]);
  }

  // ---- 客の来方 ----

  /** その客に会うと、いま話が動くか。くじの当たりやすさに使う */
  function weight(who: string): number {
    const at = stage(who), friend = at >= text.visits.friend;
    const { key, scenes } = guests[who], react = reaction(who);
    const asked = friend && s.worries.some((w) => guests[w].key === who && scenes[`相談 ${w}`] && !s.done.includes(`相談 ${w}`));
    let w = at < WAIT ? 3 : at > WAIT ? 0.1 : who in s.event ? 3 : s.notes.includes(key) ? 4 : 0.3;
    if (asked) w = Math.max(w, 4);
    if (friend && react && s.ideas.includes(react.slice(3)) && !s.done.includes(react)) w = Math.max(w, 1);
    return s.seen[who] === s.day - 1 ? w * 0.25 : w;
  }

  function draw(): string {
    if (!s.day && !s.count) return text.visits.first;
    const pool = s.circle.filter((who) => s.seen[who] !== s.day);
    let at = random() * pool.reduce((sum, who) => sum + weight(who), 0);
    return pool.find((who) => (at -= weight(who)) < 0) ?? pool[0];
  }

  /** 仲良くなった客が出るたびに、新しい客を1人迎える。いまの常連の悩みに効く人を先に */
  function welcome(): void {
    const rest = Object.keys(guests).filter((who) => !s.circle.includes(who));
    const wanted = rest.filter((who) => s.circle.some((c) => guests[c].key === who));
    const from = wanted.length ? wanted : rest;
    if (from.length) s.circle.push(from[Math.floor(random() * from.length)]);
  }

  /** 地図の人が来る日か。話がそろう前や、来たばかりの日には来ない */
  function inamiDue(): boolean {
    if (s.reported || !s.count) return false;
    const { from, gap, back } = text.visits.inami;
    if (!s.inami.visits) return s.day >= from && text.keys.some((k) => k.notes.every((n) => s.notes.includes(n)));
    return s.day >= s.inami.day + (s.outcome ? back : gap);
  }

  function next(): void {
    onLeave.splice(0).forEach((f) => f());
    s.guest = null;
    if (s.count >= text.PER_DAY || s.time >= text.CLOSE) return close();
    s.guest = inamiDue() ? 'inami' : draw();
    s.seen[s.guest] = s.day;
    pass(s, 30);
    s.count += 1;
    s.served = false;
    save();
    arrive();
  }

  /** 開店の支度。客はこのあとに来る */
  function opening(note?: View['note']): void {
    const scene = { name: '', empty: true, cup: undefined };
    say('hal', ['n', ''], [[text.opening.light, () => {
      say('hal', ['n', ''], [[text.opening.open, next]], { ...scene, phase: 'sign' });
    }]], { ...scene, phase: 'dark', note });
  }

  // ---- いつもの客 ----

  function arrive(): void {
    const who = s.guest!;
    onLeave = [];
    picked = 0;
    if (who === 'inami') return inami();
    const at = stage(who), { scenes, wait } = guests[who];
    if (at < WAIT) {
      return play(who, null, scenes[SCENES[at]], (line, small) => {
        if (at === 2) { add(s.ideas, `${who}.1`); small = text.ui.idea.replace('{t}', guests[who].ideas['話1'].title); }
        if (at === 3) { add(s.worries, who); small = text.ui.worry; }
        onLeave.push(() => { s.stage[who] = at + 1; if (at === 3) welcome(); });
        menu(who, line, small);
      });
    }
    if (at === WAIT && who in s.event) {
      return play(who, null, [...scenes[s.event[who] ? 'その後B' : 'その後A'], ...scenes['話2']], (line) => {
        add(s.ideas, `${who}.2`);
        onLeave.push(() => { s.stage[who] = DONE; });
        menu(who, line, text.ui.idea.replace('{t}', guests[who].ideas['話2'].title));
      });
    }
    play(who, null, at === WAIT ? [{ order: true }, { say: wait }] : [{ order: true }], (line) => menu(who, line));
  }

  /** 話が一区切りついたところ。手帳の話をするか、会計にする */
  function menu(who: string, line: Say, small?: string): void {
    const map = s.reported && !s.done.includes(`地図 ${who}`) && (who === 'noboru' || who === 'hal') ? text.after[who][s.outcome ?? 'none'] : null;
    const bill: View['choices'][0] = [text.ui.bill, () => { pass(s, 110); next(); }];
    say(who, line, map ? [[text.ui.more, () => { add(s.done, `地図 ${who}`); menu(who, map); }]] : [bill], {
      small, tell: !map && stage(who) >= text.visits.friend ? (ids) => tell(who, ids) : null,
    });
  }

  function tell(who: string, ids: string[]): void {
    const { scenes, key, shrug } = guests[who];
    const done = (line: Say, small?: string) => menu(who, line, small);
    pass(s, 20);
    for (const id of ids) {
      // 悩みを解く話
      if (id === key && s.worries.includes(who)) {
        return play(who, null, scenes['出来事'], (line) => {
          s.event[who] = picked;
          s.worries = s.worries.filter((w) => w !== who);
          onLeave.push(() => { s.stage[who] = WAIT; });
          menu(who, line);
        });
      }
      // ほかの客の困りごとを、詳しい人に相談する
      const ask = `相談 ${id.slice(1)}`;
      if (id[0] === '?' && scenes[ask]) {
        return play(who, null, scenes[ask], (line) => {
          add(s.done, ask);
          add(s.notes, who);
          menu(who, line, text.ui.wrote);
        });
      }
      // 別の客の考え方を聞いて、話がふくらむ
      const react = `反応 ${id}`;
      if (scenes[react]) return play(who, null, scenes[react], (line) => { add(s.done, react); done(line); });
    }
    done(shrug);
  }

  // ---- 地図の人(イナミ) ----

  function inami(): void {
    const end: [string, () => void] = [text.ui.bill, () => { pass(s, 110); next(); }];
    const beats = (list: Say[]): Beat[] => list.map((l) => ({ say: l }));
    const first = !s.inami.visits;
    onLeave.push(() => { s.inami.visits += 1; s.inami.day = s.day; });
    if (s.outcome) {
      return play('inami', null, [{ order: true }, ...beats(text.report[s.outcome])], (line) => say('inami', line, [[text.ui.more, () => {
        s.reported = true;
        add(s.notes, 'original');
        say('inami', text.farewell, [[text.hang, () => { pass(s, 110); next(); }]], { small: text.wroteOriginal });
      }]]));
    }
    if (first) {
      const { line, choices } = text.askFuture;
      const fork: Beat = { fork: choices.map(([label, reply]) => [label, [{ say: reply }]]) };
      return play('inami', null, [{ say: text.meet[0] }, { order: true }, ...beats([...text.meet.slice(1), line]), fork, { me: text.later }, { say: text.leaveUnasked }], (l) => say('inami', l, [end]));
    }
    play('inami', null, [{ say: text.again }, { order: true }, { say: text.waiting }], wait);

    function wait(line: Say): void {
      say('inami', line, [[text.seeOff, () => {
        // 二度たずねて何も聞けなければ、もとの歴史のまま歩き出す
        if (s.inami.visits > 1) s.outcome = 'none';
        say('inami', text.lastLeave, [end]);
      }]], {
        tell: (ids) => {
          const key = text.keys.find((k) => k.notes.length === ids.length && k.notes.every((n) => ids.includes(n)));
          pass(s, 20);
          if (!key) return wait(text.unmoved);
          if (key.merged) add(s.notes, 'merged');
          s.outcome = key.outcome;
          play('inami', null, [{ say: key.replies[0] }, ...beats(key.replies.slice(1)), { say: text.decided }], (l) => say('inami', l, [[text.sendOff, end[1]]]));
        },
      });
    }
  }

  // ---- 閉店 ----

  function close(): void {
    save();
    const scene = { name: '', empty: true, cup: undefined, status: `${s.day + 1}日目　${clock(text.CLOSE)}`, time: text.CLOSE };
    say('hal', ['n', ''], [[text.closing.button, closed]], { ...scene, phase: 'closing' });
  }

  function closed(): void {
    if (TEST || (s.reported && Object.keys(guests).every((who) => stage(who) === DONE))) {
      say('hal', ['n', text.closing.last], [[text.closing.restart, restart]], { name: '', empty: true, cup: undefined, status: `${s.day + 1}日目　閉店`, time: text.CLOSE, phase: 'closed' });
      return;
    }
    const page = text.handwriting[s.day];
    s.day += 1; s.time = text.OPEN; s.count = 0;
    save();
    opening(page ? { text: page, hint: text.closing.wake } : undefined);
  }

  const start = () => (s.guest ? arrive() : !s.count ? opening() : next());

  function restart(): void {
    s = fresh();
    try { localStorage.removeItem(KEY); } catch { /* 同上 */ }
    start();
  }

  return {
    hasSave: () => { if (TEST) return false; try { return localStorage.getItem(KEY) !== null; } catch { return false; } },
    start,
    restart,
    /** 確認用。いまの記録 */
    state: () => s,
  };
}
