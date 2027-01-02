# dsh-legal-intake

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Processamento local de EML e registro, zero rede

![Cartão de resultado dsh-legal-intake](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## Visão geral

`dsh-legal-intake` é um plugin local para DeepSeek Harness focado em triagem de demandas jurídicas e exportação de planilhas. Lê textos `.eml` locais e metadados de anexos, executa diagnóstico prévio, pré-checagem de conflito de partes, deduplicação por `Message-ID` e classificação determinística (`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`), exportando `intake-ledger.xlsx`.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. Valide com a amostra incluída:

```sh
node samples/quickstart/run.mjs --check
```

> **Escopo**: Analisa apenas `.eml` locais e metadados de anexos; nunca conecta a servidores IMAP/Exchange. Desinstalar: `dsh plugin --profile web remove dsh-legal-intake`.

## Recursos principais

- **Ingestão local de EML e deduplicação**: `legal_intake` extrai cabeçalhos e metadados, deduplica por `Message-ID` e grava em `requests`.
- **Classificação determinística**: Prioridade `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`.
- **Diagnóstico somente leitura**: `legal_intake_doctor` aponta cabeçalhos ausentes, IDs duplicados e anexos vazios/0 bytes.
- **Conflito de partes e exportação Excel**: `legal_conflict_check` sinaliza conflitos e `legal_export_ledger` gera `exports/intake-ledger.xlsx` com `sha256`.

## Como funciona

![Diagrama de fluxo dsh-legal-intake](docs/assets/dsh-legal-intake-flow-v5-light.svg)

`parseEml()` alimenta diagnósticos R0 (`doctor`, `conflict_check`) e persistência R1 (`legal_intake`), seguido de exportação Excel por `legal_export_ledger`.

![Saída quickstart dsh-legal-intake](docs/assets/quickstart.png)

## Comandos, ferramentas e interface

Registra 4 ferramentas locais:

| Ferramenta | Risco | Descrição |
|---|---|---|
| `legal_intake` | R1 escrita local | Analisa EML, classifica, deduplica por `Message-ID` e grava em `requests` |
| `legal_export_ledger` | R1 escrita local | Exporta `intake-ledger.xlsx` com contagem de linhas e `sha256` |
| `legal_intake_doctor` | R0 somente leitura | Verifica cabeçalhos ausentes, IDs duplicados e metadados de anexos |
| `legal_conflict_check` | R0 somente leitura | Normaliza nomes de partes e verifica conflitos |

Veja detalhes em [docs/configuration.md](docs/configuration.md).

## Configuração

Nenhuma chave Schemastery obrigatória. Use `DSH_LEGAL_HOME` e `DSH_HOME` para controlar caminhos locais. Consulte [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente local**: Zero chamadas de rede; grava apenas em `$DSH_LEGAL_HOME/exports/` e no domínio local `legal`.
- **Escopo**: Não lê o conteúdo de anexos DOCX/PDF; requer revisão humana e não é aconselhamento jurídico.

## Compatibilidade

| Dimensão | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Serviços host | `tools`, `storageDomain` |
| Dependências runtime | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## Extensões e uso avançado

- **Fluxo recomendado**: `legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger`.
- **Isolamento em testes**: Defina um `DSH_LEGAL_HOME` temporário para reproduções seguras.

## Perguntas frequentes

**Dois e-mails na mesma thread com `Message-ID` distintos são deduplicados?**
Não. A deduplicação usa apenas `Message-ID`; threads repetidas geram aviso `E_LEGAL_THREAD_REPEATED`.

**E se faltar `Message-ID`?**
Gera fallback `mid-…` por hash de conteúdo; apenas falta de `Subject` ou `From` gera `E_LEGAL_EML_INVALID`.

## Ecossistema e interoperabilidade

Usa `legal_*` e domínio `legal` (v1), integrando-se com `dsh-legal-clause`, `dsh-contract-suite`, `dsh-contract-stance` e `dsh-evidence-check`. Catálogo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

Licenciado sob [Apache License 2.0](LICENSE).
