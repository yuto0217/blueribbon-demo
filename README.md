# ペンション ブルーリボン（ご提案用の見本サイト）

山梨県山中湖村の「ペンション ブルーリボン」のホームページの見本です。サイトクリエイト（https://sitecreate-web.com）が制作しました。
宿の情報は公式サイト（https://pension-blueribbon.com/）の公開情報から書いています。写真は AI で作ったイメージで、実際の宿の写真ではありません。

- 日本語（`/`）・英語（`/en`）に対応
- 滝のある貸切露天風呂の「お風呂」のページあり（温泉ではない）。
- カレンダーから予約できる（`/reserve`）。プランのカードからプランを選んだ状態で開ける
- お知らせ（写真つき）をトップページと `/news` に表示
- 宿の方は `/admin` で、予約の確認・キャンセル・休館日の設定、お知らせの更新、宿泊プランと料金の変更ができる
- React 19 + TypeScript + Vite + Tailwind CSS v4、Cloudflare Workers（静的アセット＋API）・D1（データ・写真）で公開
- テンプレート yuto0217/fukinotou-demo をコピーして作った（もとは山翠の宿 yuto0217/sansui-ryokan）

```bash
npm ci
npm run dev      # 開発サーバー
npm run build    # 型チェック＋本番ビルド
npm run lint     # oxlint
npm run deploy   # Cloudflare Workers にデプロイ（Yuto の指示があるときだけ）
```

## 管理画面のパスワード

`/admin` のパスワードはシークレット `ADMIN_PASSWORD` で設定する。

- 本番：Cloudflare のダッシュボード → Workers → fukinotou-demo → 設定 → 変数とシークレット に追加（種類は「シークレット」）
- ローカル：`.dev.vars.example` を `.dev.vars` にコピーしてパスワードを書く
