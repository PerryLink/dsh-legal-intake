# dsh-legal-intake

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 僅本地處理 EML 與台帳、無網路請求、無模型呼叫

![dsh-legal-intake 工具結果卡片截圖](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## 簡介

`dsh-legal-intake` 是面向 DeepSeek Harness 的本地法務需求收件與台帳匯出外掛。它讀取使用者提供的 EML 郵件文字與附件中繼資料清單，執行入庫前體檢、當事人利益衝突預檢、按 `Message-ID` 去重與關鍵詞需求分類（`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`），將新需求寫入本地 `legal` 儲存域並匯出 `intake-ledger.xlsx`。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. 執行內建範例驗證：

```sh
node samples/quickstart/run.mjs --check
```

> **輸入邊界提示**：僅解析本地提供的 `.eml` 文字與附件中繼資料，不直連 IMAP / Exchange 郵箱伺服器。卸載：`dsh plugin --profile web remove dsh-legal-intake`。

## 核心能力

- **本地 EML 入庫與去重**：`legal_intake` 解析郵件標頭與簡單 `multipart/*` 附件中繼資料，按 `Message-ID` 去重後寫入本地 `legal` 域 `requests` 表。
- **關鍵詞需求分類**：依 `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER` 優先序歸類。
- **入庫前唯讀體檢**：`legal_intake_doctor` 檢查缺標頭、重複 `Message-ID`/`Thread-Id` 與空名/0 位元組附件。
- **當事人衝突預檢與可校驗匯出**：`legal_conflict_check` 提示對立面與雙面角色衝突；`legal_export_ledger` 匯出 `exports/intake-ledger.xlsx` 與 `sha256`。

## 工作原理

![dsh-legal-intake 流程圖](docs/assets/dsh-legal-intake-flow-v5-light.svg)

EML 經 `parseEml()` 解析後進入雙通道：R0 唯讀體檢與衝突預檢、R1 去重分類落庫，最後匯出 Excel 台帳。

![dsh-legal-intake quickstart 終端輸出](docs/assets/quickstart.png)

## 命令、工具與介面

共提供 4 個本地工具：

| 工具 | 風險級別 | 說明 |
|---|---|---|
| `legal_intake` | R1 本地寫 | 解析 EML、分類需求、按 `Message-ID` 去重並寫入 `requests` 表 |
| `legal_export_ledger` | R1 本地寫 | 匯出 `intake-ledger.xlsx` 並回傳行數與 `sha256` |
| `legal_intake_doctor` | R0 唯讀 | 入庫前體檢：缺標頭、重複 ID、附件中繼資料異常 |
| `legal_conflict_check` | R0 唯讀 | 歸一化當事人名稱並預檢利益衝突 |

完整參數與 8 項錯誤碼見 [docs/configuration.md](docs/configuration.md)。

## 配置

無 Schemastery 配置鍵；可透過環境變數 `DSH_LEGAL_HOME` 與 `DSH_HOME` 控制儲存與匯出路徑。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本地零外聯**：不連線郵箱或外部服務，僅寫入 `$DSH_LEGAL_HOME/exports/` 與本地 `legal` 儲存域。
- **解析邊界**：不解析 DOCX/PDF 附件正文，僅記錄中繼資料；結果需人工複核，不構成法律意見。

## 相容性

| 維度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 宿主服務依賴 | `tools`、`storageDomain` |
| 執行期依賴 | `fflate 0.8.3`、`xlsx 0.18.5`、`zod 4.6.6` |

## 擴充與進階

- **先體檢後入庫**：建議依 `legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger` 編排。
- **測試隔離**：設定臨時 `DSH_LEGAL_HOME` 即可隔離正式 profile。

## FAQ

**同執行緒不同 `Message-ID` 的郵件會被去重嗎？**
不會，嚴格依 `Message-ID` 去重；同 `Thread-Id` 會在 `legal_intake_doctor` 提示 `E_LEGAL_THREAD_REPEATED`。

**缺少 `Message-ID` 時怎麼辦？**
自動依內容雜湊生成 `mid-…` 兜底；僅缺必填 `Subject` 或 `From` 時報 `E_LEGAL_EML_INVALID`。

## 生態與互操作

使用 `legal_*` 命名空間與獨立 `legal`（v1）儲存域，可搭配 `dsh-legal-clause`、`dsh-contract-suite`、`dsh-contract-stance` 與 `dsh-evidence-check`。完整清單見 [docs/family.md](docs/family.md)。

## 開發與授權

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

以 [Apache License 2.0](LICENSE) 授權開源。
