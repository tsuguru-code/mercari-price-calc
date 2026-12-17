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

## 無料で公開する方法（どちらか1つ）

### A. Netlify Drop（いちばん簡単）
1. https://app.netlify.com/drop を開く（無料アカウント作成）
2. この `mercari-price-calc` フォルダごとドラッグ＆ドロップ
3. 表示された `https://〜.netlify.app` をスマホで開く

### B. GitHub Pages
1. GitHubで新しいリポジトリを作り、このフォルダの中身をアップロード
2. Settings → Pages → Branch を `main` / `(root)` にして保存
3. `https://ユーザー名.github.io/リポジトリ名/` をスマホで開く

※ オフライン動作とホーム画面追加には https が必要（上の2つはどちらも https）。

## Androidのホーム画面に追加
ChromeでURLを開く → 右上「︙」→「ホーム画面に追加」（または「アプリをインストール」）。
一度開いておけば、以後は電波がなくても使える。

## PCで動作確認
```
cd mercari-price-calc
python -m http.server 8765
```
→ ブラウザで http://localhost:8765 を開く。
