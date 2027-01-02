# 法务需求收件（dsh-legal-intake）

面向 DeepSeek Harness 的本地法务需求收件与台账导出插件：解析本地 `.eml` 邮件与附件元数据清单，执行入库前体检、当事人利益冲突预检、按 `Message-ID` 去重与关键词分类，并导出带 SHA-256 校验值的 `intake-ledger.xlsx`。

## 适用场景

- 法务运营团队批量整理客户或业务方发来的 `.eml` 需求邮件
- 入库前自动排查缺失邮件头、重复 `Message-ID`/`Thread-Id` 与空名/0 字节附件
- 导出标准化 Excel 台账供法务分派与复核

## 核心能力

- **4 个本地工具**：`legal_intake_doctor`（R0 入库前体检）、`legal_conflict_check`（R0 当事人利益冲突预检）、`legal_intake`（R1 去重分类入库）、`legal_export_ledger`（R1 导出 `intake-ledger.xlsx` 与 `sha256`）。
- **确定性分类**：按 `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER` 顺序匹配。
- **纯本地零外联**：不直连 IMAP/Exchange 邮箱服务器、不联网、不调用外部模型；仅写入 `DSH_LEGAL_HOME/exports/` 与本地 `legal` 存储域。

## 装完后第一句试试

> 我有一封客户发来的法务需求邮件和附件清单，帮我按 Message-ID 去重、判断需求类型，再导出一份台账。

## 边界说明

仅解析本地提供的 `.eml` 文本与附件元数据（不解析 DOCX/PDF 附件正文）；分类与冲突预检结果需人工复核，不构成法律意见。
