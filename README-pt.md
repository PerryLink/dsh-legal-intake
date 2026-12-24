# dsh-legal-intake

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Local EML & ledger processing only, no network calls, no model calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,485** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-legal-intake); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

![dsh-legal-intake tool result card screenshot](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## Visão geral

`dsh-legal-intake` é um plugin local de triagem de solicitações jurídicas e exportação de registro para DeepSeek Harness. Ele analisa texto EML fornecido pelo usuário e manifestos de metadados de anexos, executa diagnósticos pré-recepção e pré-verificações de conflito de partes, deduplica solicitações por `Message-ID`, classifica tipos de solicitação (`NDA`, `MSA`, `CONTRACT_REVIEW`, `DISPUTE`, `COMPLIANCE`, `OTHER`), persiste registros no domínio local `legal` e exporta `intake-ledger.xlsx`.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. Configuração mínima (`cordis.patch.yml`, requer serviços do host `tools` e `storageDomain`):

```yaml
- insert:
    - id: dsh-legal-intake
      name: dsh-legal-intake
```

3. Verifique com a amostra incluída:

```sh
node samples/quickstart/run.mjs --check
```

Desinstale com `dsh plugin --profile web remove dsh-legal-intake`.

## Recursos principais

- **Recepção local de EML e deduplicação**: `legal_intake` analisa `Subject`, `From`, `Date`, `Message-ID` e `Thread-Id` (suportando cabeçalhos dobrados RFC 5322, palavras codificadas RFC 2047 e metadados simples de anexos `multipart/*`), deduplica por `Message-ID` e armazena novas solicitações na tabela `requests` do domínio `legal`.
- **Classificação determinística de solicitações**: Combina palavras-chave no assunto e no corpo em ordem de prioridade (`NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`).
- **Diagnóstico pré-recepção somente leitura**: `legal_intake_doctor` sinaliza cabeçalhos ausentes, `Message-ID`/`Thread-Id` duplicados e anexos duplicados/vazios/0-byte com códigos de erro estáveis sem gravar no armazenamento.
- **Pré-verificação de conflito de partes**: `legal_conflict_check` normaliza nomes de partes para sinalizar sobreposições adversas em relação a casos existentes e partes com papel duplo em um novo caso.
- **Exportação Excel verificável**: `legal_export_ledger` exporta `exports/intake-ledger.xlsx` (aba `Requests`) e retorna o caminho, contagem de linhas e `sha256` do arquivo.

## Como funciona

![dsh-legal-intake workflow diagram](docs/assets/dsh-legal-intake-flow-v5-light.svg)

O texto EML recebido é analisado via `parseEml()` e roteado em duas vias: diagnósticos R0 somente leitura (`legal_intake_doctor`, `legal_conflict_check`) e persistência R1 (`legal_intake` com deduplicação e classificação em `requests`), seguido por `legal_export_ledger` para exportação em Excel.

![dsh-legal-intake quickstart terminal output](docs/assets/quickstart.png)

## Comandos, ferramentas e interface

Este é um plugin de ferramentas exclusivo do host, sem comandos slash, rotas web ou slots de UI do cliente. Ele registra 4 ferramentas:

| Ferramenta | Nível de risco | Descrição |
|---|---|---|
| `legal_intake` | R1 escrita local | Analisa EMLs, classifica solicitações, deduplica por `Message-ID` e grava em `requests` |
| `legal_export_ledger` | R1 escrita local | Exporta `requests` para `intake-ledger.xlsx` com contagem de linhas e `sha256` |
| `legal_intake_doctor` | R0 somente leitura | Verifica cabeçalhos ausentes, `Message-ID`/`Thread-Id` duplicados e problemas em metadados de anexos |
| `legal_conflict_check` | R0 somente leitura | Normaliza nomes de partes e pré-verifica conflitos de partes adversas e de papel duplo |

Veja [docs/configuration.md](docs/configuration.md) para parâmetros e todos os 8 códigos de erro.

## Configuração

Nenhuma chave de configuração Schemastery é necessária. Use `DSH_LEGAL_HOME` (padrão `$DSH_HOME/storages/dsh-legal-intake`) e `DSH_HOME` para controlar os caminhos de armazenamento e exportação. Veja [docs/configuration.md](docs/configuration.md) para a referência completa.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e entrada somente leitura**: Zero chamadas HTTP, DNS ou WebSocket; não se conecta a caixas de e-mail, OA ou serviços em nuvem. EMLs e manifestos originais nunca são modificados; gravações permanecem em `$DSH_LEGAL_HOME/exports/` e no domínio local `legal`.
- **Escopo de análise e classificação**: Não busca e-mails automaticamente nem analisa conteúdo de anexos DOCX/PDF (apenas metadados `name`/`sha256`/`size`). A deduplicação usa apenas `Message-ID`, e a classificação é baseada em palavras-chave para revisão humana, não sendo aconselhamento jurídico.
- **Escopo de verificação**: Validado em fixtures públicos/sintéticos (incluindo uma amostra pública de NDA sob licença MIT e 50 EMLs sintéticos); higienize e-mails de produção e mantenha revisores humanos no circuito.

## Compatibilidade

| Dimensão | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Serviços do host | `tools`, `storageDomain` |
| Dependências de execução | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## Extensões e uso avançado

- **Fluxo Doctor primeiro**: Execute `legal_intake_doctor` e `legal_conflict_check` antes de `legal_intake` e `legal_export_ledger` para detectar cabeçalhos malformados ou anexos de 0 byte antes da persistência.
- **Execuções de teste isoladas**: Defina um `DSH_LEGAL_HOME` ou `DSH_HOME` temporário para reproduzir lotes de EML sem afetar seu perfil ativo.

## Perguntas frequentes

**Dois e-mails com o mesmo `Thread-Id` mas `Message-ID` diferente são deduplicados?**  
Não. A deduplicação usa estritamente `Message-ID`; threads compartilhadas são preservadas como solicitações separadas e sinalizadas por `legal_intake_doctor` com `E_LEGAL_THREAD_REPEATED`.

**E se um e-mail não tiver `Message-ID` ou `Thread-Id`?**  
Um `Message-ID` ausente recorre a um hash de conteúdo (`mid-…`), e um `Thread-Id` ausente recorre ao `Message-ID`. Apenas cabeçalhos `Subject` ou `From` ausentes geram `E_LEGAL_EML_INVALID`.

**Colisões de prefixo em `request_id` podem sobrescrever um registro existente?**  
Não. `request_id` começa com `req_` mais os primeiros 12 caracteres hexadecimais SHA-256 de `Message-ID` e estende-se automaticamente para 16, 24 ou 32 caracteres se ocorrer colisão.

## Ecossistema e interoperabilidade

- Usa o namespace de ferramentas `legal_*` e um domínio de armazenamento isolado `legal` (v1). Integra-se bem com [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause), [dsh-contract-suite](https://github.com/PerryLink/dsh-contract-suite), [dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance) e [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check).
- Veja [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins PerryLink DSH.

## Desenvolvimento e licença

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` executa `lint`, `typecheck`, `test` e `gate:sku09`. Licenciado sob [Apache License 2.0](LICENSE) (veja também `NOTICE` e `THIRD-PARTY-NOTICES`). Plugin comunitário, não afiliado à DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
