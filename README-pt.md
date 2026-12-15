<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-legal-intake/main/docs/assets/dsh-legal-intake-tool-card-2026-12-13.png" width="100%" alt="Cartão real do resultado de dsh-legal-intake: a chamada legal_intake expandida na interface web do DeepSeek Harness, com os argumentos de entrada e o resultado de ingestão e desduplicação (intake 2 new / 1 dup; no mesmo turno reporta doctor 3 mensagens / 4 códigos e exporta um livro de 2 linhas)">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): renderização da interface web do resultado de <code>legal_intake</code> — no mesmo turno correm três chamadas reais por ordem: doctor (3 mensagens, 4 códigos de problema), intake (2 pedidos novos / 1 duplicado descartado) e export (um livro de 2 linhas); o cartão aberto mostra a entrada do intake (o corpo e os metadados dos anexos dos três EML sintéticos) e a saída <code>intake 2 new / 1 dup</code>. A sessão é um fixture construído a partir das saídas reais da ferramenta e carregado pelo host, não um mockup.</sub>

# dsh-legal-intake

Versão atual `0.2.11`。

**Transforme uma pilha de e-mails de solicitações jurídicas em um registro local revisável — deduplicado por Message-ID, sem rede e sem chamar modelo.**

Um plugin local de recepção de solicitações jurídicas para o DeepSeek Harness: analisa EML, classifica o tipo de solicitação, deduplica por Message-ID (repetições de thread só são sinalizadas pelo doctor) e exporta um registro Excel. Os originais são somente leitura e todo o resultado fica na sua máquina.

Última verificação: DeepSeek Harness `dsh-v0.3.0-rc.1` (2026-12-12).

[Instalar](#instalação-em-três-passos) · [Configuração](#configuração) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibilidade)
[![npm](https://img.shields.io/npm/v/dsh-legal-intake?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-legal-intake)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-legal-intake/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-legal-intake/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#compatibilidade)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-legal-intake?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-legal-intake/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-legal-intake?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-legal-intake)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-legal-intake?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-legal-intake?ref=badge)
[![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)
[![Gitee](https://img.shields.io/badge/Gitee-aggregate-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-plugins)

```sh
dsh plugin --profile <profile> add dsh-legal-intake
```

</div>

<sub>Plugin da comunidade, sem afiliação com a DeepSeek. Repositório canônico: <https://github.com/PerryLink/dsh-legal-intake> (repositórios com o mesmo nome em outras contas não são afiliados; o Gitee é um espelho agregado). Estado: alpha · verificado apenas com dados públicos/sintéticos · não GA — sem dados ou evidências de clientes, sem promessa de produção.</sub>

## O que é

Recebe e-mails EML com solicitações jurídicas, deduplica por Message-ID, classifica o tipo de solicitação e exporta um registro Excel. O plugin trabalha apenas na sua máquina: você (ou a sessão) entrega o texto EML e o manifesto de anexos ao `legal_intake`, que analisa os cabeçalhos, deduplica por `Message-ID`, classifica a solicitação em `NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER` por palavras-chave e grava cada solicitação no domínio de armazenamento local `legal`; em seguida `legal_export_ledger` exporta essa tabela para `$DSH_HOME/storages/dsh-legal-intake/exports/intake-ledger.xlsx`. Sem conexão com caixa de correio, sem rede, sem chamada a modelo, e o EML e o manifesto originais nunca são alterados.

- **Serve para**: algumas dezenas de EML com solicitações jurídicas de clientes ou fornecedores que precisam ser deduplicados por Message-ID (repetições de thread só são sinalizadas pelo doctor) e virar um registro que um colega possa revisar.
- **Não serve para**: ler uma caixa de correio automaticamente ou emitir opiniões jurídicas e decisões de aprovação por você; o pacote lê apenas os arquivos que você entrega.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-legal-intake/main/docs/assets/dsh-legal-intake-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-legal-intake/main/docs/assets/dsh-legal-intake-flow-v5-light.svg" width="100%" alt="Estrutura do dsh-legal-intake: um lote de EML é analisado uma vez por parseEml() (Subject e From obrigatórios, senão E_LEGAL_EML_INVALID; sem Message-ID usa-se um hash do conteúdo e sem Thread-Id recorre-se ao Message-ID); depois divide-se em dois portões: o lado somente leitura executa legal_intake_doctor (4 códigos para estas 3 mensagens) e legal_conflict_check (nomes normalizados, lados opostos em conflicts, o mesmo nome nos dois lados como E_LEGAL_PARTY_BOTH_SIDES); o lado de escrita local deduplica por Message-ID (3 mensagens → 2 novos pedidos / 1 duplicado), classifica na ordem NDA → MSA → CONTRACT_REVIEW → DISPUTE → COMPLIANCE → OTHER, grava as linhas na tabela requests do domínio legal e exporta intake-ledger.xlsx (planilha Requests, 2 linhas)">
</picture>

## Instalação em três passos

1. **Instale** (escolha um canal):

   ```sh
   # canal npm (recomendado; versões publicadas)
   dsh plugin --profile <profile> add dsh-legal-intake
   # canal git (main mais recente; equivalente a git+https://github.com/PerryLink/dsh-legal-intake.git)
   dsh plugin --profile <profile> add github:PerryLink/dsh-legal-intake
   # canal tarball: pnpm pack neste repositório e depois
   dsh plugin --profile <profile> add ./dsh-legal-intake-<version>.tgz
   ```

   O npm é recomendado; os demais canais servem para fixar versão ou instalar offline.

2. **Configuração mínima**: não há chaves de configuração do plugin — o `cordis.patch.yml` apenas `insert`a uma linha e os padrões funcionam. Só as variáveis de ambiente podem precisar de ajuste (ver "Configuração").

   ```yaml
   - insert:
       - id: dsh-legal-intake
         name: dsh-legal-intake
   ```

3. **Verifique que montou**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-legal-intake
   node samples/quickstart/run.mjs
   ```

   O quickstart lê os três EML sintéticos e o manifesto de anexos incluídos no pacote e chama, em ordem, `legal_intake_doctor → legal_intake → legal_export_ledger`. Dentro de uma sessão você também pode pedir direto (tradução do prompt de demonstração de `package.json`, `dsh.demo.prompt`):

   > Tenho um e-mail de solicitação jurídica de um cliente e o manifesto de anexos: deduplique por Message-ID, classifique o tipo de solicitação e exporte um registro.

   A saída deve terminar assim:

```text
dsh-legal-intake quickstart - synthetic EML batch (not a real mailbox)
messages 3: 2 new requests, 1 duplicate suppressed
request types: MSA=1, NDA=1
doctor issues: 4
  - E_LEGAL_ATTACHMENT_DUPLICATE
  - E_LEGAL_ATTACHMENT_EMPTY
  - E_LEGAL_MESSAGE_DUPLICATE
  - E_LEGAL_THREAD_REPEATED
ledger intake-ledger.xlsx: 2 rows
```

**Desinstalar**: `dsh plugin --profile <profile> remove dsh-legal-intake` (ou remova a linha do profile patch).

<details>
<summary>Instalar pelo mercado do DSH Desktop</summary>

Todos os plugins PerryLink estão no mercado integrado do DSH Desktop: **Mercado → Fontes → Adicionar fonte → colar** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ selecionar**. A instalação ainda exige a verificação de identidade npm do mercado e a sua confirmação.

</details>

## Recursos principais

- **Recepção local de EML** — `legal_intake` recebe um lote de textos EML e metadados de anexos, analisa `Subject` / `From` / `Date` / `Message-ID` / `Thread-Id`, deduplica por `Message-ID` e grava as solicitações novas na tabela `requests` do domínio local `legal`; um e-mail repetido conta apenas como duplicado e não cria linha nova.
- **Classificação do tipo de solicitação** — classifica por palavras-chave do assunto e do corpo em `NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`; vence a primeira correspondência e o que não casa vira `OTHER`.
- **Checagem prévia** — `legal_intake_doctor` revisa um lote em somente leitura: cabeçalhos ausentes, `Message-ID` duplicado, `Thread-Id` repetido, nomes de anexo duplicados ou vazios e anexos de 0 byte; devolve códigos estáveis sem lançar exceção nem gravar nada.
- **Pré-checagem de conflitos** — `legal_conflict_check` normaliza nomes de partes, verifica se a mesma parte fica em lados opostos entre um assunto novo e assuntos existentes e avisa quando uma parte aparece nos dois lados do assunto novo; é somente leitura e não substitui uma busca formal de conflitos.
- **Exportação do registro** — `legal_export_ledger` exporta a tabela `requests` para `intake-ledger.xlsx` (planilha `Requests`) e devolve caminho, número de linhas e SHA-256 do arquivo.
- **Totalmente local** — sem chamadas `fetch` / HTTP / DNS / WebSocket no código; não conecta a caixa de correio, OA ou nuvem, e não envia dados.
- **Erros legíveis** — todo erro é `<frase clara> (E_LEGAL_…) | próximo passo: <uma ação>`, para você agir direto.

### Superfície de ferramentas

Os nomes das ferramentas são API estável (coincidem com a saída do runtime e ficam em inglês); as descrições estão localizadas. Ferramentas que gravam são marcadas **R1 (gravação local)** e as somente leitura **R0**.

| Ferramenta | Propósito | Risco |
|---|---|---|
| `legal_intake` | Analisa EML, classifica a solicitação, deduplica por Message-ID e grava `requests`; devolve ids novos e duplicados | R1 gravação local |
| `legal_export_ledger` | Exporta `requests` como planilha `Requests`; devolve caminho, linhas e SHA-256 | R1 gravação local |
| `legal_intake_doctor` | Checagem prévia: cabeçalhos ausentes, Message-ID / thread duplicados, anexos duplicados / vazios / de 0 byte | R0 somente leitura |
| `legal_conflict_check` | Pré-checagem de conflitos entre um assunto novo e assuntos existentes: nomes normalizados, lados opostos, parte nos dois lados | R0 somente leitura |

### Entrada e saída

Entrada:

- Texto EML (UTF-8): no mínimo `Subject` e `From`; `Date`, `Message-ID` e `Thread-Id` são opcionais. Falta de `Subject` ou `From` lança `E_LEGAL_EML_INVALID`; falta de `Message-ID` usa um hash do conteúdo como `mid-…`, e falta de `Thread-Id` usa o `Message-ID`.
- Manifesto de anexos JSON: cada entrada traz apenas metadados `name` / `sha256` / `size`; o conteúdo dos anexos nunca é lido.
- Amostras incluídas em `samples/quickstart/input/`: 3 EML sintéticos + 1 manifesto de anexos, bem abaixo de 500 KB, publicados no pacote npm.
- Não há limite rígido de arquivos; para revisão humana recomendamos no máximo 50 e-mails e 200 linhas de manifesto por lote.

Saída:

- Um resumo no terminal: quantas mensagens foram lidas, quantas solicitações novas, quantos duplicados foram pulados e quantos problemas a checagem prévia encontrou.
- O registro: `$DSH_HOME/storages/dsh-legal-intake/exports/intake-ledger.xlsx`, planilha `Requests`, uma linha por solicitação (`request_id`, `subject`, `from`, `received_at`, `type`, `status`, `attachments`).
- Os registros de solicitação também são gravados na tabela `requests` do domínio local `legal`; `request_id` é `req_` mais os primeiros 12 caracteres hexadecimais do SHA-256 do `Message-ID` por padrão; se outro e-mail já usa esse prefixo, ele aumenta para 16/24/32 em vez de sobrescrever o registro antigo.
- O EML original e o manifesto de anexos nunca são alterados.

### Exemplos

Copie esta linha (tradução do prompt de demonstração de `package.json`, `dsh.demo.prompt`):

```text
Tenho um e-mail de solicitação jurídica de um cliente e o manifesto de anexos: deduplique por Message-ID, classifique o tipo de solicitação e exporte um registro.
```

Ou rode você mesmo (mockup ilustrativo (saída real renderizada): a captura vem deste comando):

```sh
node samples/quickstart/run.mjs
```

![Saída real do quickstart do dsh-legal-intake](https://raw.githubusercontent.com/PerryLink/dsh-legal-intake/main/docs/assets/quickstart.png)

*EML sintéticos → arquivo de referência `samples/quickstart/expected/result.json`; o comando e os hashes estão em `screenshots.json`.*

![Saída real do quickstart do dsh-legal-intake](https://raw.githubusercontent.com/PerryLink/dsh-legal-intake/main/docs/assets/dsh-legal-intake-demo.gif)

*Mockup ilustrativo: quadros animados renderizados a partir da saída real do comando neste repositório (não é uma captura de tela).*

`--check` recalcula e compara campo a campo com o arquivo de referência, terminando com `quickstart ok`: 3 EML sintéticos geram 2 solicitações novas, 1 duplicado, 4 problemas de checagem prévia e 2 linhas de registro.

*Observed from `samples/quickstart/expected/result.json` (= a saída de `node samples/quickstart/run.mjs --json`); as asserções estão em `test/quickstart.test.mjs`.*

### Exemplo com fixture

Entrada: [`fixtures/public/mit/sample_nda.txt`](https://github.com/PerryLink/dsh-legal-intake/blob/main/fixtures/public/mit/sample_nda.txt) (amostra pública de NDA com licença MIT, envolvida em um envelope EML e exercitada por `test/public-nda-intake.test.mjs`; classificada como `NDA`).

Comando: `pnpm test`

Linha de aceitação (a linha `SKU-09-A01` de `ACCEPTANCE.csv`; as sete linhas completas estão em "Dados medidos"):

```csv
req_id,metric,threshold,actual,pass,source,counted
SKU-09-A01,邮件入库（50）,50/50,50,true,public/synthetic,false
```

*É uma linha de aceitação respaldada por fixture, não uma execução de cliente; nenhuma saída é inventada.*

## Dados medidos

A suíte de aceitação pública/sintética é reproduzida com `scripts/acceptance.mjs`; o detalhe está em `ACCEPTANCE.csv`. Estas são as sete linhas, citadas literalmente (o arquivo completo também traz `script` e `evidence_sha256`):

```csv
req_id,metric,threshold,actual,pass,source,counted
SKU-09-A01,邮件入库（50）,50/50,50,true,public/synthetic,false
SKU-09-A02,线程/Message-ID 去重,5/5,5,true,public/synthetic,false
SKU-09-A03,台账行,50,50,true,public/synthetic,false
SKU-09-A04,台账 sheet,1,1,true,public/synthetic,false
SKU-09-A05,入库前 EML 体检,2,2,true,public/synthetic,false
SKU-09-A06,冲突预检,1,1,true,public/synthetic,false
PS1-QS01,quickstart 样例与金标一致,1/1,1,true,synthetic/quickstart,true
```

`PS1-QS01` é uma reprodução local da amostra incluída (`counted=true`); as demais linhas SKU são checagens com fixtures públicas/sintéticas (`counted=false`). O `EVIDENCE.md` registra o mesmo lote sintético: 0 caixas de correio reais, 50 EML sintéticos + 5 mensagens reenviadas. Nada disso é uma execução de cliente e nenhuma saída é inventada.

Amostras públicas: `samples/quickstart/` é publicado no pacote npm e `node samples/quickstart/run.mjs --check` reproduz seu arquivo de referência; `fixtures/` existe apenas no repositório (incluindo a amostra MIT NDA acima) e não faz parte do tarball npm.

## Configuração

Este plugin não tem chaves de configuração Schemastery: o `cordis.patch.yml` apenas `insert`a uma linha (`id: dsh-legal-intake`) e os padrões funcionam. O que você pode ajustar são duas variáveis de ambiente e os argumentos das ferramentas.

| Variável | Padrão | Significado |
|---|---|---|
| `DSH_LEGAL_HOME` | `$DSH_HOME/storages/dsh-legal-intake` | Diretório base do armazenamento local e das exportações; sem `DSH_HOME` cai em `storages/dsh-legal-intake` sob o cwd do processo anfitrião |
| `DSH_HOME` | padrão do host | Diretório pai do caminho acima; em testes aponte para um diretório temporário para não gravar em um perfil real |

Argumentos de ferramenta mais usados:

| Parâmetro | Padrão | Aplica-se a | Significado |
|---|---|---|---|
| `messages[].eml_text` | obrigatório | `legal_intake` / `legal_intake_doctor` | Texto EML completo em UTF-8; precisa conter `Subject` e `From` |
| `messages[].attachments[]` | `[]` | `legal_intake` / `legal_intake_doctor` | Metadados de anexo `name` / `sha256` / `size`; o conteúdo não é lido |
| `new_parties[]` | obrigatório | `legal_conflict_check` | Partes do assunto novo: `name` + `role` (`client` / `adverse`) |
| `existing[]` | obrigatório | `legal_conflict_check` | Assuntos existentes: `matter_id` + `parties[]` (também `name` / `role`) |

<details>
<summary>Códigos de erro e solução de problemas</summary>

Todo erro é lido como `<frase clara> (E_LEGAL_…) | próximo passo: <uma ação>`. Códigos comuns:

| Código | Quando aparece | Próximo passo |
|---|---|---|
| `E_LEGAL_EML_INVALID` | O e-mail não tem `Subject` ou `From` (é lançado) | Acrescente os dois cabeçalhos ou comece pela amostra incluída |
| `E_LEGAL_LEDGER_FAILED` | O registro não pode ser gravado (`legal_export_ledger` lança) | Confirme que o diretório de exportação é gravável e repita |
| `E_LEGAL_MESSAGE_DUPLICATE` | A checagem encontra `Message-ID` duplicado (tratado como reenvio) | Confirme se é reenvio; para solicitação nova peça um e-mail novo |
| `E_LEGAL_THREAD_REPEATED` | Dois e-mails diferentes compartilham um `Thread-Id` | Revise o id da thread; cadeias não relacionadas precisam de ids próprios |
| `E_LEGAL_ATTACHMENT_NAME_EMPTY` | Uma entrada do manifesto não tem nome de arquivo | Acrescente o nome ou remova a entrada |
| `E_LEGAL_ATTACHMENT_DUPLICATE` | Um e-mail tem dois anexos com o mesmo nome | Dê nomes diferentes ou remova o duplicado |
| `E_LEGAL_ATTACHMENT_EMPTY` | Uma entrada do manifesto é um anexo de 0 byte | Reenvie o anexo ou remova-o do manifesto |
| `E_LEGAL_PARTY_BOTH_SIDES` | Uma parte é cliente e adversa ao mesmo tempo no assunto novo | Confirme o papel e deixe só um lado antes de repetir |

Os passos por sintoma / causa / ação estão em [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md).

</details>

## FAQ

<details>
<summary>Não instala — e agora?</summary>

Confirme DSH `>=0.2.1-rc.3 <0.4.0 || >=0.2.3-0 <0.3.0-0` e Node `>=24.9.0 <25`, e tente de novo com um `DSH_HOME` novo; os passos completos estão em [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md).

</details>

<details>
<summary>Por que o mesmo e-mail entra só uma vez?</summary>

A deduplicação é por `Message-ID`, então um e-mail reenviado conta como duplicado em vez de solicitação nova; o `legal_intake_doctor` também avisa sobre `Message-ID` duplicados e `Thread-Id` repetidos. Atenção: dois e-mails com o mesmo `Thread-Id` mas `Message-ID` diferente não são deduplicados; a checagem apenas informa `E_LEGAL_THREAD_REPEATED`.

</details>

<details>
<summary>O que acontece se o manifesto de anexos não bater?</summary>

A checagem devolve `E_LEGAL_ATTACHMENT_DUPLICATE` (mesmo nome) e `E_LEGAL_ATTACHMENT_EMPTY` (0 byte); corrija o manifesto conforme a sugestão — os anexos originais não são tocados.

</details>

<details>
<summary>Dá para processar meus e-mails reais?</summary>

Roda localmente, mas o pacote é alpha e verificado apenas com dados públicos/sintéticos; não constitui opinião jurídica. Anonimize os e-mails reais antes de usar e mantenha um revisor humano.

</details>

<details>
<summary>Ele acessa a rede ou envia e-mails?</summary>

Não. A análise, a deduplicação e a exportação do registro acontecem na sua máquina; o código não tem chamadas HTTP / DNS / WebSocket e os metadados de demonstração do `package.json` declaram `network: false`.

</details>

## Limites de segurança

- **Sem rede e sem chamada a modelo.** O código não contém chamadas `fetch` / HTTP / DNS / WebSocket; os metadados de demonstração do `package.json` declaram `network: false`. Entrada e saída ficam locais.
- **Entrada somente leitura.** As ferramentas recebem texto EML e um JSON de manifesto, não leem outros diretórios e nunca reescrevem um original; dos anexos usam apenas metadados `name` / `sha256` / `size`.
- **Gravações limitadas.** As gravações caem apenas sob `$DSH_LEGAL_HOME` (padrão `$DSH_HOME/storages/dsh-legal-intake`) em `exports/` e na tabela `requests` do domínio local `legal`.
- **Proteção contra duplicados.** Se um `Message-ID` já existe na tabela `requests`, o `legal_intake` apenas o conta como duplicado: nem linha nova, nem sobrescrita.
- **Falhas barulhentas.** Cabeçalhos ausentes e falhas de exportação lançam erros com código; a checagem prévia e a pré-checagem de conflitos devolvem códigos estáveis em vez de pular em silêncio.
- **Sem superfície oculta.** Sem conexão com caixa de correio / OA / nuvem e sem registrar comandos, slots de cliente, rotas `webServer` ou chaves de serviço; o host monta apenas `tools` e `storageDomain`, sem ferramentas R2/R3.

## Permissões e dados

- **Leitura**: o texto EML e o manifesto de anexos que você indicar (a sessão lê e passa como argumentos); nenhum outro diretório.
- **Gravação**: `$DSH_HOME/storages/dsh-legal-intake` (`exports/intake-ledger.xlsx`) e o domínio local `legal`; os arquivos originais não são tocados.
- **Rede**: não (sem chamadas HTTP / DNS / WebSocket no código).
- **Sistemas externos**: nenhum (sem caixa de correio, OA ou nuvem; sem envio).
- **Fronteira de dados**: apenas amostras públicas/sintéticas; sem dados ou evidências de clientes.

Ferramentas que gravam são marcadas **R1 (gravação local)** e as somente leitura **R0**; ver "Superfície de ferramentas".

## Limitações conhecidas

- **Verificado apenas com dados públicos/sintéticos.** Todas as linhas de aceitação vêm de fixtures públicas ou sintéticas (`counted=false` nas linhas SKU de `ACCEPTANCE.csv`; `PS1-QS01` é uma reprodução local da amostra com `counted=true`); sem dados ou evidências de clientes.
- **Alpha / parcial / não contabilizado / não GA.** Sem promessa de produção e sem conclusão jurídica, de aprovação ou de transação.
- **Sem leitura automática da caixa de correio.** Não conecta a caixas, OA ou nuvem; o texto EML e o manifesto precisam ser fornecidos por você (ou pela sessão).
- **Anexos apenas como metadados.** Não analisa conteúdo docx / pdf nem de outros anexos; anexos duplicados, sem nome ou de 0 byte são apenas reportados como problemas de checagem prévia.
- **Análise EML leve.** Só `Subject` / `From` são exigidos; cabeçalhos dobrados RFC 5322 e encoded-words RFC 2047 são decodificados, e metadados de anexos de `multipart/*` simples (nome, SHA-256, tamanho; base64/quoted-printable) são extraídos sem analisar o conteúdo; o corpo continua sendo tratado como texto simples. Sem `Message-ID`, usa-se um hash do conteúdo; sem `Thread-Id`, usa-se o `Message-ID`.
- **Classificação por palavras-chave.** Tenta `NDA` → `MSA` → revisão → disputa → conformidade em ordem e fica com a primeira correspondência, caindo em `OTHER`; pode errar.
- **Deduplicação só por `Message-ID`.** Um e-mail novo da mesma thread com outro `Message-ID` não é deduplicado; a checagem apenas informa `E_LEGAL_THREAD_REPEATED`.
- **Armazenamento JSON KV.** O domínio `legal` (version 1) tem uma única tabela `requests`, sem chaves estrangeiras, transações entre tabelas ou migrações; `request_id` usa por padrão os primeiros 12 caracteres hexadecimais do hash do `Message-ID` e aumenta automaticamente em caso de colisão de prefixo.
- **Sem interface de cliente.** O pacote é somente host e não registra slots nem pacotes de cliente; tudo passa pela superfície de ferramentas.
- **Limites exatos.** Os limites por ferramenta são exatamente a tabela "Superfície de ferramentas" mais `ACCEPTANCE.csv`.

## Interoperabilidade com outros plugins do DSH

- **Nomes de ferramenta com namespace.** Todas as ferramentas ficam sob `legal_*` e não ocupam nomes nus de ferramentas embutidas ou de outros plugins.
- **Não ocupa superfícies do host.** Não registra comandos, slots de cliente, rotas `webServer` ou chaves de serviço; apenas injeta os serviços `tools` e `storageDomain`.
- **Domínio de armazenamento independente.** Usa um único domínio, `legal` (version 1); o encerramento é um effect do Cordis, então parar ou recarregar o plugin o desfaz.
- **Responsabilidades complementares.** A revisão de cláusulas fica com [`dsh-legal-clause`](https://github.com/PerryLink/dsh-legal-clause) e o fluxo contratual completo com [`dsh-contract-suite`](https://github.com/PerryLink/dsh-contract-suite); postura de cláusulas e listas de evidência ficam com [`dsh-contract-stance`](https://github.com/PerryLink/dsh-contract-stance) e [`dsh-evidence-check`](https://github.com/PerryLink/dsh-evidence-check). Cada um é um pacote separado, instalado só quando necessário.

## Compatibilidade

| Superfície | Estado |
|---|---|
| Harness | DeepSeek Harness `>=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0` (`engines.dsh` do `package.json`) |
| Node | `>=24.9.0 <25` (`.nvmrc`: 24) |
| Plataformas | Onde o DSH rodar; apenas arquivos locais |
| Dados | Sem rede, sem chamada a modelo, sem envio |

## Ecossistema e qualidade

- [Espelho agregado no Gitee](https://gitee.com/perrylink/dsh-plugins) (vários plugins arquivados juntos; o GitHub é a referência)
- [Página do plugin no dshfind](https://dshfind.com/plugins/PerryLink/dsh-legal-intake) (instalações e ranking)
- [DSH Market](https://dsh.market/) (listado)
- **Canal da loja 1024**: `npm i -g dsh1024` uma vez e depois `dsh1024 plugin --profile <profile> add dsh-legal-intake` (conta para o ranking de instalações do [deepseek1024.com](https://deepseek1024.com))
- Documentação: [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md) · [`PRIVACY.md`](PRIVACY.md) · [`SECURITY.md`](SECURITY.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`CHANGELOG.md`](CHANGELOG.md)
- Índices: [Índice de domínio](https://perrylink.github.io/dsh-plugins/) · [Família de checkers](https://perrylink.github.io/zh/checkers/) · [Família principal](https://github.com/PerryLink/dsh-kit)

### Trabalho relacionado e verificadores

Pacotes irmãos e índices de família: [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause) · [dsh-contract-suite](https://github.com/PerryLink/dsh-contract-suite)

Cada verificador é um pacote separado com seu próprio rule pack e versão; instale só os que precisar:

| Pacote | Por que é relevante |
|---|---|
| [`dsh-contract-stance`](https://github.com/PerryLink/dsh-contract-stance) | Registro de postura de cláusulas quando a recepção vira revisão de contrato |
| [`dsh-evidence-check`](https://github.com/PerryLink/dsh-evidence-check) | Completude da lista de evidências quando a solicitação vira disputa |

## Desenvolvimento

```sh
pnpm install --frozen-lockfile
pnpm build && pnpm lint && pnpm typecheck && pnpm test   # build tsc + node --test (7 arquivos / 14 casos)
pnpm gate:sku09                                          # portão de aceitação (ACCEPTANCE.csv)
node scripts/acceptance.mjs                              # repetir a aceitação pública/sintética
node samples/quickstart/run.mjs                          # resumo da amostra sintética
node samples/quickstart/run.mjs --check                  # comparar campo a campo com o arquivo de referência
```

| Caminho | Conteúdo |
|---|---|
| `src/core/` | Análise EML, classificação de solicitações e textos de erro (`parseEml` / `classify` / `intakeErrorMessage`) |
| `src/plugin/` | Face host: `index.ts` registra as ferramentas, `storage.ts` define o domínio `legal`, `tools.ts` contém as quatro ferramentas |
| `lib/` | Saída do `tsc`, ou seja, o conteúdo publicado no npm |
| `samples/quickstart/` | Amostra sintética incluída + arquivo de referência `expected/result.json` |
| `fixtures/` | Fixtures públicas apenas do repositório (a amostra MIT NDA; não estão no tarball npm) |
| `scripts/` | Scripts de build / verificação / aceitação e o gerador de imagens do README |
| `test/` | `node --test` (7 arquivos / 14 casos) |

O hero do README é agora uma **captura real do cartão de resultado da ferramenta**, `docs/assets/dsh-legal-intake-tool-card-2026-12-13.png`: a saída real da ferramenta sobre a amostra incluída em `samples/quickstart` foi transformada por `make-session.mjs` numa sessão fixture v4 validada pelo host, renderizada pela interface web do DSH v0.3.0-rc.1 num `DSH_HOME` isolado e capturada com Playwright (2026-12-13; pipeline de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Os banners hero antigos gerados, o diagrama de fluxo e as imagens de demonstração permanecem em `docs/assets/` para ligações externas.

O código TypeScript fica em `src/` e a saída de build em `lib/`. Versão atual do repositório `0.2.11`; `node --test test/*.test.mjs` passa (7 arquivos / 14 casos, 0 falhas). As imagens do README são geradas programaticamente por [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) — o banner hero com Pillow (quatro arquivos, zh/en × claro/escuro) e o diagrama de estrutura como SVG escrito à mão (flow-v5 claro e escuro) — e é seguro executar de novo; o antigo `dsh-legal-intake-flow-{light,dark}.svg` de versão única e as capturas de terminal ficam em `docs/assets/` para os links existentes, enquanto os READMEs referenciam apenas as imagens novas.

Topics: `deepseek-harness`, `dsh`, `dsh-plugin`, `legal`, `intake`, `contract`, `perrylink`, `eml`

## Família e agradecimentos

Este projeto faz parte da família de plugins do DeepSeek Harness mantida pela [PerryLink](https://github.com/PerryLink) (todos Apache-2.0). Se for útil, **uma estrela ajuda a próxima pessoa a encontrá-lo** — nada fica bloqueado por trás dela.

- [@PerryLink](https://github.com/PerryLink) — criador e mantenedor: análise EML e deduplicação por Message-ID, classificação de solicitações, checagem prévia, pré-checagem de conflitos, exportação do registro, a suíte de quickstart e aceitação, e a documentação em cinco idiomas.
- Índices da família de domínio e principal: [Índice de domínio](https://perrylink.github.io/dsh-plugins/) · [Família principal](https://github.com/PerryLink/dsh-kit).

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## Licença

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-legal-intake contributors; veja também `NOTICE` e `THIRD-PARTY-NOTICES`.

<p align="center"><sub>Apache-2.0 · Plugin da comunidade, sem afiliação com a DeepSeek.</sub></p>
