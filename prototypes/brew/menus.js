/* メニューと注文と文章。正解は bean 0浅 1中 2深 / grind 0粗 1中 2細 / temp 0熱 1中 2ぬるい / time 0短 1中 2長。
   line はコーヒーを注ぐ線の高さ、milk は牛乳の割合 */
export const MENUS = {
  plain: { name: 'プレーン', line: 0.8, memo: '' },
  aulait: { name: 'カフェオレ', line: 0.8, memo: '牛乳に負けない → 深煎りを細かく・熱く・長く / やさしい → どれも真ん中', serve: '下へなぞると、コーヒーと牛乳がいっしょに出る。左に寄せると牛乳、右に寄せるとコーヒーが増える。青い線で指をはなす', fin: '割合' },
  wiener: { name: 'ウインナー', line: 0.66, memo: 'クリームは外から内へ、円を描くように', serve: '画面を下へなぞって注ぐ。クリームの分をあけて、青い線まで', fin: 'クリーム' },
  ice: { name: 'アイス', line: 0.8, memo: '氷が溶けるぶん、濃さは客の言葉どおりに', serve: '画面を下へなぞって、氷の上に一気に注ぐ。青い線まで', fin: '冷え' },
  royal: { name: 'ロワイヤル', line: 0.72, memo: 'ブランデーは角砂糖にしみるだけ。飴色になったら沈める', serve: '画面を下へなぞって注ぐ。青い線まで', fin: '炎' },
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
  { menu: 'ice', id: 'theo', o: 'キンと冷えたのを。苦くて重いのがいいです。', bean: 2, grind: 2, temp: 0, time: 2 },
  { menu: 'ice', id: 'bald', o: '冷たいのを。酸味があって、軽いものがよい。', bean: 0, grind: 0, temp: 2, time: 0 },
  { menu: 'royal', id: 'bald', o: '灯を落としてくれ。青い炎と、苦くて重い一杯を。', bean: 2, grind: 2, temp: 0, time: 2 },
  { menu: 'royal', id: 'yuno', o: '火を見せて。コーヒーは真ん中でいいわ。', bean: 1, grind: 1, temp: 1, time: 1 },
];
export const WHO = { bald: 'バルド', theo: 'テオ', yuno: 'ユノ' };
/* 仕上げが外れたときの一言。[足りない, 行きすぎ] */
export const FIN_SAY = {
  aulait: { theo: ['牛乳、もうちょっと欲しかったです。', '牛乳がかなり多いですね。'], yuno: ['牛乳たっぷりと言ったのに。', 'これではほとんど牛乳よ。'] },
  wiener: { yuno: ['蓋に穴があいているわ。', '盛りすぎよ。埋もれてしまうわ。'], theo: ['クリーム、すき間がありますね。', 'わっ、クリームの山ですね。'] },
  ice: { theo: ['あれ、まだぬるいです。', '氷が溶けて、薄くなってますね。'], bald: ['ぬるいな。', '水の味がする。混ぜすぎだ。'] },
  royal: { bald: ['砂糖がまだ白いな。', '焦げておる。炎に見とれたか。'], yuno: ['もっと火を見ていたかったわ。', '焦げ臭いわ。'] },
};
export const HINT_FIN = {
  cream: 'マグの上を押さえたまま、円を描いてクリームを絞る。全体を覆ったら指をはなす',
  stir: '匙をくるくる回して冷やす。針が金色に入ったら指をはなす',
  brandy: '角砂糖を長押しして、ブランデーをしみこませる。金色で指をはなす',
  flame: '砂糖が飴色になったら、沈める',
};
