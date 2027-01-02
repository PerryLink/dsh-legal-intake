# dsh-legal-intake

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 仅本地处理 EML 与台账、无网络请求、无模型调用
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,485**（2026-10-31 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-legal-intake)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

![dsh-legal-intake 工具结果卡片截图](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## 简介

`dsh-legal-intake` 是面向 DeepSeek Harness 的本地法务需求收件与台账导出插件。它读取用户提供的 EML 邮件文本与附件元数据清单，执行入库前体检、当事人利益冲突预检、按 `Message-ID` 去重与关键词需求分类（`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`），将新需求写入本地 `legal` 存储域，并导出 `intake-ledger.xlsx` 供团队复核。

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile web add dsh-legal-intake
```

### 装完后第一句试试

> 我有一封客户发来的法务需求邮件和附件清单，帮我按 Message-ID 去重、判断需求类型，再导出一份台账。

*(自带样例路径：`samples/quickstart/input`，零准备直接可测)*


2. 最小配置（`cordis.patch.yml`，无需插件级配置键，依赖宿主 `tools` 与 `storageDomain` 服务）：

```yaml
- insert:
    - id: dsh-legal-intake
      name: dsh-legal-intake
```

3. 运行随包样例验证，或在会话中发一条只读验活指令（例如：“先用 `legal_intake_doctor` 体检这批 `.eml` 邮件样本，再归类入库并导出 `intake-ledger.xlsx`”）：

```sh
node samples/quickstart/run.mjs --check
```

> **输入边界提示**：本插件仅解析用户本地提供的 `.eml` 邮件文本与附件元数据，**不直连邮箱服务器（IMAP/Exchange）**。

卸载命令：`dsh plugin --profile web remove dsh-legal-intake`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **本地 EML 入库与去重**：`legal_intake` 解析 `Subject` / `From` / `Date` / `Message-ID` / `Thread-Id`（支持 RFC 5322 折叠头、RFC 2047 编码词与简单 `multipart/*` 附件元数据），按 `Message-ID` 去重后写入本地 `legal` 域 `requests` 表。
- **关键词需求分类**：按 `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER` 顺序先命中先归类，未命中统一归入 `OTHER`。
- **入库前只读体检**：`legal_intake_doctor` 检查缺头、重复 `Message-ID`、重复 `Thread-Id` 及同名/空名/0 字节附件，返回稳定错误码且不落库。
- **当事人冲突预检**：`legal_conflict_check` 归一化当事人名称，提示新事项与既有事项的对立面冲突以及同事项双面角色。
- **可校验台账导出**：`legal_export_ledger` 导出 `exports/intake-ledger.xlsx`（工作表 `Requests`），返回路径、行数与文件 `sha256`。

## 工作原理

![dsh-legal-intake 流程图](docs/assets/dsh-legal-intake-flow-v5-light.svg)

一批 EML 经 `parseEml()` 解析后进入双通道：R0 只读侧运行 `legal_intake_doctor` 与 `legal_conflict_check` 排查数据与角色异常；R1 写入侧按 `Message-ID` 去重、分类并写入 `legal` 存储域 `requests` 表，最终由 `legal_export_ledger` 导出 Excel 台账。

![dsh-legal-intake quickstart 终端输出](docs/assets/quickstart.png)

## 命令、工具与界面

本插件为纯 Host 工具插件，不注册斜杠命令、Web 路由或客户端 UI 面板，共提供 4 个工具：

| 工具 | 风险级别 | 说明 |
|---|---|---|
| `legal_intake` | R1 本地写 | 解析 EML、分类需求、按 `Message-ID` 去重并写入 `requests` 表 |
| `legal_export_ledger` | R1 本地写 | 将 `requests` 表导出为 `intake-ledger.xlsx` 并返回行数与 `sha256` |
| `legal_intake_doctor` | R0 只读 | 入库前体检：缺头、重复 `Message-ID`/`Thread-Id`、附件元数据异常 |
| `legal_conflict_check` | R0 只读 | 归一化当事人名称并预检对立面及同事项双面角色冲突 |

完整参数与 8 项错误码说明见 [docs/configuration.md](docs/configuration.md)。

## 配置

本插件无 Schemastery 配置键；可通过环境变量 `DSH_LEGAL_HOME`（默认 `$DSH_HOME/storages/dsh-legal-intake`）与 `DSH_HOME` 控制存储与导出路径。详细环境变量、工具参数与错误码表见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地零外联**：源码无 HTTP / DNS / WebSocket 调用，不连接邮箱、OA 或云服务；原始 EML 与附件清单只读，写操作仅落在 `$DSH_LEGAL_HOME/exports/` 与本地 `legal` 存储域。
- **解析与分类边界**：不自动收信、不解析 DOCX/PDF 附件正文（仅记录 `name`/`sha256`/`size` 元数据）；去重仅依据 `Message-ID`，分类采用关键词启发式，结果需人工复核且不构成法律意见。
- **验证状态**：当前以公开/合成样例（含 MIT NDA 样本与 50 封合成 EML）完成验收，使用真实邮件前建议脱敏并保留人工复核环节。

## 兼容性

| 维度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 宿主服务依赖 | `tools`、`storageDomain` |
| 运行时依赖 | `fflate 0.8.3`、`xlsx 0.18.5`、`zod 4.6.6` |

## 扩展与进阶

- **先体检后入库**：建议在批处理中按 `legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger` 顺序编排，先拦截空名或 0 字节附件再落库。
- **测试环境隔离**：设置临时 `DSH_LEGAL_HOME` 或 `DSH_HOME` 即可在不污染正式 profile 的前提下回放批量 EML。

## FAQ

**同一线程里两封不同 `Message-ID` 的邮件会被去重吗？**  
不会。去重严格按 `Message-ID` 执行；同 `Thread-Id` 但不同 `Message-ID` 的邮件会作为两条需求保留，仅在 `legal_intake_doctor` 中提示 `E_LEGAL_THREAD_REPEATED`。

**邮件缺少 `Message-ID` 或 `Thread-Id` 怎么办？**  
缺少 `Message-ID` 时自动按内容哈希生成 `mid-…` 兜底；缺少 `Thread-Id` 时回退为 `Message-ID`。仅当缺少必填头 `Subject` 或 `From` 时才报 `E_LEGAL_EML_INVALID`。

**`request_id` 会发生哈希碰撞覆盖旧记录吗？**  
不会。`request_id` 默认取 `req_` 加 `Message-ID` 的 SHA-256 前 12 位，若前缀已被其他邮件占用会自动延长至 16 / 24 / 32 位。

## 生态与互操作

- 所有工具位于 `legal_*` 命名空间，使用独立的 `legal`（v1）存储域；可与 [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause)、[dsh-contract-suite](https://github.com/PerryLink/dsh-contract-suite)、[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance) 及 [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check) 协同衔接。
- 完整 99 个 PerryLink DSH 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` 依次执行 `lint`、`typecheck`、`test` 与 `gate:sku09`。本项目采用 [Apache License 2.0](LICENSE) 开源，另见 `NOTICE` 与 `THIRD-PARTY-NOTICES`。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
<!-- /automd:footer -->
