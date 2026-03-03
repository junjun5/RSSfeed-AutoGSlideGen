# README: Google Workspace Update Slide Generator

RSSフィードから最新の Google Workspace アップデート情報を抽出し、Gemini AI を活用して洗練された Google スライドを自動生成するツールです。

## 🌟 主な機能

- **AI による内容要約**: Gemini 1.5 Pro (または 3.1 Pro Preview) を使用し、ブログ記事からタイトル、詳細説明、ユースケースを自動抽出。
- **プロフェッショナルなデザイン**:
  - タイトル + 2カラム（説明 / ユースケース・画像）の洗練されたレイアウト。
  - 和欧混植タイポグラフィ（日本語と英語の間の適切なスペース）への対応。
  - 企業向けブランディング（Proprietary + Confidential 表示、Google Workspace ロゴ配置）。
  - 下部の Google ブランドカラーバーによる視認性の向上。
- **完全自動化**: 
  - Cloud Run へのデプロイと Cloud Scheduler による毎日 AM 09:00 の自動実行。
  - Firestore による重複生成防止。
- **インタラクティブ**: スライド内のソースリンクがクリック可能。

## 🚀 セットアップ

### 1. Google Cloud プロジェクトの準備
- Google Slides API, Google Drive API, Vertex AI API, Firestore API を有効化します。
- 適切な権限（Slides, Drive, Firestore, Vertex AI へのアクセス）を持つサービスアカウントを作成します。

### 2. 環境変数の設定
`.env.example` をコピーして `.env` を作成し、以下の項目を設定します。
```bash
cp .env.example .env
```
- `GOOGLE_CLOUD_PROJECT`: あなたのプロジェクト ID
- `RSS_URL`: 監視対象の RSS フィード URL
- `DRIVE_PARENT_ID`: スライドを保存する共有ドライブの親フォルダ ID

### 3. デプロイ
提供されているスクリプトを使用して、ビルド、プッシュ、デプロイを一括で行えます。
```bash
./deploy.sh
```

### 4. 自動実行（スケジューラ）の設定
毎日自動で実行を開始するように設定します。
```bash
./setup-scheduler.sh
```

## 🛠 ディレクトリ構造

- `index.js`: メインの Express サーバー & オーケストレーター。
- `src/design-engine.js`: スライドのレイアウトとデザインロジック。
- `src/gemini-service.js`: AI によるテキスト解析と要約。
- `src/google-api-service.js`: Slides/Drive API との通信。
- `src/firestore-service.js`: 処理済み記事のトラッキング。

## 📝 免責事項
このツールは自動生成を目的としており、生成された内容の最終的な確認は人間が行うことを推奨します。
