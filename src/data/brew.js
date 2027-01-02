/* 淹れる画面のメニューと文章。注文は orders.ts。正解は bean 0浅 1中 2深 / grind 0粗 1中 2細 / temp 0熱 1中 2ぬるい / time 0短 1中 2長。
   line はコーヒーを注ぐ目安の高さ、milk は牛乳の割合 */
export const MENUS = {
  plain: { name: 'プレーン', line: 0.8, memo: '' },
  aulait: { name: 'カフェオレ', line: 0.8, memo: '牛乳に負けない → 深煎りを細かく・熱く・長く / やさしい → どれも真ん中', serve: '画面の左を下へなぞると牛乳、右をなぞるとコーヒー。上の目盛りの金色の印で、2つが出会うように注ぐ', fin: '割合' },
  wiener: { name: 'ウインナー', line: 0.66, memo: 'クリームは外から内へ、円を描くように', serve: '画面を下へなぞって注ぐ。クリームの分をあけて、「いまだ」で指をはなす', fin: 'クリーム' },
  turk: { name: 'トルコ', line: 0.8, memo: '粉と砂糖は先に入れる。泡はあふれる寸前で引き上げ、3回。注ぐときは細く' },
  lever: { name: 'アフォガート', line: 0.8, memo: '粉を固めると湯がゆっくり通り、濃く出る。量は客の好みで' },
};
/* プレスを使わない2つの文章 */
export const RIG = {
  turk: {
    items: ['粉', '砂糖', '水'], sugar: '砂糖 {n}杯', plain: '砂糖なし', first: '粉が先', early: 'まだ早い', soon: '少し早い', just: '寸前!', over: 'ふきこぼれ', foam: '泡', now: 'はなす!', hold: '押して砂に埋める', left: '残った泡', keep: '泡', lost: '泡が割れた', enough: 'いまだ', tip: '↓ ゆっくり傾ける',
    rows: { sugar: '甘さ', boil: '沸かし', froth: '泡' },
    say: { sweet: { bald: '甘い。今日は苦いままがよかった。', yuno: '甘すぎるわ。', theo: 'ちょっと甘すぎます。' }, bitter: { bald: '苦いな。', yuno: '砂糖は一杯と言ったのに。', theo: 'にがっ。砂糖、入ってますか。' }, boil: { bald: 'ふきこぼしたか。香りまで逃げたな。', yuno: '沸かし方が荒いわ。', theo: 'なんだか粉っぽいです。' }, froth: { bald: '泡が消えておる。', yuno: '泡のないトルココーヒーなんて。', theo: '泡、なくなっちゃいましたね。' } },
  },
  lever: {
    powder: 'コーヒーの粉', force: '押す力', press: '長押しで、粉をぎゅっと固める', now: 'はなす!', soft: 'ゆるい', hard: '固めすぎ', pull: '↓ レバーを引く', amt: ['濃く少し', 'ふつう', 'たっぷり'], amount: 'コーヒーの量', cover: 'かかった所', tip: 'なぞって、アイスにかける', all: '全体', miss: 'かけ残し',
    rows: { tamp: '固め方', amt: '量', cover: 'かけ方' },
    say: { much: { bald: 'アイスが泳いでおる。', yuno: '少しでよかったのに。溶けてしまうわ。', theo: 'コーヒー、多いですね。' }, less: { bald: '少ないな。', yuno: 'もう少し欲しかったわ。', theo: 'もっとコーヒーがかかってるのがよかったです。' }, tamp: { bald: '粉の固め方が甘いな。味がばらけておる。', yuno: '粉の固め方が雑だわ。', theo: 'ちょっと、えぐいかも。' }, cover: { bald: '片側だけ苦い。', yuno: '半分は、ただのアイスよ。', theo: 'こっち側、かかってないですね。' } },
  },
};
export const HINT_FIN = {
  tmix: '粉を入れ、好みの数だけ砂糖をタッチ。最後に水をタッチすると火にかける',
  sand: '押さえると砂に埋まる。下へなぞるほど深く、早く沸く。泡が金色まで盛り上がったら指をはなす',
  tpour: '下へなぞって小さなカップへ。急ぐと泡が割れる。「いまだ」で指をはなす',
  tamp: '機械で濃く淹れるため、粉を押し固める。長押しして、金色の所で指をはなす',
  pull: '下へなぞってレバーを引くと、コーヒーが出る。量が金色になったら指をはなす',
  drizzle: '淹れたコーヒーをアイスにかける。指でなぞって、全体にまんべんなく',
  cream: 'マグの上を押さえたまま、円を描いてクリームを絞る。全体を覆ったら指をはなす',
};

export const NAMES = { bean: ['浅煎り', '中煎り', '深煎り'], grind: ['粗め', '中くらい', '細かめ'], temp: ['熱め', 'ふつう', 'ぬるめ'], time: ['短め', 'ふつう', '長め'] };
export const LABEL = { bean: '豆', grind: '挽き目', temp: '湯の熱さ', time: '時間' };
export const HINT = {
  bean: '客の好みに合う豆の瓶をタッチ',
  mill: '調節ねじで粗さを決めて、ハンドルをぐるぐる回す。一定の調子で回すと香りが立つ',
  pour: '湯は少しずつ冷めていく。金色の所で、挽いた粉を指で押さえて湯をかける。粉がふくらんで浮いてくる。全体をぬらして、真鍮の輪まで',
  press: '砂時計が金色の頃合いになったら、ボタンを押す',
  serve: '画面を下へなぞるとプレスが傾く。八分目で「いまだ」と出たら指をはなす',
  end: '',
};
/* 工程の出来の呼び名と、画面の常設の文 */
export const SKILL = { mill: '挽き', pour: '湯', serve: '注ぎ' };
export const MEMO = '重い → 細かく・長く / 軽い → 粗く・短く\n苦い → 深煎り・熱め / 酸味 → 浅煎り・ぬるめ';
export const UI = { memo: '手帖:', give: 'お客さんに出す', skip: '淹れずに出す' };
/* 操作中に手元へ出す短い言葉 */
export const TEXT = {
  pressBtn: '押して抽出する',
  justRight: 'ちょうどいい',
  serveBtn: 'これで出す',
  mugOk: '量ぴたり',
  mugLow: '量が少なめ',
  tooFast: '速すぎ! 豆が焼ける',
  goodPace: 'いい調子',
  slow: 'ゆっくり',
  mill: '挽き',
  gap: 'すき間あり',
  tooMuchCream: '盛りすぎ',
  cream: 'クリーム',
  dry: 'ぬれ残り',
  tooMuch: '入れすぎ',
  pour: '注ぎ',
  almost: 'もう少し',
  exact: 'ぴたり',
  more: '多め',
  less: '少なめ',
  ratioOk: '割合ぴたり',
  milkMore: '牛乳多め',
  milkLess: '牛乳少なめ',
  covered: '覆えた!',
  ground: '挽き終わり',
  untilEmpty: '豆がなくなるまで',
  spin: 'ぐるぐる回す',
  powder: '挽いた粉',
  waterTemp: '湯の熱さ',
  upTo: 'ここまで ▶',
  now: 'いまだ',
  soak: '浸す時間',
  tiltHint: '↓ なぞって傾ける',
  milk: '牛乳',
  coffee: 'コーヒー',
  milkDown: '↓ 牛乳',
  coffeeDown: '↓ コーヒー',
  release: '指をはなす',
  coveredRate: '覆えた所',
  circle: '円を描く',
};
