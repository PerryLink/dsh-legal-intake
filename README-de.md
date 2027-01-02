# dsh-legal-intake

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Rein lokale EML- & Registerverarbeitung, kein Netzwerk

![dsh-legal-intake Tool-Karte](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## Überblick

`dsh-legal-intake` ist ein lokales DeepSeek-Harness-Plugin für den Eingang rechtlicher Anfragen und Registerexport. Es liest lokale `.eml`-Texte und Anhang-Metadaten, führt Vorabdiagnosen, Interessenkonflikt-Vorprüfungen, Deduplizierung per `Message-ID` sowie deterministische Klassifikation (`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`) aus und exportiert `intake-ledger.xlsx`.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. Mitgeliefertes Beispiel prüfen:

```sh
node samples/quickstart/run.mjs --check
```

> **Grenzen**: Liest nur lokale `.eml`-Dateien und Anhang-Metadaten — verbindet sich nie mit IMAP/Exchange. Deinstallation: `dsh plugin --profile web remove dsh-legal-intake`.

## Kernfunktionen

- **Lokaler EML-Eingang & Deduplizierung**: `legal_intake` parst Header und Anhang-Metadaten, dedupliziert per `Message-ID` und speichert in `requests`.
- **Deterministische Klassifikation**: Priorität `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`.
- **Schreibgeschützte Vorabdiagnose**: `legal_intake_doctor` erkennt fehlende Header, doppelte IDs sowie leere/0-Byte-Anhänge.
- **Konfliktprüfung & Excel-Export**: `legal_conflict_check` meldet Parteienkonflikte; `legal_export_ledger` erzeugt `exports/intake-ledger.xlsx` samt `sha256`.

## Funktionsweise

![dsh-legal-intake Ablaufdiagramm](docs/assets/dsh-legal-intake-flow-v5-light.svg)

`parseEml()` speist R0-Diagnosen (`doctor`, `conflict_check`) und R1-Persistenz (`legal_intake`), gefolgt vom Excel-Export via `legal_export_ledger`.

![dsh-legal-intake Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Befehle, Tools und Oberfläche

Registriert 4 lokale Tools:

| Tool | Risiko | Beschreibung |
|---|---|---|
| `legal_intake` | R1 lokal schreiben | Parst EML, klassifiziert, dedupliziert nach `Message-ID` und speichert in `requests` |
| `legal_export_ledger` | R1 lokal schreiben | Exportiert `intake-ledger.xlsx` mit Zeilenzahl und `sha256` |
| `legal_intake_doctor` | R0 nur lesen | Prüft fehlende Header, doppelte IDs und Anhang-Metadaten |
| `legal_conflict_check` | R0 nur lesen | Normalisiert Partei-Namen und prüft Interessenkonflikte |

Vollständige Referenz in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Keine Schemastery-Schlüssel erforderlich. Pfade werden über `DSH_LEGAL_HOME` und `DSH_HOME` gesteuert. Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Offline & lokal**: Keine Netzwerkzugriffe; schreibt nur nach `$DSH_LEGAL_HOME/exports/` und in die lokale Domäne `legal`.
- **Grenzen**: Kein Parsing von DOCX/PDF-Anhanginhalten; menschliche Prüfung erforderlich, keine Rechtsberatung.

## Kompatibilität

| Dimension | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (angepasst an PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Host-Dienste | `tools`, `storageDomain` |
| Laufzeitabhängigkeiten | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## Erweiterungen und fortgeschrittene Nutzung

- **Empfohlener Ablauf**: `legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger`.
- **Test-Isolation**: Temporäres Verzeichnis in `DSH_LEGAL_HOME` setzen.

## FAQ

**Werden zwei Mails im selben Thread mit unterschiedlicher `Message-ID` dedupliziert?**
Nein. Entscheidend ist strikt die `Message-ID`; gemeinsame Threads melden `E_LEGAL_THREAD_REPEATED`.

**Was passiert bei fehlender `Message-ID`?**
Es wird automatisch `mid-…` per Inhalts-Hash erzeugt; nur fehlendes `Subject` oder `From` löst `E_LEGAL_EML_INVALID` aus.

## Ökosystem und Interoperabilität

Nutzt `legal_*` und Domäne `legal` (v1); kompatibel mit `dsh-legal-clause`, `dsh-contract-suite`, `dsh-contract-stance` und `dsh-evidence-check`. Katalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

Lizenziert unter [Apache License 2.0](LICENSE).
