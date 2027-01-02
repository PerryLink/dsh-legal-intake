# Screenshot Storyboard — dsh-legal-intake

## Shot 1: Tool Result Card (`docs/assets/dsh-legal-intake-tool-card-2026-12-13.png`)
- **Goal**: Show `legal_intake_doctor`, `legal_intake`, and `legal_export_ledger` running in DeepSeek Harness Web UI.
- **Key elements visible**: Deduplicated request count, classification breakdown, and `intake-ledger.xlsx` `sha256`.

## Shot 2: Quickstart Terminal Output (`docs/assets/quickstart.png`)
- **Goal**: Show `node samples/quickstart/run.mjs --check` matching `samples/quickstart/expected/result.json`.

## Shot 3: Workflow Diagram (`docs/assets/dsh-legal-intake-flow-v5-light.svg`)
- **Goal**: Illustrate `parseEml()` -> R0 diagnostics (`doctor`, `conflict_check`) & R1 persistence (`legal_intake` -> `requests`) -> `legal_export_ledger` Excel export.
