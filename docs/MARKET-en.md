# Legal Request Intake (dsh-legal-intake)

Local-only DeepSeek Harness plugin for legal request EML intake, pre-intake diagnostics, party conflict pre-checks, `Message-ID` deduplication, keyword triage, and SHA-256 verified `intake-ledger.xlsx` export.

## When to Use

- Legal operations teams triaging batches of local `.eml` request emails and attachment manifests
- Catching missing headers, duplicate `Message-ID`/`Thread-Id`, and empty/0-byte attachments before ingestion
- Exporting structured Excel ledgers for assignment and review

## Core Capabilities

- **4 Local Tools**: `legal_intake_doctor` (R0 diagnostics), `legal_conflict_check` (R0 party conflict pre-check), `legal_intake` (R1 deduplicate & classify), and `legal_export_ledger` (R1 export `intake-ledger.xlsx` + `sha256`).
- **Deterministic Triage**: Priority order `NDA` -> `MSA` -> `CONTRACT_REVIEW` -> `DISPUTE` -> `COMPLIANCE` -> `OTHER`.
- **Offline & Local-Only**: Never connects to IMAP/Exchange servers or external APIs; writes strictly to `DSH_LEGAL_HOME/exports/` and the local `legal` storage domain.

## Try This First

> Deduplicate this batch of legal-request EMLs by Message-ID, classify request types, and export an intake ledger.

## Scope Notice

Parses local `.eml` text and attachment metadata only (does not parse DOCX/PDF bodies); triage and conflict flags require human review and are not legal advice.
