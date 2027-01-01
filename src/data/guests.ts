import type { Expr, GuestId } from '../art/figures';

export type Node = { expr: Expr; line: string; choices: [label: string, next: string][] };
export type Guest = {
  name: string;
  color: string;
  role: string;
  basis: string;
  nodes: Record<string, Node>;
};

const back: [string, string][] = [['はじめに戻る', 'start']];

// 見本の会話。本番の脚本ではない。
export const guests: Record<GuestId, Guest> = {
  yuno: {
    name: 'ユノ',
    color: '#6e2f5c',
    role: '豆を畏れる人',
    basis: '古代ピタゴラス教団の豆の禁忌',
    nodes: {
      start: { expr: 'normal', line: 'お茶を。それと、その焙煎機を私から遠ざけてくださる?', choices: [['豆がお嫌いですか', 'a'], ['黙って遠ざける', 'b']] },
      a: { expr: 'surprise', line: '嫌い? いいえ。畏れているの。豆の中には、まだ生まれていない誰かがいるかもしれないでしょう。', choices: back },
      b: { expr: 'smile', line: '理由を聞かない人は久しぶり。……聞いてもよかったのよ。', choices: back },
    },
  },
  theo: {
    name: 'テオ',
    color: '#47602c',
    role: '植物学の院生',
    basis: '植物分類学と栽培の知識',
    nodes: {
      start: { expr: 'smile', line: 'すみません、この鉢、隣の席に座らせてもいいですか。日が当たるので。', choices: [['何を育てているんですか', 'a'], ['お連れ様にもお水を?', 'b']] },
      a: { expr: 'normal', line: 'コーヒーの苗です。ちなみにコーヒー豆って、豆じゃないんですよ。あれは木の実の中の種で。', choices: back },
      b: { expr: 'surprise', line: 'いいんですか! じゃあ、ぬるめで。この子、熱いのは苦手で。', choices: back },
    },
  },
  bald: {
    name: 'バルド',
    color: '#2c4763',
    role: '時計職人',
    basis: '刹那滅・機会原因論(世界は瞬間ごとに生じる)',
    nodes: {
      start: { expr: 'normal', line: '砂時計は要らんよ。わしの見立てでは、時間は流れておらん。', choices: [['では、時計は何を測るんですか', 'a'], ['お急ぎではないんですね', 'b']] },
      a: { expr: 'surprise', line: 'それよ。世界は一瞬ごとに作り直されとる。時計が測っとるのは、その回数かもしれん。', choices: back },
      b: { expr: 'smile', line: '急ぐ? 次の瞬間のわしは別人だ。遅刻の責任は、あいつに取らせる。', choices: back },
    },
  },
};
