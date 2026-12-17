# メルカリ価格逆算ツール

希望の最低価格から、メルカリの「価格調整をお任せ」で **販売開始価格が100円刻みになる入力金額** を逆算するスマホ向けPWA。
HTML/CSS/JavaScriptのみ（ライブラリなし）。初回表示後はオフラインで動作。

## ファイル構成

| ファイル | 役割 |
|---|---|
| `rules.js` | **計算ルール（仕様変更時はここだけ直す）** |
| `calc.js` | 計算ロジック（通常さわらない） |
| `app.js` | 画面の動き |
| `index.html` / `style.css` | 画面 |
| `sw.js` | オフライン用キャッシュ |
| `manifest.webmanifest` / `icons/` | ホーム画面追加用 |

## 計算ルールの変え方

`rules.js` の数値を書き換えるだけ。

- `upPercent` / `downPercent` … 上下の割合（%）
- `roundUnit` / `roundMode` … 端数処理（10円単位・四捨五入 など）
- `startUnit` … 開始価格の刻み（100円）
- `targetMode` … 最低価格の選び方（一番近い／希望以上／希望以下）
- `samples` … 実測データ。ルールと合わないと画面下に警告が出る

変更後は `sw.js` の `CACHE = 'mpc-v1'` を `mpc-v2` のように1つ上げてからアップロードすると、スマホ側も確実に新しい版へ切り替わる。

## 公開先（GitHub Pages・無料）

- 公開URL：https://tsuguru-code.github.io/mercari-price-calc/
- リポジトリ：https://github.com/tsuguru-code/mercari-price-calc （公開リポジトリ）
- `main` ブランチに push すると、1〜2分で公開版に反映される。

### 修正を公開版へ反映する手順
1. ファイルを修正（ルールなら `rules.js`、見た目なら `style.css` / `index.html`）
2. `sw.js` の `CACHE = 'mpc-v1'` の数字を1つ上げる
3. PCで動作確認（下記）
4. このフォルダで
   ```
   git add -A
   git commit -m "変更内容"
   git push
   ```
5. 1〜2分後、スマホでアプリを開く → 一度閉じてもう一度開くと新しい版になる
   （1回目の起動時に裏で新しい版を取り込み、2回目から表示される仕組み）

## Androidのホーム画面に追加
ChromeでURLを開く → 右上「︙」→「ホーム画面に追加」（または「アプリをインストール」）。
一度開いておけば、以後は電波がなくても使える。

## PCで動作確認
```
cd mercari-price-calc
python -m http.server 8765
```
→ ブラウザで http://localhost:8765 を開く。
