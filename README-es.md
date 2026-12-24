# dsh-legal-intake

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Local EML & ledger processing only, no network calls, no model calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,485** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-legal-intake); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

![dsh-legal-intake tool result card screenshot](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## Descripción general

`dsh-legal-intake` es un complemento local de recepción de solicitudes legales y exportación de registro para DeepSeek Harness. Analiza texto EML proporcionado por el usuario y manifiestos de metadatos de adjuntos, ejecuta diagnósticos previos a la recepción y comprobaciones previas de conflicto de partes, deduplica solicitudes por `Message-ID`, clasifica tipos de solicitud (`NDA`, `MSA`, `CONTRACT_REVIEW`, `DISPUTE`, `COMPLIANCE`, `OTHER`), persiste registros en el dominio de almacenamiento local `legal` y exporta `intake-ledger.xlsx`.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. Configuración mínima (`cordis.patch.yml`, requiere los servicios del host `tools` y `storageDomain`):

```yaml
- insert:
    - id: dsh-legal-intake
      name: dsh-legal-intake
```

3. Verifica con la muestra incluida:

```sh
node samples/quickstart/run.mjs --check
```

Desinstala con `dsh plugin --profile web remove dsh-legal-intake`.

## Capacidades principales

- **Recepción local de EML y deduplicación**: `legal_intake` analiza `Subject`, `From`, `Date`, `Message-ID` y `Thread-Id` (admitiendo cabeceras plegadas RFC 5322, palabras codificadas RFC 2047 y metadatos simples de adjuntos `multipart/*`), deduplica por `Message-ID` y almacena nuevas solicitudes en la tabla `requests` del dominio `legal`.
- **Clasificación determinista de solicitudes**: Coincide palabras clave en asunto y cuerpo por orden de prioridad (`NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`).
- **Diagnóstico previo de solo lectura**: `legal_intake_doctor` señala cabeceras faltantes, `Message-ID`/`Thread-Id` duplicados y adjuntos duplicados/vacíos/de 0 bytes con códigos de error estables sin escribir en almacenamiento.
- **Pre-comprobación de conflicto de partes**: `legal_conflict_check` normaliza nombres de partes para detectar solapamientos adversos frente a asuntos existentes y partes con doble rol dentro de un nuevo asunto.
- **Exportación Excel verificable**: `legal_export_ledger` exporta `exports/intake-ledger.xlsx` (hoja `Requests`) y devuelve la ruta, el conteo de filas y el `sha256` del archivo.

## Cómo funciona

![dsh-legal-intake workflow diagram](docs/assets/dsh-legal-intake-flow-v5-light.svg)

El texto EML entrante se analiza mediante `parseEml()` y se dirige por dos vías: diagnósticos R0 de solo lectura (`legal_intake_doctor`, `legal_conflict_check`) y persistencia R1 (`legal_intake` con deduplicación y clasificación en `requests`), seguidos de `legal_export_ledger` para la exportación a Excel.

![dsh-legal-intake quickstart terminal output](docs/assets/quickstart.png)

## Comandos, herramientas e interfaz

Es un complemento de herramientas exclusivamente en el host, sin comandos slash, rutas web ni ranuras de interfaz de cliente. Registra 4 herramientas:

| Herramienta | Nivel de riesgo | Descripción |
|---|---|---|
| `legal_intake` | R1 escritura local | Analiza EMLs, clasifica solicitudes, deduplica por `Message-ID` y escribe en `requests` |
| `legal_export_ledger` | R1 escritura local | Exporta `requests` a `intake-ledger.xlsx` con conteo de filas y `sha256` |
| `legal_intake_doctor` | R0 solo lectura | Comprueba cabeceras faltantes, `Message-ID`/`Thread-Id` duplicados e incidencias de metadatos de adjuntos |
| `legal_conflict_check` | R0 solo lectura | Normaliza nombres de partes y pre-verifica conflictos de partes adversas y de doble rol |

Consulta [docs/configuration.md](docs/configuration.md) para ver los parámetros y los 8 códigos de error.

## Configuración

No se requieren claves de configuración de Schemastery. Usa `DSH_LEGAL_HOME` (por defecto `$DSH_HOME/storages/dsh-legal-intake`) y `DSH_HOME` para controlar las rutas de almacenamiento y exportación. Consulta [docs/configuration.md](docs/configuration.md) para la referencia completa.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y entrada de solo lectura**: Cero llamadas HTTP, DNS o WebSocket; no se conecta a buzones, OA ni servicios en la nube. Los EML y manifiestos originales nunca se modifican; las escrituras permanecen dentro de `$DSH_LEGAL_HOME/exports/` y el dominio de almacenamiento local `legal`.
- **Alcance de análisis y clasificación**: No obtiene correos automáticamente ni analiza contenidos de adjuntos DOCX/PDF (solo metadatos `name`/`sha256`/`size`). La deduplicación usa únicamente `Message-ID`, y la clasificación por palabras clave sirve para revisión humana, no como asesoramiento legal.
- **Alcance de verificación**: Validado en muestras públicas/sintéticas (incluyendo un NDA público bajo licencia MIT y 50 EMLs sintéticos); anonimiza los correos de producción y mantén revisores humanos en el ciclo.

## Compatibilidad

| Dimensión | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Servicios del host | `tools`, `storageDomain` |
| Dependencias en ejecución | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## Extensiones y uso avanzado

- **Flujo Doctor primero**: Ejecuta `legal_intake_doctor` y `legal_conflict_check` antes de `legal_intake` y `legal_export_ledger` para detectar cabeceras malformadas o adjuntos de 0 bytes antes de persistir.
- **Ejecuciones de prueba aisladas**: Define un `DSH_LEGAL_HOME` o `DSH_HOME` temporal para reproducir lotes de EML sin tocar tu perfil activo.

## Preguntas frecuentes

**¿Se deduplican dos correos con el mismo `Thread-Id` pero distinto `Message-ID`?**  
No. La deduplicación usa estrictamente `Message-ID`; los hilos compartidos se conservan como solicitudes separadas y `legal_intake_doctor` los marca con `E_LEGAL_THREAD_REPEATED`.

**¿Qué ocurre si un correo carece de `Message-ID` o `Thread-Id`?**  
Un `Message-ID` faltante recurre a un hash de contenido (`mid-…`), y un `Thread-Id` faltante recurre a `Message-ID`. Solo la ausencia de cabeceras `Subject` o `From` lanza `E_LEGAL_EML_INVALID`.

**¿Pueden las colisiones de prefijo de `request_id` sobrescribir un registro existente?**  
No. `request_id` comienza con `req_` más los primeros 12 caracteres hexadecimales SHA-256 de `Message-ID` y se amplía automáticamente a 16, 24 o 32 caracteres si ocurre una colisión.

## Ecosistema e interoperabilidad

- Usa el espacio de nombres de herramientas `legal_*` y un dominio de almacenamiento aislado `legal` (v1). Combina limpiamente con [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause), [dsh-contract-suite](https://github.com/PerryLink/dsh-contract-suite), [dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance) y [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check).
- Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de 99 complementos de PerryLink DSH.

## Desarrollo y licencia

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` ejecuta `lint`, `typecheck`, `test` y `gate:sku09`. Licenciado bajo [Apache License 2.0](LICENSE) (consulta también `NOTICE` y `THIRD-PARTY-NOTICES`). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
