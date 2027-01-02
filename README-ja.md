# dsh-legal-intake

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · ローカル EML 処理のみ・通信ゼロ

![dsh-legal-intake ツール結果カード](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## 概要

`dsh-legal-intake` は DeepSeek Harness 向けのローカル法務依頼受付・台帳出力プラグインです。ローカルの `.eml` テキストと添付メタデータ一覧を読み込み、事前診断、当事者利益相反チェック、`Message-ID` 重複排除、キーワード分類（`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`）を行って `legal` ストレージへ保存し、`intake-ledger.xlsx` を出力します。

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. 同梱サンプルで検証します：

```sh
node samples/quickstart/run.mjs --check
```

> **範囲の注意**：ローカルの `.eml` と添付メタデータのみ処理し、IMAP / Exchange サーバーへ接続しません。アンインストール：`dsh plugin --profile web remove dsh-legal-intake`。

## 主な機能

- **ローカル EML 登録と重複排除**：`legal_intake` がヘッダーと添付メタデータを解析し、`Message-ID` 単位で重複排除して `requests` テーブルに保存します。
- **決定的な依頼分類**：`NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER` の優先順で分類します。
- **読み取り専用事前診断**：`legal_intake_doctor` がヘッダー欠落、重複 ID、空名・0 バイト添付を検出します。
- **利益相反チェックと Excel 出力**：`legal_conflict_check` が当事者競合を警告し、`legal_export_ledger` が `exports/intake-ledger.xlsx` と `sha256` を出力します。

## 仕組み

![dsh-legal-intake フロー図](docs/assets/dsh-legal-intake-flow-v5-light.svg)

`parseEml()` で解析後、R0 診断（`doctor` / `conflict_check`）と R1 永続化（`legal_intake`）を経て、`legal_export_ledger` で Excel 台帳を出力します。

![dsh-legal-intake クイックスタート出力](docs/assets/quickstart.png)

## コマンド・ツール・UI

4 つのローカルツールを登録します：

| ツール | リスク | 説明 |
|---|---|---|
| `legal_intake` | R1 ローカル書込 | EML を解析・分類・重複排除して `requests` へ保存 |
| `legal_export_ledger` | R1 ローカル書込 | `intake-ledger.xlsx` を出力し行数と `sha256` を返却 |
| `legal_intake_doctor` | R0 読取専用 | ヘッダー欠落・重複 ID・添付異常を事前診断 |
| `legal_conflict_check` | R0 読取専用 | 当事者名を正規化し対立・両面関与を事前検出 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

Schemastery 設定キーは不要です。環境変数 `DSH_LEGAL_HOME` と `DSH_HOME` で保存先を制御できます。詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・ローカル限定**：メールサーバーや外部 API へ接続せず、`$DSH_LEGAL_HOME/exports/` とローカル `legal` 領域のみに書き込みます。
- **解析範囲**：DOCX/PDF 添付本文は解析せずメタデータのみ記録します。法的助言ではありません。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| ホストサービス | `tools`、`storageDomain` |
| ランタイム依存 | `fflate 0.8.3`、`xlsx 0.18.5`、`zod 4.6.6` |

## 拡張と応用

- **診断先行ワークフロー**：`legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger` の順での実行を推奨します。
- **テスト分離**：一時ディレクトリを `DSH_LEGAL_HOME` に指定して安全にリプレイできます。

## FAQ

**同一スレッドで `Message-ID` が異なるメールは重複排除されますか？**
いいえ。`Message-ID` のみで重複判定され、同一 `Thread-Id` は `E_LEGAL_THREAD_REPEATED` として通知されます。

**`Message-ID` が欠落している場合は？**
本文ハッシュから `mid-…` を自動生成します。`Subject` または `From` 欠落時のみ `E_LEGAL_EML_INVALID` となります。

## エコシステムと相互運用

`legal_*` 名前空間と独立 `legal` ドメインを使用し、`dsh-legal-clause`、`dsh-contract-suite`、`dsh-contract-stance`、`dsh-evidence-check` と連携します。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

ライセンスは [Apache License 2.0](LICENSE) です。
