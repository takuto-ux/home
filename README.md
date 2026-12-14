# ホーム（総合アプリ）

https://takuto-ux.github.io/home/

予定（スケジュールアプリへ）・天気（小山市）・買い物ランキング・muse 受け取り（買い物／旅行／飲食）・料理・健康・ニュース・旅行・英単語をまとめたホーム画面。
家計簿・スケジュールと同じ見た目（濃い緑・ライム、ライト／ダーク）で、ホーム画面に追加できます。

## 保存
- 端末に保存し、ログイン中は Apps Script（`gas/Code.gs`）経由で Google ドライブの `HomeApp` フォルダに同期（スマホとPCで共有）。
- パスワードは Apps Script の「スクリプト プロパティ」`APP_PASSWORD`。

## Apps Script の更新
`powershell -ExecutionPolicy Bypass -File gas\deploy.ps1`（URLは変わらない）

## ページを更新するとき
`app.js` の `APP_VER` と `version.txt` を同じ新しい値にする（`index.html` の `?v=` も合わせる）。開いたままの古いページは、表に戻ったときに自動で読み直されます。
