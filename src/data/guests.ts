// 脚本(scripts.ts)を、画面でたどる会話の形にする。
import type { Expr, GuestId } from '../art/figures';
import { scripts, type Say, type Script } from './scripts';

export type Choice = { label: string; next: string; need?: GuestId; done?: boolean };
export type Node = { expr: Expr; line: string; choices: Choice[]; note?: boolean; finish?: boolean };
export type Guest = Pick<Script, 'name' | 'color' | 'role' | 'note'> & { event: { title: string; need: GuestId }; nodes: Record<string, Node> };

const face = { n: 'normal', s: 'smile', u: 'surprise' } as const;
const node = ([f, line]: Say, choices: Choice[], more: Partial<Node> = {}): Node => ({ expr: face[f], line, choices, ...more });
const back: Choice[] = [{ label: 'ほかの話をする', next: 'start' }];

function build(s: Script): Guest {
  const { event } = s;
  const need = event.need as GuestId;
  const nodes: Record<string, Node> = {
    start: node(s.hello, [
      ...s.topics.map(([label], i) => ({ label, next: `t${i}` })),
      // 手帳に話があるときだけ出る。済んだら消える
      { label: event.ask, next: 'e0', need, done: false },
    ]),
    t0: node(s.topics[0][1], back),
    t1: node(s.topics[1][1], back, { note: true }),
  };
  event.beats.forEach((beat, i) => {
    const last = i === event.beats.length - 1;
    nodes[`e${i}`] = node(beat, last
      ? event.choices.map(([label], c) => ({ label, next: `c${c}` }))
      : [{ label: '……', next: `e${i + 1}` }]);
  });
  event.choices.forEach(([, reply], c) => { nodes[`c${c}`] = node(reply, back, { finish: true }); });
  return { name: s.name, color: s.color, role: s.role, note: s.note, event: { title: event.title, need }, nodes };
}

export const guests = Object.fromEntries(Object.entries(scripts).map(([id, s]) => [id, build(s)])) as Record<GuestId, Guest>;
