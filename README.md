# Public Site

Next.js ベースの採用サイト。Admin Console が提供する API (`/api/jobs`) を API キーで呼び出して求人一覧を表示します。

## 主要コマンド

```bash
npm install
npm run dev
# もしくは
docker compose up --build
```

環境変数は `config/.env` に設定します。

## 連携設定

- `ADMIN_API_BASE_URL`: Admin Console の公開 URL（例: Cloud Run エンドポイント）
- `ADMIN_API_KEY`: Admin 側で設定した API キー

## デプロイ

Cloud Run + GitHub Actions を想定。詳細は `docs/DEPLOYMENT.md` を参照してください。
