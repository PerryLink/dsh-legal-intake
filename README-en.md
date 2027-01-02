# dsh-legal-intake

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Local EML & ledger processing only, no network calls, no model calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,485** (2026-10-31 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-legal-intake); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

![dsh-legal-intake tool result card screenshot](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## Overview

`dsh-legal-intake` is a local legal request intake and ledger export plugin for DeepSeek Harness. It parses user-supplied EML text and attachment metadata manifests, runs pre-intake diagnostics and party conflict pre-checks, deduplicates requests by `Message-ID`, classifies request types (`NDA`, `MSA`, `CONTRACT_REVIEW`, `DISPUTE`, `COMPLIANCE`, `OTHER`), persists records to the local `legal` storage domain, and exports `intake-ledger.xlsx`.

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile web add dsh-legal-intake
```

### Try this first after install

> 我有一封客户发来的法务需求邮件和附件清单，帮我按 Message-ID 去重、判断需求类型，再导出一份台账。

*(Bundled sample: `samples/quickstart/input`)*


2. Minimal configuration (`cordis.patch.yml`, requires host `tools` and `storageDomain` services):

```yaml
- insert:
    - id: dsh-legal-intake
      name: dsh-legal-intake
```

3. Verify with the bundled sample, or try a read-only first prompt in chat (*"Run `legal_intake_doctor` on this batch of `.eml` files, then ingest them and export `intake-ledger.xlsx`"*):

```sh
node samples/quickstart/run.mjs --check
```

> **Scope note**: Parses user-supplied local `.eml` email text and attachment metadata only — **never connects directly to IMAP or Exchange mail servers**.

Uninstall with `dsh plugin --profile web remove dsh-legal-intake`.

## Core Capabilities

- **Local EML Intake & Deduplication**: `legal_intake` parses `Subject`, `From`, `Date`, `Message-ID`, and `Thread-Id` (supporting RFC 5322 folded headers, RFC 2047 encoded words, and simple `multipart/*` attachment metadata), deduplicates by `Message-ID`, and stores new requests in the `legal` domain `requests` table.
- **Deterministic Request Classification**: Matches subject and body keywords in priority order (`NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`).
- **Read-Only Pre-Intake Doctor**: `legal_intake_doctor` flags missing headers, duplicate `Message-ID`/`Thread-Id`, and duplicate/empty/0-byte attachments with stable error codes without writing to storage.
- **Party Conflict Pre-Check**: `legal_conflict_check` normalizes party names to flag adverse-side overlaps against existing matters and dual-role parties within a new matter.
- **Verifiable Excel Export**: `legal_export_ledger` exports `exports/intake-ledger.xlsx` (sheet `Requests`) and returns the path, row count, and file `sha256`.

## How It Works

![dsh-legal-intake workflow diagram](docs/assets/dsh-legal-intake-flow-v5-light.svg)

Incoming EML text is parsed via `parseEml()` and routed across two lanes: read-only R0 diagnostics (`legal_intake_doctor`, `legal_conflict_check`) and R1 persistence (`legal_intake` deduplication and classification into `requests`), followed by `legal_export_ledger` for Excel export.

![dsh-legal-intake quickstart terminal output](docs/assets/quickstart.png)

## Commands, Tools & UI

This is a host-only tool plugin with no slash commands, web routes, or client UI slots. It registers 4 tools:

| Tool | Risk Level | Description |
|---|---|---|
| `legal_intake` | R1 local write | Parses EMLs, classifies requests, deduplicates by `Message-ID`, and writes to `requests` |
| `legal_export_ledger` | R1 local write | Exports `requests` to `intake-ledger.xlsx` with row count and `sha256` |
| `legal_intake_doctor` | R0 read-only | Checks missing headers, duplicate `Message-ID`/`Thread-Id`, and attachment metadata issues |
| `legal_conflict_check` | R0 read-only | Normalizes party names and pre-checks adverse and dual-side party conflicts |

See [docs/configuration.md](docs/configuration.md) for parameters and all 8 error codes.

## Configuration

No Schemastery configuration keys are required. Use `DSH_LEGAL_HOME` (default `$DSH_HOME/storages/dsh-legal-intake`) and `DSH_HOME` to control storage and export paths. See [docs/configuration.md](docs/configuration.md) for the complete reference.

## Security Boundaries, Permissions & Known Limitations

- **Offline & Read-Only Input**: Zero HTTP, DNS, or WebSocket calls; does not connect to mailboxes, OA, or cloud services. Original EMLs and manifests are never modified; writes stay within `$DSH_LEGAL_HOME/exports/` and the local `legal` storage domain.
- **Parsing & Classification Scope**: Does not fetch mail automatically or parse DOCX/PDF attachment contents (metadata `name`/`sha256`/`size` only). Deduplication keys solely on `Message-ID`, and classification is keyword-based for human review rather than legal advice.
- **Verification Scope**: Validated on public/synthetic fixtures (including a public MIT NDA sample and 50 synthetic EMLs); sanitize production emails and keep human reviewers in the loop.

## Compatibility

| Dimension | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Host Services | `tools`, `storageDomain` |
| Runtime Dependencies | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## Extensions & Advanced Usage

- **Doctor-First Workflow**: Run `legal_intake_doctor` and `legal_conflict_check` before `legal_intake` and `legal_export_ledger` to catch malformed headers or 0-byte attachments prior to persistence.
- **Isolated Test Runs**: Set a temporary `DSH_LEGAL_HOME` or `DSH_HOME` to replay EML batches without touching your active profile.

## FAQ

**Are two emails with the same `Thread-Id` but different `Message-ID` deduplicated?**  
No. Deduplication keys strictly on `Message-ID`; shared threads are preserved as separate requests and flagged by `legal_intake_doctor` with `E_LEGAL_THREAD_REPEATED`.

**What if an email lacks `Message-ID` or `Thread-Id`?**  
A missing `Message-ID` falls back to a content hash (`mid-…`), and a missing `Thread-Id` falls back to `Message-ID`. Only missing `Subject` or `From` headers raise `E_LEGAL_EML_INVALID`.

**Can `request_id` prefix collisions overwrite an existing record?**  
No. `request_id` starts with `req_` plus the first 12 SHA-256 hex characters of `Message-ID` and automatically extends to 16, 24, or 32 characters if a collision occurs.

## Ecosystem & Interoperability

- Uses the `legal_*` tool namespace and an isolated `legal` (v1) storage domain. Pairs cleanly with [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause), [dsh-contract-suite](https://github.com/PerryLink/dsh-contract-suite), [dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance), and [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check).
- See [docs/family.md](docs/family.md) for the full 99-plugin PerryLink DSH catalog.

## Development & License

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` runs `lint`, `typecheck`, `test`, and `gate:sku09`. Licensed under [Apache License 2.0](LICENSE) (see also `NOTICE` and `THIRD-PARTY-NOTICES`). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
