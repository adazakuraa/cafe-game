/* メニューと注文と文章。正解は bean 0浅 1中 2深 / grind 0粗 1中 2細 / temp 0熱 1中 2ぬるい / time 0短 1中 2長。
   line はコーヒーを注ぐ目安の高さ、milk は牛乳の割合 */
export const MENUS = {
  plain: { name: 'プレーン', line: 0.8, memo: '' },
  aulait: { name: 'カフェオレ', line: 0.8, memo: '牛乳に負けない → 深煎りを細かく・熱く・長く / やさしい → どれも真ん中', serve: '画面の左を下へなぞると牛乳、右をなぞるとコーヒー。上の目盛りの金色の印まで、それぞれ注ぐ', fin: '牛乳' },
  wiener: { name: 'ウインナー', line: 0.66, memo: 'クリームは外から内へ、円を描くように', serve: '画面を下へなぞって注ぐ。クリームの分をあけて、「いまだ」で指をはなす', fin: 'クリーム' },
  royal: { name: 'ロワイヤル', line: 0.72, memo: 'ブランデーは角砂糖にしみるだけ。飴色になったら沈める', serve: '画面を下へなぞって注ぐ。「いまだ」で指をはなす', fin: '炎' },
  turk: { name: 'トルコ', line: 0.8, memo: '粉と砂糖は先に入れる。泡はあふれる寸前で引き上げ、3回。注ぐときは細く' },
  lever: { name: 'アフォガート', line: 0.8, memo: '粉を固めると湯がゆっくり通り、濃く出る。量は客の好みで' },
};
/* プレスを使わない2つの文章 */
export const RIG = {
  turk: {
    items: ['粉', '砂糖', '水'], sugar: ['砂糖なし', '砂糖 1杯', '砂糖 2杯'], first: '粉が先', full: 'もう十分甘い', early: 'まだ早い', soon: '少し早い', just: '寸前!', over: 'ふきこぼれ', foam: '泡', now: 'はなす!', hold: '押して砂に埋める', left: '残った泡', keep: '泡', lost: '泡が割れた', enough: 'いまだ', tip: '↓ ゆっくり傾ける',
    rows: { sugar: '甘さ', boil: '沸かし', froth: '泡' },
    say: { sweet: { bald: '甘い。今日は苦いままがよかった。', yuno: '甘すぎるわ。', theo: 'ちょっと甘すぎます。' }, bitter: { bald: '苦いな。', yuno: '砂糖は一杯と言ったのに。', theo: 'にがっ。砂糖、入ってますか。' }, boil: { bald: 'ふきこぼしたか。香りまで逃げたな。', yuno: '沸かし方が荒いわ。', theo: 'なんだか粉っぽいです。' }, froth: { bald: '泡が消えておる。', yuno: '泡のないトルココーヒーなんて。', theo: '泡、なくなっちゃいましたね。' } },
  },
  lever: {
    powder: 'コーヒーの粉', force: '押す力', press: '長押しで、粉をぎゅっと固める', now: 'はなす!', soft: 'ゆるい', hard: '固めすぎ', pull: '↓ レバーを引く', amt: ['濃く少し', 'ふつう', 'たっぷり'], amount: 'コーヒーの量', cover: 'かかった所', tip: 'なぞって、アイスにかける', all: '全体', miss: 'かけ残し',
    rows: { tamp: '固め方', amt: '量', cover: 'かけ方' },
    say: { much: { bald: 'アイスが泳いでおる。', yuno: '少しでよかったのに。溶けてしまうわ。', theo: 'コーヒー、多いですね。' }, less: { bald: '少ないな。', yuno: 'もう少し欲しかったわ。', theo: 'もっとコーヒーがかかってるのがよかったです。' }, tamp: { bald: '粉の固め方が甘いな。味がばらけておる。', yuno: '粉の固め方が雑だわ。', theo: 'ちょっと、えぐいかも。' }, cover: { bald: '片側だけ苦い。', yuno: '半分は、ただのアイスよ。', theo: 'こっち側、かかってないですね。' } },
  },
};
export const ORDERS = [
  { menu: 'plain', id: 'bald', o: '雨の日みたいに、重くて苦いのを。', bean: 2, grind: 2, temp: 0, time: 2 },
  { menu: 'plain', id: 'theo', o: '目の覚める、酸味のあるやつを。軽めで。', bean: 0, grind: 0, temp: 2, time: 0 },
  { menu: 'plain', id: 'yuno', o: 'どこにも寄らない、真ん中の一杯を。', bean: 1, grind: 1, temp: 1, time: 1 },
  { menu: 'plain', id: 'bald', o: '苦いのは要るが、重いのは困る。', bean: 2, grind: 0, temp: 0, time: 0 },
  { menu: 'plain', id: 'theo', o: '果物みたいな酸味を、重たく濃く。', bean: 0, grind: 2, temp: 2, time: 2 },
  { menu: 'aulait', id: 'theo', o: 'カフェオレを半々で。牛乳に負けない濃さがいいです。', bean: 2, grind: 2, temp: 0, time: 2, milk: 0.5 },
  { menu: 'aulait', id: 'yuno', o: '牛乳たっぷりのカフェオレを。やさしい味にして。', bean: 1, grind: 1, temp: 1, time: 1, milk: 0.68 },
  { menu: 'wiener', id: 'yuno', o: 'クリームを蓋みたいに乗せて。下は苦くて重たいのを。', bean: 2, grind: 2, temp: 0, time: 2 },
  { menu: 'wiener', id: 'theo', o: 'ふわふわのクリームのを。コーヒーは苦くて軽めで。', bean: 2, grind: 0, temp: 0, time: 0 },
  { menu: 'royal', id: 'bald', o: '灯を落としてくれ。青い炎と、苦くて重い一杯を。', bean: 2, grind: 2, temp: 0, time: 2 },
  { menu: 'royal', id: 'yuno', o: '火を見せて。コーヒーは真ん中でいいわ。', bean: 1, grind: 1, temp: 1, time: 1 },
  { menu: 'turk', id: 'bald', o: '砂で沸かしたのを。砂糖は要らん。', sugar: 0 },
  { menu: 'turk', id: 'yuno', o: 'トルコのを。お砂糖は一杯だけ。', sugar: 1 },
  { menu: 'turk', id: 'theo', o: '砂のコーヒー、うんと甘くしてください。', sugar: 2 },
  { menu: 'lever', id: 'yuno', o: 'アイスに、濃いのをほんの少しだけかけて。', amt: 0 },
  { menu: 'lever', id: 'bald', o: 'アイスとコーヒーを、ほどよく。', amt: 1 },
  { menu: 'lever', id: 'theo', o: 'アイスが溺れるくらい、コーヒーたっぷりで。', amt: 2 },
];
export const WHO = { bald: 'バルド', theo: 'テオ', yuno: 'ユノ' };
/* 仕上げが外れたときの一言。[足りない, 行きすぎ] */
export const FIN_SAY = {
  aulait: { theo: ['牛乳、もうちょっと欲しかったです。', '牛乳がかなり多いですね。'], yuno: ['牛乳たっぷりと言ったのに。', 'これではほとんど牛乳よ。'] },
  wiener: { yuno: ['蓋に穴があいているわ。', '盛りすぎよ。埋もれてしまうわ。'], theo: ['クリーム、すき間がありますね。', 'わっ、クリームの山ですね。'] },
  royal: { bald: ['砂糖がまだ白いな。', '焦げておる。炎に見とれたか。'], yuno: ['もっと火を見ていたかったわ。', '焦げ臭いわ。'] },
};
export const HINT_FIN = {
  tmix: '粉を入れ、好みの数だけ砂糖をタッチ。最後に水をタッチすると火にかける',
  sand: '押さえると砂に埋まる。下へなぞるほど深く、早く沸く。泡が金色まで盛り上がったら指をはなす',
  tpour: '下へなぞって小さなカップへ。急ぐと泡が割れる。「いまだ」で指をはなす',
  tamp: '機械で濃く淹れるため、粉を押し固める。長押しして、金色の所で指をはなす',
  pull: '下へなぞってレバーを引くと、コーヒーが出る。量が金色になったら指をはなす',
  drizzle: '淹れたコーヒーをアイスにかける。指でなぞって、全体にまんべんなく',
  cream: 'マグの上を押さえたまま、円を描いてクリームを絞る。全体を覆ったら指をはなす',
  brandy: '角砂糖を長押しして、ブランデーをしみこませる。金色で指をはなす',
  flame: '砂糖が飴色になったら、沈める',
};
