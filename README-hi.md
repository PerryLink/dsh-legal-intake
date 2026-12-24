# dsh-legal-intake

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Local EML & ledger processing only, no network calls, no model calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,485** (2026-10-31 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-legal-intake); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

![dsh-legal-intake tool result card screenshot](docs/assets/dsh-legal-intake-tool-card-2026-12-13.png)

## अवलोकन

`dsh-legal-intake` DeepSeek Harness के लिए एक स्थानीय कानूनी अनुरोध इनटेक और लेजर निर्यात प्लगइन है। यह उपयोगकर्ता द्वारा प्रदत्त EML टेक्स्ट और अटैचमेंट मेटाडेटा मैनिफ़ेस्ट को पार्स करता है, प्री-इनटेक डायग्नोस्टिक्स और पक्षकार संघर्ष पूर्व-जांच चलाता है, `Message-ID` द्वारा अनुरोधों को डी-डुप्लिकेट करता है, अनुरोध प्रकारों (`NDA`, `MSA`, `CONTRACT_REVIEW`, `DISPUTE`, `COMPLIANCE`, `OTHER`) को वर्गीकृत करता है, स्थानीय `legal` संग्रहण डोमेन में रिकॉर्ड सहेजता है, और `intake-ledger.xlsx` निर्यात करता है।

## त्वरित प्रारंभ

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-legal-intake
```

2. न्यूनतम कॉन्फ़िगरेशन (`cordis.patch.yml`, होस्ट `tools` और `storageDomain` सेवाओं की आवश्यकता है):

```yaml
- insert:
    - id: dsh-legal-intake
      name: dsh-legal-intake
```

3. शामिल नमूने के साथ सत्यापित करें:

```sh
node samples/quickstart/run.mjs --check
```

`dsh plugin --profile web remove dsh-legal-intake` से अनइंस्टॉल करें।

## मुख्य क्षमताएं

- **स्थानीय EML इनटेक और डी-डुप्लिकेशन**: `legal_intake` `Subject`, `From`, `Date`, `Message-ID`, और `Thread-Id` (RFC 5322 फ़ोल्डेड हेडर, RFC 2047 एनकोडेड शब्द और सरल `multipart/*` अटैचमेंट मेटाडेटा का समर्थन करते हुए) पार्स करता है, `Message-ID` द्वारा डी-डुप्लिकेट करता है, और नए अनुरोधों को `legal` डोमेन की `requests` तालिका में संग्रहीत करता है।
- **नियतात्मक अनुरोध वर्गीकरण**: प्राथमिकता क्रम (`NDA` → `MSA` → `CONTRACT_REVIEW` → `DISPUTE` → `COMPLIANCE` → `OTHER`) में विषय और मुख्य भाग के कीवर्ड का मिलान करता है।
- **केवल-पठन प्री-इनटेक डॉक्टर**: `legal_intake_doctor` संग्रहण में लिखे बिना स्थिर त्रुटि कोड के साथ लापता हेडर, डुप्लिकेट `Message-ID`/`Thread-Id`, और डुप्लिकेट/खाली/0-बाइट अटैचमेंट को चिह्नित करता है।
- **पक्षकार संघर्ष पूर्व-जांच**: `legal_conflict_check` मौजूदा मामलों के विरुद्ध विपरीत-पक्ष ओवरलैप और नए मामले के भीतर दोहरी-भूमिका वाले पक्षकारों को चिह्नित करने के लिए पक्षकार नामों को सामान्यीकृत करता है।
- **सत्यापन योग्य Excel निर्यात**: `legal_export_ledger` `exports/intake-ledger.xlsx` (`Requests` शीट) निर्यात करता है और पथ, पंक्ति गणना तथा फ़ाइल `sha256` लौटाता है।

## यह कैसे काम करता है

![dsh-legal-intake workflow diagram](docs/assets/dsh-legal-intake-flow-v5-light.svg)

आने वाले EML टेक्स्ट को `parseEml()` के माध्यम से पार्स किया जाता है और दो लेन में रूट किया जाता है: केवल-पठन R0 डायग्नोस्टिक्स (`legal_intake_doctor`, `legal_conflict_check`) और R1 संग्रहण (`requests` में `legal_intake` डी-डुप्लिकेशन और वर्गीकरण), जिसके बाद Excel निर्यात के लिए `legal_export_ledger` चलता है।

![dsh-legal-intake quickstart terminal output](docs/assets/quickstart.png)

## कमांड, टूल और UI

यह बिना किसी स्लैश कमांड, वेब रूट या क्लाइंट UI स्लॉट वाला होस्ट-ओनली टूल प्लगइन है। यह 4 टूल पंजीकृत करता है:

| टूल | जोखिम स्तर | विवरण |
|---|---|---|
| `legal_intake` | R1 स्थानीय लेखन | EML पार्स करता है, अनुरोध वर्गीकृत करता है, `Message-ID` द्वारा डी-डुप्लिकेट करता है और `requests` में लिखता है |
| `legal_export_ledger` | R1 स्थानीय लेखन | पंक्ति गणना और `sha256` के साथ `requests` को `intake-ledger.xlsx` में निर्यात करता है |
| `legal_intake_doctor` | R0 केवल-पठन | लापता हेडर, डुप्लिकेट `Message-ID`/`Thread-Id` और अटैचमेंट मेटाडेटा समस्याओं की जांच करता है |
| `legal_conflict_check` | R0 केवल-पठन | पक्षकार नामों को सामान्यीकृत करता है और विपरीत तथा दोहरे-पक्ष के संघर्षों की पूर्व-जांच करता है |

पैरामीटर और सभी 8 त्रुटि कोड के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

कोई Schemastery कॉन्फ़िगरेशन कुंजी आवश्यक नहीं है। संग्रहण और निर्यात पथ नियंत्रित करने के लिए `DSH_LEGAL_HOME` (डिफ़ॉल्ट `$DSH_HOME/storages/dsh-legal-intake`) और `DSH_HOME` का उपयोग करें। पूर्ण संदर्भ के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन और केवल-पठन इनपुट**: शून्य HTTP, DNS, या WebSocket कॉल; मेलबॉक्स, OA, या क्लाउड सेवाओं से कनेक्ट नहीं होता। मूल EML और मैनिफ़ेस्ट कभी संशोधित नहीं होते; लेखन `$DSH_LEGAL_HOME/exports/` और स्थानीय `legal` संग्रहण डोमेन के भीतर रहता है।
- **पार्सिंग और वर्गीकरण दायरा**: स्वचालित रूप से मेल नहीं लाता या DOCX/PDF अटैचमेंट सामग्री पार्स नहीं करता (केवल मेटाडेटा `name`/`sha256`/`size`)। डी-डुप्लिकेशन केवल `Message-ID` पर आधारित है, और वर्गीकरण कानूनी सलाह के बजाय मानवीय समीक्षा के लिए कीवर्ड-आधारित है।
- **सत्यापन दायरा**: सार्वजनिक/सिंथेटिक फ़िक्स्चर (सार्वजनिक MIT NDA नमूना और 50 सिंथेटिक EML सहित) पर सत्यापित; उत्पादन ईमेल को सैनिटाइज़ करें और मानवीय समीक्षकों को लूप में रखें।

## संगतता

| आयाम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| होस्ट सेवाएं | `tools`, `storageDomain` |
| रनटाइम निर्भरताएं | `fflate 0.8.3`, `xlsx 0.18.5`, `zod 4.6.6` |

## एक्सटेंशन और उन्नत उपयोग

- **डॉक्टर-फ़र्स्ट वर्कफ़्लो**: सहेजने से पहले विकृत हेडर या 0-बाइट अटैचमेंट पकड़ने के लिए `legal_intake` और `legal_export_ledger` से पहले `legal_intake_doctor` और `legal_conflict_check` चलाएं।
- **पृथक परीक्षण रन**: अपने सक्रिय प्रोफ़ाइल को छुए बिना EML बैच रीप्ले करने के लिए अस्थायी `DSH_LEGAL_HOME` या `DSH_HOME` सेट करें।

## सामान्य प्रश्न

**क्या समान `Thread-Id` लेकिन भिन्न `Message-ID` वाले दो ईमेल डी-डुप्लिकेट किए जाते हैं?**  
नहीं। डी-डुप्लिकेशन सख्ती से `Message-ID` पर आधारित है; साझा थ्रेड्स को अलग अनुरोधों के रूप में रखा जाता है और `legal_intake_doctor` उन्हें `E_LEGAL_THREAD_REPEATED` से चिह्नित करता है।

**यदि किसी ईमेल में `Message-ID` या `Thread-Id` न हो तो क्या होगा?**  
लापता `Message-ID` सामग्री हैश (`mid-…`) पर वापस जाता है, और लापता `Thread-Id` `Message-ID` पर वापस जाता है। केवल `Subject` या `From` हेडर न होने पर `E_LEGAL_EML_INVALID` उठता है।

**क्या `request_id` उपसर्ग टकराव किसी मौजूदा रिकॉर्ड को ओवरराइट कर सकता है?**  
नहीं। `request_id` `req_` और `Message-ID` के पहले 12 SHA-256 हेक्स वर्णों से शुरू होता है और टकराव होने पर स्वचालित रूप से 16, 24, या 32 वर्णों तक बढ़ जाता है।

## इकोसिस्टम और अंतरसंचालनीयता

- `legal_*` टूल नेमस्पेस और एक पृथक `legal` (v1) संग्रहण डोमेन का उपयोग करता है। [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause), [dsh-contract-suite](https://github.com/PerryLink/dsh-contract-suite), [dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance), और [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check) के साथ सहजता से जुड़ता है।
- पूर्ण 99-प्लगइन PerryLink DSH कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` `lint`, `typecheck`, `test`, और `gate:sku09` चलाता है। [Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त (`NOTICE` और `THIRD-PARTY-NOTICES` भी देखें)। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।

<!-- automd:footer -->
<!-- /automd:footer -->
