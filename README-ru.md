# dsh-legal-intake

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (адаптировано к PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Только локальная обработка EML и реестра, без сети

![Карточка инструмента dsh-legal-intake](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## Обзор

`dsh-legal-intake` — локальный плагин DeepSeek Harness для приёма юридических запросов и экспорта реестра. Разбирает локальные `.eml` и метаданные вложений, выполняет предварительную диагностику, проверку конфликтов сторон, дедупликацию по `Message-ID` и детерминированную классификацию (`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`), сохраняя данные в локальный домен `legal` с экспортом `intake-ledger.xlsx`.

## Быстрый старт

1. Установите плагин:

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. Проверьте на встроенном примере:

```sh
node samples/quickstart/run.mjs --check
```

> **Границы**: Разбирает только локальные `.eml` и метаданные вложений; не подключается к IMAP/Exchange. Удаление: `dsh plugin --profile web remove dsh-legal-intake`.

## Основные возможности

- **Локальный приём EML и дедупликация**: `legal_intake` извлекает заголовки и метаданные, дедуплицирует по `Message-ID` и сохраняет в `requests`.
- **Детерминированная классификация**: Приоритет `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`.
- **Предварительная диагностика**: `legal_intake_doctor` находит пропущенные заголовки, дубликаты ID и пустые/0-байтные вложения.
- **Проверка конфликтов и экспорт Excel**: `legal_conflict_check` выявляет конфликты сторон, а `legal_export_ledger` выгружает `exports/intake-ledger.xlsx` с `sha256`.

## Как это работает

![Схема работы dsh-legal-intake](docs/assets/dsh-legal-intake-flow-v5-light.svg)

`parseEml()` передаёт данные в R0-диагностику (`doctor`, `conflict_check`) и R1-сохранение (`legal_intake`), после чего `legal_export_ledger` экспортирует Excel-реестр.

![Вывод quickstart dsh-legal-intake](docs/assets/quickstart.png)

## Команды, инструменты и интерфейс

Регистрирует 4 локальных инструмента:

| Инструмент | Риск | Описание |
|---|---|---|
| `legal_intake` | R1 локальная запись | Разбор EML, классификация, дедупликация по `Message-ID` и запись в `requests` |
| `legal_export_ledger` | R1 локальная запись | Экспорт `intake-ledger.xlsx` с числом строк и `sha256` |
| `legal_intake_doctor` | R0 только чтение | Проверка пропущенных заголовков, дубликатов ID и метаданных вложений |
| `legal_conflict_check` | R0 только чтение | Нормализация имён сторон и проверка конфликтов интересов |

См. [docs/configuration.md](docs/configuration.md) для параметров и 8 кодов ошибок.

## Конфигурация

Ключи Schemastery не требуются. Пути задаются через `DSH_LEGAL_HOME` и `DSH_HOME`. Подробнее в [docs/configuration.md](docs/configuration.md).

## Границы безопасности, права и известные ограничения

- **Офлайн и локально**: Без сетевых запросов; запись только в `$DSH_LEGAL_HOME/exports/` и локальный домен `legal`.
- **Ограничения**: Не разбирает текст вложений DOCX/PDF; результаты требуют проверки специалистом и не являются юридической консультацией.

## Совместимость

| Параметр | Требование |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (адаптировано к PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Сервисы хоста | `tools`, `storageDomain` |
| Зависимости runtime | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## Расширения и продвинутое использование

- **Рекомендуемый порядок**: `legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger`.
- **Изоляция тестов**: Укажите временный каталог в `DSH_LEGAL_HOME`.

## Часто задаваемые вопросы

**Дедуплицируются ли два письма из одной ветки с разными `Message-ID`?**
Нет. Дедупликация идёт строго по `Message-ID`, а совпадение `Thread-Id` отмечается кодом `E_LEGAL_THREAD_REPEATED`.

**Что делать, если отсутствует `Message-ID`?**
Генерируется резервный `mid-…` по хешу содержимого; ошибка `E_LEGAL_EML_INVALID` возникает только при отсутствии `Subject` или `From`.

## Экосистема и совместимость

Использует `legal_*` и домен `legal` (v1), совместим с `dsh-legal-clause`, `dsh-contract-suite`, `dsh-contract-stance` и `dsh-evidence-check`. Каталог: [docs/family.md](docs/family.md).

## Разработка и лицензия

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

Лицензия [Apache License 2.0](LICENSE).
