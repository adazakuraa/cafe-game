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
