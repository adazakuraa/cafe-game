// 客の注文と、出した一杯へのひと言。ここに無い客(お茶や水の客、地図の人)には淹れる画面を出さない。
import type { Say } from './scripts';

/** menu と好みは src/data/brew.js の ORDERS と同じ形。reply は [★★★, ★★, それより下] */
export type Order = {
  menu: 'plain' | 'aulait' | 'wiener' | 'turk' | 'lever';
  ask: Say; o: string;
  bean?: number; grind?: number; temp?: number; time?: number; milk?: number; sugar?: number; amt?: number;
  reply: [Say, Say, Say];
};

export const orders: Record<string, Order> = {
  theo: {
    menu: 'aulait', o: 'カフェオレを半々で。牛乳に負けない濃さがいいです。', bean: 2, grind: 2, temp: 0, time: 2, milk: 0.5,
    ask: ['n', 'カフェオレを半々で。牛乳に負けない濃さがいいです。'],
    reply: [['s', 'あ、おいしい。ちゃんと種の味がします。'], ['n', 'いいですね。鉢を見ながら飲みます。'], ['u', '……思ってたのと、ちょっと違うかも。いや、飲みますけど。']],
  },
  shiori: {
    menu: 'turk', o: '砂で沸かすやつ、ある? 砂糖は一杯で。', sugar: 1,
    ask: ['n', '砂で沸かすやつ、ある? 砂糖は一杯で。'],
    reply: [['s', 'これこれ。底の粉で占うとこもあるんだって。'], ['n', 'うん、飲める飲める。帳面に丸つけとく。'], ['u', 'んー? 前に飲んだのと違う。']],
  },
  aria: {
    menu: 'wiener', o: 'クリームをのせたの。下は苦くて重いのがいい。', bean: 2, grind: 2, temp: 0, time: 2,
    ask: ['n', 'クリームをのせたの。下は苦くて重いのがいい。'],
    reply: [['s', 'ふふ。これは鼻歌が出るわ。'], ['n', 'ありがと。あったまる。'], ['n', 'まあ、喉は通るわよ。']],
  },
  hal: {
    menu: 'plain', o: '重くて苦いのを頼むよ。', bean: 2, grind: 2, temp: 0, time: 2,
    ask: ['n', '重くて苦いのを頼むよ。坑内あがりは、いつもそれでね。'],
    reply: [['s', 'おお、これだ。腹にずしっと来る。'], ['n', 'うん、いいよ。ごちそうさん。'], ['u', 'こりゃまた、ずいぶん違うのが来たな。']],
  },
  kai: {
    menu: 'plain', o: '軽くて酸っぱいのを。', bean: 0, grind: 0, temp: 2, time: 0,
    ask: ['n', '軽くて酸っぱいほうで。早く出るやつがいいです。'],
    reply: [['s', '注文どおりだ。手戻りなしですね。'], ['n', '大丈夫です。飲めます。'], ['u', 'これ、仕様が伝わってないかもしれません。']],
  },
  mina: {
    menu: 'aulait', o: '牛乳の多いカフェオレを。やさしい味で。', bean: 1, grind: 1, temp: 1, time: 1, milk: 0.68,
    ask: ['n', '牛乳の多いカフェオレをお願いします。味はやさしめで。'],
    reply: [['s', 'ああ、ほっとする。これで夕飯の支度まで持ちます。'], ['n', 'おいしいです。少し座っていけそう。'], ['n', 'あら……。いえ、いただきます。']],
  },
  yoshio: {
    menu: 'plain', o: 'ほんとに普通ので。', bean: 1, grind: 1, temp: 1, time: 1,
    ask: ['n', 'ほんとに普通のでいいんで。豆も何も、真ん中で。'],
    reply: [['s', '普通だ。よかった、ほんとに普通だ。'], ['n', 'はい、普通……だと思います。'], ['u', 'あの、これは普通じゃないですよね?']],
  },
  noboru: {
    menu: 'lever', o: 'アイスにコーヒーをかけたのを。量はほどほどで。', amt: 1,
    ask: ['n', 'アイスにコーヒーをかけたの、できます? 量はほどほどで。'],
    reply: [['s', 'うわ、これは添乗中には食べられないやつだ。'], ['n', 'いただきます。溶ける前に。'], ['n', '……旅先でも、こういう日はあります。']],
  },
};

/** 淹れる画面のない客。こちらで出すまで、目の前にカップは無い。thanks が無い客は、そのまま自分の話を始める */
export const pours: Record<string, { give: string; thanks?: Say }> = {
  tokiwa: { give: 'お茶を出す', thanks: ['s', 'や、これはありがたい。では、お話の続きを。'] },
  yuno: { give: 'お茶を出す', thanks: ['s', 'ありがとう。……葉っぱなら、こわくないの。'] },
  riku: { give: 'お水を出す', thanks: ['s', 'ありがとうございます。生き返ります。'] },
  inami: { give: '珈琲を出す' },
};
