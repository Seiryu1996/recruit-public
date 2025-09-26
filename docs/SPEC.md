# Public Site Overview

公開サイトは候補者に向けて求人情報や企業文化を届けるフロントエンドです。管理コンソール (admin) が提供する API を活用して最新の求人を表示し、応募導線を整備します。

## 目的と役割
- 候補者が求人情報・会社情報・応募手順を確認できる UI を提供する。
- Admin API (`/api/jobs` など) から取得したデータを表示し、常に最新状態を保つ。
- 応募フォームやカジュアル面談など、応募導線を UX 良く設計する。

## コア機能
1. **求人一覧／詳細ページ**
   - Admin API から取得する公開求人をカード形式で表示。
   - 詳細ページでは `contentHtml` と `contentCss` を使ってリッチな求人票を描画（`dangerouslySetInnerHTML`＋専用 `<style>`）。
   - カテゴリ・勤務地・タグ検索などを UI/UX に応じて拡張。

2. **API 連携**
   - `ADMIN_API_BASE_URL` と `ADMIN_API_KEY` を `.env` で管理。
   - `fetch` 時に `x-api-key` ヘッダーを付与し、管理 API と安全に通信。
   - ISR/SSG/SSR いずれかの戦略で高速化（例: `fetch(..., { next: { revalidate: 300 } })`）。

3. **応募導線・企業紹介**
   - 応募フォームや外部 ATS へのリンクを提供。
   - 企業文化、福利厚生、FAQ、社員インタビューなどの静的ページを実装。
   - カジュアル面談チャットを提供する場合は Admin API の `ChatSession` を利用し、ログイン（メール＋パスワード）→会話表示→メッセージ投稿を実装。

4. **解析と SEO**
   - Google Analytics / Tag Manager 等の埋め込み。
   - メタタグ、OGP、構造化データの整備。

5. **CI/CD と運用**
   - GitHub Actions で CI (lint/build) と CD (Cloud Run デプロイ)。
   - `.github/workflows/` 内の設定を参照。Secret として `ADMIN_API_BASE_URL`, `ADMIN_API_KEY`, `DATABASE_URL` などを利用。

## 技術スタック
- Next.js 14 App Router + TypeScript
- Docker / Docker Compose（開発用）
- GitHub Actions + Cloud Run（CI/CD）
- API 認証は `x-api-key`（Admin 側 API Key を利用）

## 設定ファイル
- `config/.env`: `ADMIN_API_BASE_URL`, `ADMIN_API_KEY` などを記載。
- `docker-compose.yml`: 開発用に Next.js をコンテナで起動する際に使用。
- `.github/workflows/*`: デプロイやテスト自動化。

このドキュメントに沿って機能追加や UI 改善を行い、仕様変更がある場合は内容を更新してください。
