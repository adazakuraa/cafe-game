# 参考にした公開資料

導入(インストール)はせず、原則だけを参考にした。2027-01-01 に読んだ範囲では、デザインと無関係な指示は見つからなかった。

| 資料 | 性質 | 読んだ範囲 | 取り入れたこと |
|---|---|---|---|
| [kociden/sakurai-skill](https://github.com/kociden/sakurai-skill)(CC BY 4.0) | 非公式。桜井政博氏の動画字幕をAIが要約したもの。誤りがありうる | SKILL.md、references の specs / ui / planning / graphics / motion | 人物はシルエットで見分ける。差を大きく。色だけに頼らない。操作には必ず反応を返す |
| [omer-metin の character-design](https://github.com/omer-metin/skills-for-antigravity/tree/main/skills/character-design)(Apache-2.0) | 第三者。AIで整形された変換物 | SKILL.md のみ | シルエット→色→細部の順に読める。丸・三角・四角で性格を伝える |
| Anthropic の frontend-design スキル | 環境に入っている公式プラグイン | 全文 | 題材に根ざした配色と書体。装飾を絞る |

ドリンクづくりの試作(`prototypes/brew/`)では、同じ sakurai-skill の references の effects と gameplay も読み、成功の一拍の停止と火花、失敗の軽い揺れ、すぐやり直せることを取り入れた。

## 音

- 湯を注ぐ音と沸く音: Wikimedia Commons「[Boiling water being poured into a mug for tea.ogg](https://commons.wikimedia.org/wiki/File:Boiling_water_being_poured_into_a_mug_for_tea.ogg)」(cori、パブリックドメイン)。一部を切り出し、大きさをそろえて `prototypes/brew/sounds.js` に入れた。ミルやガラスなど他の音は計算で作っている

ドリンクづくりを作るときは、同じ sakurai-skill の手応えの項目(成功の瞬間の一瞬の停止、待ち時間を削る)を読み直す。

## 自然な日本語とセリフ(2027-01-02 に確認)

導入はせず、原則だけを使った。読んだ範囲では、文章と無関係な指示は見つからなかった(読み取りは要約を返す道具を通した)。どちらも記事向けで、会話文の規則はない。

| 資料 | 性質 | 読んだ範囲 |
|---|---|---|
| [iKora128/stop-ai-slop-jp](https://github.com/iKora128/stop-ai-slop-jp)(MIT、Daichi Nagashima) | Claude 用の文章スキル | SKILL.md、references の phrases / structures / examples |
| [makotofalcon/humanizer-ja](https://github.com/makotofalcon/humanizer-ja)(ライセンス表記は SKILL.md になし) | 同上 | SKILL.md |

| [bainiaolshoutlook-cpu/japanese-novel-shiratori](https://github.com/bainiaolshoutlook-cpu/japanese-novel-shiratori)(MIT) | 小説用の Claude スキル。公開者の素性は不明 | SKILL.md の見出しと、会話・台詞にふれた行だけ。その範囲に、文章と無関係な指示は見つからなかった |

### セリフに当てはめた決まり

- 直前の相手の言葉を拾って返す。店員の返事も、客の言葉に対する返事にする
- 会話は情報の受け渡しにしない。言いさし、すれ違い、脱線を残す
- 名前を隠しても誰の言葉か分かるようにする
- 相手が知っていることを説明させない。大事な所では黙らせる

- 「AではなくB」、きれいにまとめる結び、格言めいた言い切りを避ける
- 三つ並べをしない。文の長さと語尾をそろえない
- 抽象語より、その人の生活の物や数(三年、三丁目、昆布の端)を出す
- 比喩や決め台詞を控える。言い淀みや脱線を少し残す
- 伝え聞いたことは「そう聞いてる」「らしい」で話す
- 人ごとに一人称と口調を分ける
