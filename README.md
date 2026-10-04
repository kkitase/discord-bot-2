# ビリー隊長: 雅なるハンズオンサポート Discord Bot

> 「共に高みを目指そうぞ！🌸」 --- 重力から解放された熱き指導。

## 🌙 概要

**ビリー隊長**は、ハンズオンセミナーの参加者を雅に、かつ熱くサポートするために生まれた AI アシスタントです。Google Cloud の **Gemini** と **Context Caching** 技術を駆使し、膨大な資料から瞬時に正解を導き出します。

`discord.js` (v14) で構築され、Google Cloud Run 上で常駐します。質問のたびに資料を読み直す必要がなく、極めて高速な応答を実現しています。

---

## 🏛️ システムアーキテクチャ

起動時に `labs/` 配下のナレッジとビリー隊長のペルソナを **Context Cache** として登録し、以降の問い合わせはキャッシュを参照して高速に応答します。

```mermaid
graph TB
    subgraph Client ["Client Side"]
        U["参加者 (User)"]
    end

    subgraph Discord ["Discord Gateway"]
        Ev["Events: message / interaction / memberAdd"]
    end

    subgraph CloudRun ["Cloud Run (Node.js / discord.js)"]
        direction TB
        Entry["bot.js → src/index.js → src/bot.js"]
        Health["Express ヘルスチェック (GET /)"]

        subgraph Handlers ["Event Handlers"]
            H_msg["messageCreate"]
            H_int["interactionCreate (/help, /config)"]
            H_mem["guildMemberAdd (welcome)"]
        end

        subgraph KB ["KnowledgeBase Service"]
            F_doc["labs/overview.md + labs/*.md / *.txt / *.pdf"]
        end

        subgraph AI ["Gemini Service"]
            Persona["Billy Persona (systemInstruction)"]
            Cache["Context Cache (TTL 1h)"]
        end
    end

    subgraph GCP ["Google Cloud"]
        Gemini["Gemini API (gemini-3.5-flash)"]
        SM["Secret Manager"]
    end

    %% --- Startup & Caching ---
    Entry -- "1. Load secrets" --> SM
    Entry -- "2. Scan & parse" --> F_doc
    Entry -- "3. Persona + knowledge" --> AI
    AI -- "4. Create context cache" --> Gemini
    Gemini -- "5. Cache name" --> Cache

    %% --- Interaction ---
    U -- "6. Mention / Command" --> Ev
    Ev --> H_msg
    Ev --> H_int
    Ev --> H_mem

    %% --- AI Process (Cached) ---
    H_msg -- "7. Query + cacheName" --> AI
    AI -- "8. Fast generation" --> Gemini
    Gemini -- "9. Result" --> AI

    %% --- Response ---
    AI -- "10. Answer" --> H_msg
    H_msg -- "11. Reply (Thread)" --> Ev
    Ev -- "12. Notification" --> U

    %% --- Styling ---
    style U fill:#fff9c4,stroke:#333
    style Gemini fill:#4285F4,stroke:#fff,color:#fff
    style AI fill:#e1f5fe,stroke:#01579b
    style CloudRun fill:#f9f9f9,stroke:#666
```

---

## 💠 主な特長

ビリー隊長は **5つの機能** を備え、すべて `/config` で個別に on/off できます（既定はすべて on）。

| 機能キー | 内容 | 関連する環境変数 |
|----------|------|-----------------|
| `mention` | メンションされると、ナレッジベースを参照して回答。**スレッドを自動作成**し、そこに返信します（1時間でアーカイブ） | --- |
| `welcome` | 新規メンバー参加時に、ウェルカムメッセージを送信 | `DISCORD_WELCOME_CHANNEL_ID` |
| `intro` | 自己紹介チャンネルへの投稿に、熱烈な返信 | `DISCORD_INTRO_CHANNEL_ID` |
| `reaction` | 通常の発言に対し、**50% の確率**で絵文字リアクション、または Gemini による相槌 | --- |
| `media` | 指定チャンネルに画像・動画が投稿されると、**マルチモーダル分析**で即座に称賛コメント | `DISCORD_MEDIA_CHANNEL_IDS`（カンマ区切りで複数可） |

### 瞬速の Context Caching
Gemini の **Context Caching** を導入。大規模なハンズオン資料も、一度キャッシュ（TTL 1時間）すれば次回以降は高速に回答します。キャッシュ作成に失敗した場合は、通常の生成へ自動フォールバックします。

### 雅なる「ビリースタイル」
「熱血」と「和」が融合した独自のペルソナ。ペルソナ定義（systemInstruction）はキャッシュに含めて登録されます。

### マルチモーダル・ナレッジ
`labs/` 内の Markdown・テキストはもちろん、**PDF** も `pdf-parse` で自動パースして知識として取り込みます。

---

## 🛠️ スラッシュコマンド

| コマンド | 内容 |
|----------|------|
| `/help` | ビリー隊長の使い方を表示 |
| `/config` | （引数なし）全機能の on/off 状態を一覧表示 |
| `/config feature:<機能> status:<on\|off>` | 指定した機能を個別に切り替え |
| `/config feature:all status:<on\|off>` | すべての機能を一括で切り替え |

`feature` に指定できる値: `mention` / `welcome` / `intro` / `reaction` / `media` / `all`

> 応答はすべて **ephemeral**（実行者だけに見える）で返ります。

---

## 📁 プロジェクト構成

```
billy/
├── bot.js                 # レガシーエントリ（src/index.js を require）
├── deploy-commands.js     # スラッシュコマンドの登録スクリプト
├── Dockerfile             # node:18-slim ベース
├── cloudbuild.yaml        # Cloud Run デプロイ定義
├── labs/                  # ナレッジベース（overview.md + 資料 .md/.txt/.pdf）
└── src/
    ├── index.js           # アプリケーションエントリ（env 検証 → 起動）
    ├── bot.js             # クライアント初期化・サービス組み立て・ヘルスチェック
    ├── config/            # env / features / constants（機能定義の単一の真実のソース）
    ├── commands/          # /help, /config
    ├── events/            # ready / messageCreate / guildMemberAdd / interactionCreate
    ├── services/          # gemini / knowledgeBase / channel
    └── prompts/billy.js   # ビリー隊長のペルソナプロンプト
```

---

## 🔑 環境変数

### 必須

| 変数 | 説明 |
|------|------|
| `DISCORD_BOT_TOKEN` | Discord Bot トークン |
| `GEMINI_API_KEY` | Gemini API キー |
| `DISCORD_CLIENT_ID` | Discord アプリ（クライアント）ID。コマンド登録に必要 |

### 任意

| 変数 | 説明 | 既定値 |
|------|------|--------|
| `GEMINI_MODEL` | 使用するモデル | `gemini-3.5-flash` |
| `DISCORD_WELCOME_CHANNEL_ID` | ウェルカムメッセージの投稿先（`welcome` 機能） | --- |
| `DISCORD_INTRO_CHANNEL_ID` | 自己紹介に返信するチャンネル（`intro` 機能） | --- |
| `DISCORD_MEDIA_CHANNEL_IDS` | メディア分析を行うチャンネル ID（カンマ区切りで複数可、`media` 機能） | --- |
| `DISCORD_REMINDER_CHANNEL_ID` | リマインダー用チャンネル（設定として読み込み） | --- |
| `PORT` | ヘルスチェックサーバーのポート | `8080` |

> 必須変数が欠けている場合、起動時のバリデーションでエラーとなり停止します。

---

## 🚀 はじめかた（ローカル）

### 1. 水（依存関係）を引く
```bash
npm install
```

### 2. 言の葉（環境変数）を綴る
`.env.example` を `.env` にコピーし、上記の必須・任意変数を設定します。
```bash
cp .env.example .env
```

### 3. 開陣（起動）
```bash
npm run deploy  # スラッシュコマンドを Discord に登録
npm start       # 出陣！（= node bot.js）
```

---

## ☁️ Cloud Run へのデプロイ

`cloudbuild.yaml` により、ソースから直接 Cloud Run（`asia-northeast1`）へデプロイします。

```bash
gcloud builds submit --config cloudbuild.yaml
```

- 常駐構成: `--min-instances=1 --max-instances=1`、`--no-cpu-throttling`（Discord Gateway 接続を維持するため）
- 認証: `--no-allow-unauthenticated`（外部公開はヘルスチェック用 Express のみ）
- シークレットは **Secret Manager** から注入: `DISCORD_BOT_TOKEN` / `GEMINI_API_KEY` / `DISCORD_CLIENT_ID`

> チャンネル ID 系の任意変数や `GEMINI_MODEL` を本番で使う場合は、Cloud Run の環境変数（または追加のシークレット）として別途設定してください。

---

## 📚 ナレッジベース

起動時に `labs/` 配下を読み込み、Context Cache に登録します。

- `labs/overview.md` --- 全体ルール・概要として個別に読み込み
- `labs/*.md` / `*.txt` / `*.pdf` --- 資料として読み込み（PDF は自動パース）

資料を追加・更新したら、ボットを再起動するとキャッシュが再構築されます。

---

*Presented with Miyabi Passion by Sunwood AI Labs*
