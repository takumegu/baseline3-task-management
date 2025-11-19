# タスク管理ツール (Task Management Tool)

ガントチャート機能を持つタスク管理ツール - Phase 1

## 📋 概要

スプレッドシートで管理しているタスク/進捗を、ガントチャートで可視化し、画面上で編集・管理可能にするツールです。

### 主な機能

- **ガントチャート表示**: プロジェクト/タスクの期間・進捗・依存関係を視覚化
- **タスク管理**: タスクの追加/編集/削除、進捗更新、依存設定
- **データ取込**: CSV/Excel ファイルからの一括取込
- **タスク一覧**: 表形式でのタスク編集
- **設定管理**: 稼働日/休日の設定

## 🛠️ 技術スタック

- **Backend**: Spring Boot 3.2.0, Java 17, Maven
- **Database**: PostgreSQL 16
- **Frontend**: Next.js 14, TypeScript, React 18
- **Gantt Chart**: gantt-task-react
- **Infrastructure**: Docker, Docker Compose

## 📦 前提条件

以下のソフトウェアがインストールされている必要があります：

- **Docker Desktop** (最新版推奨)
- **Git**

> **注意**: ローカルのJava/Maven環境は不要です。すべてDockerコンテナ内で実行されます。

## 🚀 クイックスタート

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd baseline3-task-management
```

### 2. アプリケーションの起動

```bash
make up
```

これにより、以下のサービスが起動します：
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- PostgreSQL Database: localhost:5432

### 3. 動作確認

```bash
curl http://localhost:8080/actuator/health
```

正常に起動すると、`{"status":"UP"}` が返されます。

## 📚 Makeコマンド

| コマンド | 説明 |
|----------|------|
| `make up` | すべてのサービスを起動 |
| `make down` | すべてのサービスを停止 |
| `make build` | Dockerイメージをビルド |
| `make logs` | ログを表示 |
| `make test` | バックエンドのテストを実行 |
| `make db-reset` | データベースをリセット（全データ削除） |
| `make clean` | コンテナ、イメージ、ボリュームを削除 |

## 🔌 API エンドポイント

### プロジェクト管理

- `GET /api/projects` - プロジェクト一覧取得
- `POST /api/projects` - プロジェクト作成
- `GET /api/projects/{id}` - プロジェクト詳細取得
- `PATCH /api/projects/{id}` - プロジェクト更新
- `DELETE /api/projects/{id}` - プロジェクト削除

### タスク管理

- `GET /api/projects/{projectId}/tasks` - タスク一覧取得
- `POST /api/projects/{projectId}/tasks` - タスク作成
- `GET /api/tasks/{id}` - タスク詳細取得
- `PATCH /api/tasks/{id}` - タスク更新
- `DELETE /api/tasks/{id}` - タスク削除

### 依存関係管理

- `GET /api/tasks/{taskId}/dependencies` - 依存関係一覧取得
- `POST /api/tasks/{taskId}/dependencies` - 依存関係作成
- `DELETE /api/tasks/{taskId}/dependencies/{depId}` - 依存関係削除

### データ取込

- `POST /api/import-jobs` - CSV/Excel ファイル取込
  - パラメータ: `file` (MultipartFile), `dryRun` (boolean, デフォルト: false)
- `GET /api/import-jobs/{id}` - 取込ジョブ詳細取得

## 📊 CSV/Excel 取込フォーマット

### 推奨カラム

| カラム名 | 必須 | 形式 | 説明 |
|----------|------|------|------|
| project_name | ○ | 文字列 | プロジェクト名 |
| task_code | - | 文字列 | タスクコード（一意キー） |
| task_name | ○ | 文字列 | タスク名 |
| start_date | ○ | YYYY-MM-DD | 開始日 |
| end_date | ○ | YYYY-MM-DD | 終了日 |
| progress | - | 0-100 | 進捗率 |
| status | - | planned/in_progress/done/blocked/on_hold | ステータス |
| assignee | - | 文字列 | 担当者 |
| predecessors | - | T-001;T-005 | 先行タスク（;区切り） |
| is_milestone | - | TRUE/FALSE | マイルストンフラグ |
| notes | - | 文字列 | 備考 |

### サンプルCSV

```csv
project_name,task_code,task_name,start_date,end_date,progress,status,predecessors
プロジェクトA,T-001,要件定義,2025-01-01,2025-01-15,100,done,
プロジェクトA,T-002,設計,2025-01-16,2025-01-31,50,in_progress,T-001
プロジェクトA,T-003,実装,2025-02-01,2025-02-28,0,planned,T-002
```

## 🗄️ データベース構造

主要テーブル：

- `project` - プロジェクト情報
- `task` - タスク情報
- `task_dependency` - タスク依存関係
- `import_job` - 取込ジョブ履歴

詳細は `backend/src/main/resources/db/migration/V1__initial_schema.sql` を参照してください。

## 🔧 トラブルシューティング

### ポートが既に使用されている

```bash
# 既存のコンテナを停止
make down

# ポート使用状況を確認
lsof -i :8080
lsof -i :5432
```

### データベースの初期化

```bash
# 警告: すべてのデータが削除されます
make db-reset
```

### ログの確認

```bash
make logs
```

### 完全クリーンアップ

```bash
# すべてのコンテナ、イメージ、ボリュームを削除
make clean
```

## 📝 開発情報

### ディレクトリ構造

```
.
├── backend/              # Spring Boot アプリケーション
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   ├── Dockerfile
│   └── pom.xml
├── frontend/             # Next.js アプリケーション（今後実装）
├── docker-compose.yml    # Docker Compose 設定
├── Makefile             # 便利なコマンド集
└── README.md
```

### 環境変数

主要な環境変数は `docker-compose.yml` で設定されています。
カスタマイズする場合は、以下の変数を変更してください：

- `POSTGRES_DB`: データベース名
- `POSTGRES_USER`: データベースユーザー
- `POSTGRES_PASSWORD`: データベースパスワード
- `CORS_ALLOWED_ORIGINS`: CORS許可オリジン

## 📄 ライセンス

(ライセンス情報を記載してください)

## 🤝 貢献

(貢献ガイドラインを記載してください)

## 📞 サポート

問題が発生した場合は、Issue を作成してください。
