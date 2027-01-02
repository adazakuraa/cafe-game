// 客のセリフ。文章は talks/*.txt にあり、ここでは読み取るだけ。書き方は docs/script-format.md。
import type { GuestId } from '../art/figures';

export type Say = [face: 'n' | 's' | 'u', line: string];
/** 会話の一手。say=客、me=店員の返事、fork=返事を選ぶ、order=注文を聞いて淹れる */
export type Beat = { say: Say; note?: boolean } | { me: string } | { fork: [label: string, then: Beat[]][] } | { order: true };
export type Idea = { title: string; text: string };
export type Guest = {
  name: string; color: string; role: string; field: string;
  /** 手帳に残る話、悩みを解く話を持つ客、困りごと、関係のない話への返事、話を待つ間のひと言 */
  note: string; key: GuestId; worry: string; shrug: Say; wait: Say;
  scenes: Record<string, Beat[]>; ideas: Record<string, Idea>;
};

const say = (text: string): Say => [text[0] as Say[0], text.slice(2)];

function beats(lines: string[]): Beat[] {
  const out: Beat[] = [];
  let fork: [string, Beat[]][] | null = null;
  for (const line of lines) {
    const into = fork ? fork[fork.length - 1][1] : out;
    if (line.startsWith('* ')) {
      if (!fork) out.push({ fork: (fork = []) });
      fork.push([line.slice(2), []]);
    } else if (line === '--') fork = null;
    else if (line === '@') into.push({ order: true });
    else if (line === '+') (into[into.length - 1] as { note?: boolean }).note = true;
    else if (line.startsWith('> ')) into.push({ me: line.slice(2) });
    else into.push({ say: say(line) });
  }
  return out;
}

export function parse(files: string[]): Record<string, Guest> {
  const guests: Record<string, Guest> = {};
  for (const block of files.join('\n').split(/^# /m).slice(1)) {
    const [head, ...sections] = block.split(/^== /m);
    const [first, ...fields] = head.trim().split('\n');
    const [id, name, color, role, field] = first.split('|');
    const guest = (guests[id] ??= { scenes: {}, ideas: {} } as Guest);
    if (name) Object.assign(guest, { name, color, role, field });
    for (const line of fields) {
      const at = line.indexOf(' '), value = line.slice(at + 1);
      if (line.startsWith('手帳')) guest.note = value;
      else if (line.startsWith('鍵')) guest.key = value as GuestId;
      else if (line.startsWith('困り')) guest.worry = value;
      else if (line.startsWith('空振り')) guest.shrug = say(value);
      else if (line.startsWith('待ち')) guest.wait = say(value);
    }
    for (const section of sections) {
      const [title, ...lines] = section.trim().split('\n');
      const idea = lines.find((l) => l.startsWith('知 '));
      if (idea) {
        const [t, text] = idea.slice(2).split('|');
        guest.ideas[title] = { title: t, text };
      }
      // 「出来事 霜の夜」の題は、書く人のためのもの
      guest.scenes[title.startsWith('出来事') ? '出来事' : title] = beats(lines.filter((l) => l && l !== idea));
    }
  }
  return guests;
}

const files = import.meta.glob<string>('./talks/*.txt', { query: '?raw', import: 'default', eager: true });
export const guests = parse(Object.values(files));
