# dsh-legal-intake

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 로컬 EML·대장 처리 전용, 네트워크·모델 호출 없음

![dsh-legal-intake 도구 결과 카드](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## 개요

`dsh-legal-intake`는 DeepSeek Harness용 로컬 법무 요청 접수 및 대장 내보내기 플러그인입니다. 로컬 `.eml` 텍스트와 첨부 메타데이터 목록을 파싱해 사전 진단, 당사자 이해충돌 사전 점검, `Message-ID` 중복 제거, 키워드 분류(`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`)를 수행하고 로컬 `legal` 도메인에 저장한 뒤 `intake-ledger.xlsx`를 내보냅니다.

## 빠른 시작

1. 플러그인을 설치합니다:

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. 내장 샘플로 검증합니다:

```sh
node samples/quickstart/run.mjs --check
```

> **범위 안내**: 사용자가 제공한 로컬 `.eml`과 첨부 메타데이터만 처리하며 IMAP/Exchange 서버에 직접 연결하지 않습니다. 제거: `dsh plugin --profile web remove dsh-legal-intake`.

## 핵심 기능

- **로컬 EML 접수 및 중복 제거**: `legal_intake`가 헤더와 첨부 메타데이터를 파싱하고 `Message-ID` 기준으로 중복 제거 후 `requests` 테이블에 저장합니다.
- **결정적 요청 분류**: `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER` 우선순위로 분류합니다.
- **읽기 전용 사전 진단**: `legal_intake_doctor`가 누락 헤더, 중복 ID, 빈 이름/0바이트 첨부를 점검합니다.
- **이해충돌 사전 점검 및 Excel 내보내기**: `legal_conflict_check`가 대립·양면 역할을 경고하고 `legal_export_ledger`가 `exports/intake-ledger.xlsx`와 `sha256`을 생성합니다.

## 작동 방식

![dsh-legal-intake 워크플로 다이어그램](docs/assets/dsh-legal-intake-flow-v5-light.svg)

`parseEml()` 파싱 후 R0 진단(`doctor`, `conflict_check`)과 R1 저장(`legal_intake`)을 거쳐 `legal_export_ledger`로 Excel 대장을 내보냅니다.

![dsh-legal-intake 빠른 시작 출력](docs/assets/quickstart.png)

## 명령, 도구 및 UI

4개의 로컬 도구를 등록합니다:

| 도구 | 위험도 | 설명 |
|---|---|---|
| `legal_intake` | R1 로컬 쓰기 | EML 파싱·분류·중복 제거 후 `requests` 저장 |
| `legal_export_ledger` | R1 로컬 쓰기 | `intake-ledger.xlsx` 내보내기 및 행 수·`sha256` 반환 |
| `legal_intake_doctor` | R0 읽기 전용 | 누락 헤더·중복 ID·첨부 메타데이터 사전 진단 |
| `legal_conflict_check` | R0 읽기 전용 | 당사자명 정규화 및 이해충돌 사전 점검 |

자세한 매개변수와 8개 오류 코드는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

별도 Schemastery 키는 없으며 환경 변수 `DSH_LEGAL_HOME`과 `DSH_HOME`으로 저장 경로를 지정합니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인·로컬 전용**: 메일함이나 외부 API에 연결하지 않으며 `$DSH_LEGAL_HOME/exports/`와 로컬 `legal` 도메인에만 기록합니다.
- **파싱 범위**: DOCX/PDF 첨부 본문은 파싱하지 않고 메타데이터만 기록하며 법률 자문이 아닙니다.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 호스트 서비스 | `tools`, `storageDomain` |
| 런타임 의존성 | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## 확장 및 고급 사용

- **진단 우선 워크플로**: `legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger` 순서를 권장합니다.
- **테스트 격리**: 임시 디렉터리를 `DSH_LEGAL_HOME`으로 지정해 안전하게 실행하세요.

## FAQ

**같은 스레드지만 `Message-ID`가 다른 메일도 중복 제거되나요?**
아니요. `Message-ID`만 기준으로 하며 동일 `Thread-Id`는 `E_LEGAL_THREAD_REPEATED`로 안내합니다.

**`Message-ID`가 없으면 어떻게 되나요?**
콘텐츠 해시 기반 `mid-…`로 자동 보완되며, `Subject` 또는 `From` 누락 시에만 `E_LEGAL_EML_INVALID`를 반환합니다.

## 생태계 및 상호운용성

`legal_*` 네임스페이스와 `legal` 도메인을 사용하며 `dsh-legal-clause`, `dsh-contract-suite`, `dsh-contract-stance`, `dsh-evidence-check`와 연계됩니다. 전체 목록은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

[Apache License 2.0](LICENSE)으로 배포됩니다.
