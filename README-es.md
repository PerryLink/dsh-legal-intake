# dsh-legal-intake

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado a PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Procesamiento local de EML y registro, cero red

![Tarjeta de resultado dsh-legal-intake](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## Descripción general

`dsh-legal-intake` es un complemento local para DeepSeek Harness orientado a la recepción de solicitudes legales y exportación de registros. Analiza correos `.eml` locales y manifiestos de adjuntos, ejecuta diagnósticos previos, precomprobación de conflictos de partes, deduplicación por `Message-ID` y clasificación determinista (`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`), y exporta `intake-ledger.xlsx`.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. Verifica con la muestra incluida:

```sh
node samples/quickstart/run.mjs --check
```

> **Nota de alcance**: Analiza solo `.eml` locales y metadatos de adjuntos; nunca se conecta a IMAP ni Exchange. Desinstalar: `dsh plugin --profile web remove dsh-legal-intake`.

## Capacidades principales

- **Recepción EML y deduplicación**: `legal_intake` extrae cabeceras y metadatos de adjuntos, deduplica por `Message-ID` y guarda en `requests`.
- **Clasificación determinista**: Prioridad `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`.
- **Diagnóstico de solo lectura**: `legal_intake_doctor` detecta cabeceras faltantes, IDs duplicados y adjuntos vacíos o de 0 bytes.
- **Precomprobación de conflictos y exportación Excel**: `legal_conflict_check` señala conflictos de partes y `legal_export_ledger` exporta `exports/intake-ledger.xlsx` con `sha256`.

## Cómo funciona

![Diagrama de flujo dsh-legal-intake](docs/assets/dsh-legal-intake-flow-v5-light.svg)

`parseEml()` alimenta diagnósticos R0 (`doctor`, `conflict_check`) y persistencia R1 (`legal_intake`), seguido de exportación Excel mediante `legal_export_ledger`.

![Salida quickstart dsh-legal-intake](docs/assets/quickstart.png)

## Comandos, herramientas e interfaz

Registra 4 herramientas locales:

| Herramienta | Riesgo | Descripción |
|---|---|---|
| `legal_intake` | R1 escritura local | Analiza EML, clasifica, deduplica por `Message-ID` y guarda en `requests` |
| `legal_export_ledger` | R1 escritura local | Exporta `intake-ledger.xlsx` con recuento de filas y `sha256` |
| `legal_intake_doctor` | R0 solo lectura | Revisa cabeceras faltantes, IDs duplicados y metadatos de adjuntos |
| `legal_conflict_check` | R0 solo lectura | Normaliza nombres de partes y detecta conflictos |

Consulta [docs/configuration.md](docs/configuration.md) para parámetros y códigos de error.

## Configuración

No requiere claves Schemastery. Usa `DSH_LEGAL_HOME` y `DSH_HOME` para definir rutas locales. Ver [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo local**: Sin llamadas HTTP/DNS/WebSocket; escribe únicamente en `$DSH_LEGAL_HOME/exports/` y el dominio local `legal`.
- **Alcance**: No analiza contenido DOCX/PDF de adjuntos; requiere revisión humana y no constituye asesoramiento legal.

## Compatibilidad

| Dimensión | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado a PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Servicios host | `tools`, `storageDomain` |
| Dependencias runtime | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## Extensiones y uso avanzado

- **Flujo recomendado**: `legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger`.
- **Aislamiento de pruebas**: Define un `DSH_LEGAL_HOME` temporal para pruebas sin afectar el perfil activo.

## Preguntas frecuentes

**¿Se deduplican dos correos del mismo hilo con distinto `Message-ID`?**
No. La deduplicación se basa estrictamente en `Message-ID`; los hilos repetidos se señalan con `E_LEGAL_THREAD_REPEATED`.

**¿Qué ocurre si falta `Message-ID`?**
Se genera `mid-…` por hash del contenido; solo la ausencia de `Subject` o `From` lanza `E_LEGAL_EML_INVALID`.

## Ecosistema e interoperabilidad

Usa `legal_*` y el dominio `legal` (v1), integrándose con `dsh-legal-clause`, `dsh-contract-suite`, `dsh-contract-stance` y `dsh-evidence-check`. Catálogo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

Licencia [Apache License 2.0](LICENSE).
