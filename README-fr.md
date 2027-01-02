# dsh-legal-intake

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Traitement local EML & registre, zéro réseau

![Carte outil dsh-legal-intake](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## Présentation

`dsh-legal-intake` est un plugin local DeepSeek Harness dédié à la réception de demandes juridiques et à l'export de registre. Il analyse des fichiers `.eml` locaux et les métadonnées de pièces jointes, effectue un diagnostic préalable, un pré-contrôle de conflits de parties, une déduplication par `Message-ID` et un classement déterministe (`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`), puis exporte `intake-ledger.xlsx`.

## Démarrage rapide

1. Installez le plugin :

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. Vérifiez avec l'échantillon inclus :

```sh
node samples/quickstart/run.mjs --check
```

> **Périmètre** : Analyse uniquement des `.eml` locaux et métadonnées ; ne se connecte jamais à IMAP/Exchange. Désinstallation : `dsh plugin --profile web remove dsh-legal-intake`.

## Fonctionnalités clés

- **Ingestion EML et déduplication** : `legal_intake` analyse les en-têtes et pièces jointes, déduplique par `Message-ID` et enregistre dans `requests`.
- **Classement déterministe** : Ordre de priorité `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`.
- **Diagnostic en lecture seule** : `legal_intake_doctor` détecte en-têtes manquants, IDs dupliqués et pièces jointes vides/0 octet.
- **Conflits de parties et export Excel** : `legal_conflict_check` signale les conflits et `legal_export_ledger` génère `exports/intake-ledger.xlsx` avec `sha256`.

## Fonctionnement

![Diagramme de flux dsh-legal-intake](docs/assets/dsh-legal-intake-flow-v5-light.svg)

`parseEml()` alimente les diagnostics R0 (`doctor`, `conflict_check`) et la persistance R1 (`legal_intake`), suivis de l'export Excel par `legal_export_ledger`.

![Sortie quickstart dsh-legal-intake](docs/assets/quickstart.png)

## Commandes, outils et interface

Enregistre 4 outils locaux :

| Outil | Risque | Description |
|---|---|---|
| `legal_intake` | R1 écriture locale | Analyse EML, classe, déduplique par `Message-ID` et enregistre dans `requests` |
| `legal_export_ledger` | R1 écriture locale | Exporte `intake-ledger.xlsx` avec nombre de lignes et `sha256` |
| `legal_intake_doctor` | R0 lecture seule | Vérifie en-têtes manquants, IDs dupliqués et métadonnées |
| `legal_conflict_check` | R0 lecture seule | Normalise les noms des parties et pré-vérifie les conflits |

Référence complète dans [docs/configuration.md](docs/configuration.md).

## Configuration

Aucune clé Schemastery requise. Utilisez `DSH_LEGAL_HOME` et `DSH_HOME` pour configurer les chemins locaux. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Hors ligne et local** : Aucun appel réseau ; écriture limitée à `$DSH_LEGAL_HOME/exports/` et au domaine local `legal`.
- **Périmètre** : Ne lit pas le contenu DOCX/PDF des pièces jointes ; revue humaine requise, ne remplace pas un conseil juridique.

## Compatibilité

| Dimension | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Services hôte | `tools`, `storageDomain` |
| Dépendances runtime | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## Extensions et usage avancé

- **Flux recommandé** : `legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger`.
- **Isolation de test** : Pointez `DSH_LEGAL_HOME` vers un dossier temporaire.

## FAQ

**Deux e-mails du même fil avec des `Message-ID` différents sont-ils dédupliqués ?**
Non. Seul `Message-ID` déduplique ; un fil partagé remonte `E_LEGAL_THREAD_REPEATED`.

**Et si `Message-ID` manque ?**
Un identifiant `mid-…` est généré par empreinte ; seuls `Subject` ou `From` manquants lèvent `E_LEGAL_EML_INVALID`.

## Écosystème et interopérabilité

Utilise `legal_*` et le domaine `legal` (v1), en synergie avec `dsh-legal-clause`, `dsh-contract-suite`, `dsh-contract-stance` et `dsh-evidence-check`. Catalogue dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

Licence [Apache License 2.0](LICENSE).
