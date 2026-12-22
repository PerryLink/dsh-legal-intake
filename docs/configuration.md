# `dsh-legal-intake` 配置与参考手册

本文档汇总 `dsh-legal-intake` 的环境变量、4 个工具的参数说明、需求分类规则与错误码表。

## 1. 插件配置与环境变量

本插件无 Schemastery 配置键，在 `cordis.patch.yml` 中仅需插入一行（依赖宿主 `tools` 与 `storageDomain` 服务）：

```yaml
- insert:
    - id: dsh-legal-intake
      name: dsh-legal-intake
```

| 环境变量 | 默认值 | 说明 |
|---|---|---|
| `DSH_LEGAL_HOME` | `$DSH_HOME/storages/dsh-legal-intake` | 本地存储与导出目录基路径；未设 `DSH_HOME` 时回退至当前工作目录下的 `storages/dsh-legal-intake` |
| `DSH_HOME` | 宿主默认目录 | 存储基路径的父目录；测试时可指向临时目录隔离真实 profile |

## 2. 工具清单与核心参数

| 工具 | 风险 | 参数 | 说明 |
|---|---|---|---|
| `legal_intake` | R1 本地写 | `messages[].eml_text`（必填）、`messages[].attachments[]`（可选 `[]`） | 解析 EML 头与正文、按 `Message-ID` 去重、关键词分类并写入 `legal` 域 `requests` 表，返回新需求 ID 与重复 ID |
| `legal_export_ledger` | R1 本地写 | — | 将 `requests` 表导出为 `$DSH_LEGAL_HOME/exports/intake-ledger.xlsx`（工作表 `Requests`），返回路径、行数与 `sha256` |
| `legal_intake_doctor` | R0 只读 | `messages[].eml_text`、`messages[].attachments[]` | 入库前只读体检：检查缺头、重复 `Message-ID` / `Thread-Id`、同名/空名/0 字节附件，返回稳定错误码 |
| `legal_conflict_check` | R0 只读 | `new_parties[]`（`name` + `role`: `client`/`adverse`）、`existing[]`（`matter_id` + `parties[]`） | 归一化当事人名称，预检新事项与既有事项的对立面冲突及同事项双面角色 |

## 3. 分类顺序与 ID 规则

- **需求分类顺序**（先命中先归类，未命中归 `OTHER`）：`NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`。
- **兜底与去重**：缺 `Message-ID` 时按内容哈希生成 `mid-…`；缺 `Thread-Id` 时回退为 `Message-ID`；`request_id` 默认取 `req_` + `Message-ID` 的 SHA-256 前 12 位，若前缀碰撞则自动延长至 16 / 24 / 32 位。

## 4. 常见错误码

报错格式统一为 `<一句人话>（E_LEGAL_…）｜下一步：<动作>`，详见 [`TROUBLESHOOTING.md`](../TROUBLESHOOTING.md)：

| 错误码 | 何时出现 | 下一步 |
|---|---|---|
| `E_LEGAL_EML_INVALID` | 邮件缺 `Subject` 或 `From`（抛错） | 补齐必填邮件头后重试 |
| `E_LEGAL_LEDGER_FAILED` | `legal_export_ledger` 写入失败（抛错） | 确认导出目录可写后重新导出 |
| `E_LEGAL_MESSAGE_DUPLICATE` | 体检发现重复 `Message-ID` | 确认是否重发；新需求请使用新邮件 |
| `E_LEGAL_THREAD_REPEATED` | 体检发现不同邮件共享同一 `Thread-Id` | 核对线程号，不同事项拆分为独立线程 |
| `E_LEGAL_ATTACHMENT_NAME_EMPTY` | 附件清单条目缺少文件名 | 补全文件名或移除该条 |
| `E_LEGAL_ATTACHMENT_DUPLICATE` | 同一封邮件包含同名附件 | 区分文件名或移除重复条目 |
| `E_LEGAL_ATTACHMENT_EMPTY` | 附件清单包含 0 字节附件 | 重新获取附件或从清单移除 |
| `E_LEGAL_PARTY_BOTH_SIDES` | 同一当事人在新事项中同时担任委托方与对方 | 核实角色，仅保留一侧后重新预检 |
