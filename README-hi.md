# dsh-legal-intake

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित) · Node `^24.22.3 || >=26.13.1` · केवल स्थानीय EML व लेज़र प्रसंस्करण, शून्य नेटवर्क

![dsh-legal-intake टूल परिणाम कार्ड](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## अवलोकन

`dsh-legal-intake` DeepSeek Harness के लिए स्थानीय कानूनी अनुरोध इनटेक और लेज़र निर्यात प्लगइन है। यह स्थानीय `.eml` पाठ और अटैचमेंट मेटाडेटा पढ़ता है, पूर्व-जांच, पक्षकार हित-टकराव जांच, `Message-ID` डुप्लिकेट निवारण और कीवर्ड वर्गीकरण (`NDA` / `MSA` / `CONTRACT_REVIEW` / `DISPUTE` / `COMPLIANCE` / `OTHER`) चलाता है, तथा `intake-ledger.xlsx` निर्यात करता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. बंडल किए गए नमूने से सत्यापित करें:

```sh
node samples/quickstart/run.mjs --check
```

> **दायरा सूचना**: केवल स्थानीय `.eml` और अटैचमेंट मेटाडेटा पढ़ता है — IMAP/Exchange सर्वर से कभी नहीं जुड़ता। अनइंस्टॉल: `dsh plugin --profile web remove dsh-legal-intake`।

## मुख्य क्षमताएँ

- **स्थानीय EML इनटेक और डिडुप्लिकेशन**: `legal_intake` हेडर व अटैचमेंट मेटाडेटा पार्स कर `Message-ID` के आधार पर `requests` तालिका में सहेजता है।
- **निर्धारित वर्गीकरण**: `NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER` क्रम में वर्गीकृत करता है।
- **केवल-पठन पूर्व-निदान**: `legal_intake_doctor` गुम हेडर, डुप्लिकेट ID और खाली/0-बाइट अटैचमेंट जांचता है।
- **हित-टकराव जांच और Excel निर्यात**: `legal_conflict_check` पक्षकार टकराव दिखाता है और `legal_export_ledger` `exports/intake-ledger.xlsx` व `sha256` बनाता है।

## यह कैसे काम करता है

![dsh-legal-intake वर्कफ़्लो आरेख](docs/assets/dsh-legal-intake-flow-v5-light.svg)

`parseEml()` के बाद R0 निदान (`doctor`, `conflict_check`) और R1 संग्रहण (`legal_intake`) चलते हैं, फिर `legal_export_ledger` Excel लेज़र निर्यात करता है।

![dsh-legal-intake त्वरित शुरुआत आउटपुट](docs/assets/quickstart.png)

## कमांड, टूल और UI

4 स्थानीय टूल पंजीकृत करता है:

| टूल | जोखिम स्तर | विवरण |
|---|---|---|
| `legal_intake` | R1 स्थानीय लेखन | EML पार्स, वर्गीकरण, `Message-ID` डिडुप्लिकेशन व `requests` संग्रहण |
| `legal_export_ledger` | R1 स्थानीय लेखन | `intake-ledger.xlsx`, पंक्ति संख्या व `sha256` निर्यात करें |
| `legal_intake_doctor` | R0 केवल-पठन | गुम हेडर, डुप्लिकेट ID व अटैचमेंट मेटाडेटा जांचें |
| `legal_conflict_check` | R0 केवल-पठन | पक्षकार नाम सामान्यीकृत कर टकराव जांचें |

विस्तृत विवरण [docs/configuration.md](docs/configuration.md) में देखें।

## कॉन्फ़िगरेशन

कोई Schemastery कुंजी आवश्यक नहीं है। `DSH_LEGAL_HOME` और `DSH_HOME` से संग्रहण पथ नियंत्रित करें। विवरण [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन और स्थानीय**: शून्य नेटवर्क कॉल; केवल `$DSH_LEGAL_HOME/exports/` और स्थानीय `legal` डोमेन में लिखता है।
- **सीमाएँ**: DOCX/PDF अटैचमेंट पाठ पार्स नहीं करता; परिणाम मानव समीक्षा हेतु हैं, कानूनी सलाह नहीं।

## संगतता

| आयाम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| होस्ट सेवाएँ | `tools`, `storageDomain` |
| रनटाइम निर्भरताएँ | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## विस्तार और उन्नत उपयोग

- **डॉक्टर-फर्स्ट वर्कफ़्लो**: `legal_intake_doctor` → `legal_conflict_check` → `legal_intake` → `legal_export_ledger` क्रम अपनाएँ।
- **पृथक परीक्षण**: अस्थायी `DSH_LEGAL_HOME` सेट करके सुरक्षित परीक्षण करें।

## सामान्य प्रश्न

**क्या समान `Thread-Id` लेकिन भिन्न `Message-ID` वाले ईमेल हटाए जाते हैं?**
नहीं। डिडुप्लिकेशन केवल `Message-ID` पर आधारित है; समान थ्रेड पर `E_LEGAL_THREAD_REPEATED` चेतावनी मिलती है।

**`Message-ID` न होने पर क्या होता है?**
सामग्री हैश से `mid-…` बनता है; केवल `Subject` या `From` अनुपस्थित होने पर `E_LEGAL_EML_INVALID` आता है।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

`legal_*` नेमस्पेस व `legal` डोमेन उपयोग करता है और `dsh-legal-clause`, `dsh-contract-suite`, `dsh-contract-stance` व `dsh-evidence-check` के साथ काम करता है। पूरा कैटलॉग [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

[Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त।
