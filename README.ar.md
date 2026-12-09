<div align="center">

<p>
  <a href="./README.md"><img src="https://img.shields.io/badge/Language-English-6366f1?style=for-the-badge" alt="English"></a>
  <a href="./README.ar.md"><img src="https://img.shields.io/badge/%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-10b981?style=for-the-badge" alt="العربية"></a>
</p>

<img src="./assets/hero-banner.jpg" alt="Kaido Agent Skills — Neural Matrix and Orchestration Hub" width="100%">

<br><br>

<a href="https://github.com/Dev-KAIDO/agent-skills"><img src="https://img.shields.io/badge/Repository-agent--skills-060911?style=for-the-badge&logo=github&logoColor=10b981" alt="المستودع"></a>
<a href="#كوكبة-المجالات-الـ-19"><img src="https://img.shields.io/badge/%D8%A7%D9%84%D9%85%D9%87%D8%A7%D8%B1%D8%A7%D8%AA-19%20%D9%85%D8%AC%D8%A7%D9%84%D8%A7%D9%8B-10b981?style=for-the-badge" alt="19 مهارة قابلة للاستدعاء"></a>
<a href="#عقد-تنفيذ-المهارة"><img src="https://img.shields.io/badge/%D8%A7%D9%84%D9%85%D8%B1%D8%A7%D8%AC%D8%B9-1%2C078%20%D9%85%D9%84%D9%81%D8%A7%D9%8B-6366f1?style=for-the-badge" alt="1,078 ملف مرجعي"></a>
<a href="#عقد-تنفيذ-المهارة"><img src="https://img.shields.io/badge/%D8%A7%D9%84%D8%B3%D9%83%D8%B1%D8%A8%D8%AA%D8%A7%D8%AA-202%20%D8%A3%D8%AF%D8%A7%D8%A9-06b6d4?style=for-the-badge" alt="202 سكربت تنفيذي"></a>
<a href="#التحقق-الآلي-و-ci"><img src="https://img.shields.io/badge/Validator-0%20Errors%20%28CI%20Pass%29-059669?style=for-the-badge&logo=githubactions&logoColor=white" alt="0 أخطاء في الفحص الآلي"></a>
<a href="#التثبيت-وإعداد-الوكلاء"><img src="https://img.shields.io/badge/Agents-OpenCode%20%7C%20Antigravity-f59e0b?style=for-the-badge" alt="جاهز لـ OpenCode و Antigravity"></a>

<h1>Kaido Agent Skills</h1>

<h3><strong>نظام توجيه وتشغيل عصبي متكامل لوكلاء البرمجة والذكاء الاصطناعي</strong></h3>

<p><em>صِغ النتيجة أولاً &larr; وجّه مالكاً أساسياً واحداً &larr; ركّب المساند عند الحاجة فقط &larr; حمّل المراجع عند الطلب &larr; أثبت التسليم بالدليل.</em></p>

<p>
  <a href="#البث-الحي-لمصفوفة-التوجيه"><strong>الرادار الحي</strong></a> &bull;
  <a href="#آلية-التوجيه-الذكي"><strong>لوحة التوجيه</strong></a> &bull;
  <a href="#كوكبة-المجالات-الـ-19"><strong>المجالات الـ 19</strong></a> &bull;
  <a href="#وصفات-التركيب-التفاعلية"><strong>الوصفات التفاعلية</strong></a> &bull;
  <a href="#عقد-تنفيذ-المهارة"><strong>عقد المهارة</strong></a> &bull;
  <a href="#التثبيت-وإعداد-الوكلاء"><strong>التثبيت</strong></a> &bull;
  <a href="#التحقق-الآلي-و-ci"><strong>التحقق</strong></a>
</p>

</div>

<img src="./assets/circuit-divider.svg" alt="" width="100%">

<div dir="rtl">

## لماذا `agent-skills`؟

معظم مستودعات الأوامر المنتشرة عبارة عن مجلدات Markdown عشوائية تستهلك نافذة السياق (Context Window)، وتتناقض في معاييرها الهندسية، ولا تقدّم آلية إثبات للنتيجة. **`agent-skills` مصمم كنظام تشغيل هندسي مترابط للوكلاء المستقلين**:

| المعيار | مجلدات الـ Prompts التقليدية | Kaido Agent Skills (`v3.9`) |
| --- | --- | --- |
| **الملكية والاتساق** | نصوص متداخلة بأرقام وقواعد متضاربة | **19 مجالاً مستقلاً** يضبطها مرجع واحد في [`CONSISTENCY.md`](./CONSISTENCY.md) |
| **اقتصاد السياق** | تحقن آلاف الأسطر في كل محادثة | عقود `SKILL.md` موجزة تستدعي **1,078 مرجعاً** و**202 سكربت** عند الحاجة فقط |
| **التركيب متعدد المراحل** | موجهات طويلة غير مهيكلة | سلاسل تركيب واضحة (`$skill-a` &rarr; `$skill-b`) بنقاط تسليم محددة |
| **الجودة والفحص الآلي** | فحص يدوي معرض للأخطاء | **بوابة CI من 10 فحوصات** عبر `validate_skills.py` بـ **0 أخطاء** |
| **تكامل المصادر المفتوحة** | روابط متفرقة بلا توثيق | دمج موثق ومعزو بالكامل من `vercel-labs` و`strix` و`open-3d-skills` |

<br>

### الأرقام المؤكدة في المستودع

| المؤشر | القيمة المؤكدة | الوصف والنطاق |
| --- | ---: | --- |
| **ملفات `SKILL.md` القابلة للاستدعاء** | **19** | المجالات الأساسية التي يستدعيها الوكيل مباشرة عبر `$<skill-name>` |
| **المكتبات المشتركة الداخلية** | **2** | `_skill-governance` و`sdlc-system` للحوكمة والمعايير المشتركة |
| **ملفات المراجع التخصصية (`references/`)** | **1,078** | أدلة عميقة تُحمّل انتقائياً عند تطلب المهمة ذلك فقط |
| **السكربتات والأدوات (`scripts/`)** | **202** | مولدات وفاحصات وأدوات تنفيذية جاهزة للتشغيل |
| **إجمالي الملفات المتتبعة في Git** | **1,243+** | المهارات والمراجع والسكربتات والعقود والتقارير |
| **حالة المدقق الآلي** | **PASS · 0 Errors** | مُتحقّق عبر [`tools/validate_skills.py`](./tools/validate_skills.py) وGitHub Actions |

</div>

---

<div dir="rtl">

## البث الحي لمصفوفة التوجيه

</div>

<div align="center">

<img src="./assets/agent-matrix.gif" alt="Live Kaido Neural Skill Router Telemetry showcasing 3D Web Launch, Zero-Regression Recovery, and Hardened Cloud API routing" width="100%">

<sub><em>عرض حي متحرك: تدخل القيود إلى نواة Kaido Router Core لتثبيت المالك الأساسي، وتفعيل سلسلة المساندة الأدنى، وإثبات الإنجاز عبر بوابة التحقق.</em></sub>

</div>

<br>

<div dir="rtl">

### دورة التسليم الخماسية

</div>

<div align="center">
<table>
<tr>
<td align="center"><a href="#آلية-التوجيه-الذكي"><img src="https://img.shields.io/badge/01-ROUTE-22d3ee?style=for-the-badge" alt="01 Route"><br><strong>🧭 وجّه المالك</strong></a></td>
<td align="center">&larr;</td>
<td align="center"><a href="#التثبيت-وإعداد-الوكلاء"><img src="https://img.shields.io/badge/02-INSTALL-6366f1?style=for-the-badge" alt="02 Install"><br><strong>⚙️ ثبّت المسار</strong></a></td>
<td align="center">&larr;</td>
<td align="center"><a href="#صيغة-الاستدعاء-الاحترافية"><img src="https://img.shields.io/badge/03-INVOKE-a855f7?style=for-the-badge" alt="03 Invoke"><br><strong>▶️ استدعِ بالقيود</strong></a></td>
<td align="center">&larr;</td>
<td align="center"><a href="#وصفات-التركيب-التفاعلية"><img src="https://img.shields.io/badge/04-COMPOSE-f59e0b?style=for-the-badge" alt="04 Compose"><br><strong>🔗 ركّب السلسلة</strong></a></td>
<td align="center">&larr;</td>
<td align="center"><a href="#بوابات-الجودة-قبل-التسليم"><img src="https://img.shields.io/badge/05-PROVE-10b981?style=for-the-badge" alt="05 Prove"><br><strong>✅ أثبت الدليل</strong></a></td>
</tr>
</table>
</div>

<img src="./assets/circuit-divider.svg" alt="" width="100%">

<div dir="rtl">

## البنية الطبقية للمنظومة

</div>

<div align="center">

<img src="./assets/skills-ecosystem.jpg" alt="4-Tier Dark-Glass Architecture Stack: Design and 3D UI, Engineering and Data, Workflows and Ops, Security and Proof" width="100%">

</div>

<br>

<div dir="rtl">

## آلية التوجيه الذكي

ابدأ دائماً من **النتيجة التي يجب أن تتحقق عند الإغلاق**، لا من تخمين اسم الأداة. كل مهمة تختار **مالكاً أساسياً واحداً** يتحمل المسؤولية، ولا تضيف مهارات مساندة إلا لإغلاق فجوة معمارية أو أمنية حقيقية.

</div>

<div align="center">
<img src="./assets/routing-terminal.svg" alt="Kaido Skill Routing Terminal Flow from Outcome to Verified Handoff" width="100%">
</div>

<br>

<div dir="rtl">

### بوابة الاختيار السريع (من الهدف إلى المهارة)

| إذا كان هدفك هو... | المالك الأساسي | أضف عند الضرورة | دليل التسليم المطلوب |
| --- | --- | --- | --- |
| **تصميم واجهة ويب أو تجربة 3D / Three.js** | `$design-web` | `$code-engineering` &rarr; `$testing-comprehensive` | معاينة حية، استجابة، وفحص `LCP < 2.5s` |
| **تصميم واجهات تطبيقات جوال** | `$design-mobile` | `$mobile-development` &rarr; `$testing-comprehensive` | تدفق شاشات، إمكانية وصول، وتشغيل على المنصة |
| **تطوير تطبيق سطح مكتب احترافي** | `$design-desktop` | `$code-engineering` &rarr; `$testing-comprehensive` | دعم DPI/السمات وفحص واجهة (`pytest-qt`) |
| **ربط Figma أو تحويل التصميم إلى كود** | `$design-figma` | `$design-web` أو `$code-engineering` | تطابق المتغيرات التصميمية وCode Connect |
| **هندسة البرمجيات وإعادة البناء** | `$code-engineering` | `$testing-comprehensive` | Diff نظيف ومعماري + اختبارات وحدة ناجحة |
| **بناء API مرن أو منظومة LLM / RAG** | `$backend-comprehensive` | `$database-comprehensive` &rarr; `$security-comprehensive` | عقد API واضح، زمن `p95 < 200ms` وفحص أمان |
| **ضبط PostgreSQL أو Redis أو خطوط ETL** | `$database-comprehensive` | `$backend-comprehensive` &rarr; `$testing-comprehensive` | خطة استعلام، ترحيل آمن وفحص تكامل البيانات |
| **إطلاق تطبيق Expo / React Native** | `$mobile-development` | `$design-mobile` &rarr; `$deployment-comprehensive` | جاهزية بناء EAS ودعم العمل دون اتصال |
| **توليد صور، GIF متحركة، صوت أو فيديو** | `$multimedia-content` | `$design-web` &rarr; `$documentation-comprehensive` | فحص بصري لكل إطار وروابط أصول صحيحة |
| **تشخيص عطل غامض ومنع عودته** | `$repair-stability` | `$code-engineering` &rarr; `$testing-comprehensive` | حالة إعادة إنتاج، سبب جذري واختبار منع الرجوع |
| **تدقيق أمني أو اختبار اختراق OWASP** | `$security-comprehensive` | `$backend-comprehensive` &rarr; `$testing-comprehensive` | ثغرات قابلة للإعادة وخطة معالجة مرتبة بالخطورة |
| **بناء اختبارات Playwright / E2E / عقود** | `$testing-comprehensive` | `$devops-comprehensive` | صفر إخفاقات متقلبة وتغطية المسارات الحرجة |
| **أتمتة CI/CD ومراقبة Linux وDNS** | `$devops-comprehensive` | `$security-comprehensive` &rarr; `$deployment-comprehensive` | سجلات CI خضراء وتنبيهات `P0/P1/P2` مضبوطة |
| **نشر آمن على Vercel أو Netlify أو السحابة** | `$deployment-comprehensive` | `$devops-comprehensive` &rarr; `$testing-comprehensive` | فحص صحة بعد الإطلاق وخطة تراجع جاهزة |
| **تكامل GitHub وLinear وSlack وNotion** | `$integrations` | `$backend-comprehensive` | ربط API موثوق مع حدود صلاحيات آمنة |
| **إدارة المشروع والسباقات والمخاطر** | `$project-management` | `$agent-workflows` &rarr; `$documentation-comprehensive` | نطاق واضح، مصفوفة مخاطر وتنسيق الإطلاق |
| **تنظيم الوكلاء وTDD وفروع Worktree** | `$agent-workflows` | المهارات التخصصية لكل مرحلة | انضباط التخطيط قبل الكود وإثبات التنفيذ |
| **كتابة المواصفات ومستندات Word/PDF/PPTX** | `$documentation-comprehensive` | `$project-management` | مستندات مراجعة بالروابط باللغتين العربية والإنجليزية |
| **حوكمة وعمليات CityOfAIAgents** | `$cityofaiagents-operations` | `$security-comprehensive` &rarr; `$documentation-comprehensive` | لقطة حالة للقراءة فقط وتقرير تسليم موثق |

> **قاعدة التوجيه الذهبية:** *مهارة رئيسية واحدة واضحة المسؤولية أفضل من سلسلة طويلة لا يملك أحد قيادتها.*

</div>

<img src="./assets/circuit-divider.svg" alt="" width="100%">

<div dir="rtl">

## كوكبة المجالات الـ 19

</div>

<div align="center">
<img src="./assets/skills-constellation.svg" alt="The 19-Domain Neural Constellation covering 6 clusters and 2 shared libraries" width="100%">
</div>

<div dir="ltr">

```mermaid
flowchart LR
    U(["User Goal &amp; Constraints"]) --> C{"CONSISTENCY.md<br/>Single Source of Truth"}
    C --> P["1. Select Primary Owner<br/>(One of 19 SKILL.md)"]
    P --> L["2. Lazy-Load Context<br/>references/ (1,078) + scripts/ (202)"]
    L --> S{"Gap Left?"}
    S -- "Architecture / Data" --> B["Compose $code / $database"]
    S -- "Security / Bugs" --> SEC["Compose $security / $repair"]
    S -- "No Gap" --> Q["3. Proof &amp; Quality Gate<br/>($testing + validate_skills.py)"]
    B --> Q
    SEC --> Q
    Q --> OUT(["Verified Diff + Evidence + Next Step"])

    style U fill:#0f172a,stroke:#22d3ee,color:#f8fafc
    style C fill:#1e1b4b,stroke:#818cf8,color:#e0e7ff
    style P fill:#022c22,stroke:#10b981,color:#ecfdf5
    style Q fill:#064e3b,stroke:#34d399,color:#ecfdf5
    style OUT fill:#0f172a,stroke:#10b981,color:#a7f3d0
```

</div>

<div dir="rtl">

### الفهرس الكامل للمهارات الـ 19

كل رابط يفتح مباشرة عقد `SKILL.md` الخاص بالمهارة مع عدد المراجع والسكربتات الفعلية:

#### المجموعة 01 &mdash; التصميم وتجربة الـ 3D والواجهات
| # | المهارة | نطاق المسؤولية والمزايا المدمجة | المراجع | السكربتات |
|---:|---|---|---:|---:|
| **01** | [`design-web`](./skills/design-web/SKILL.md) | تصميم واجهات الويب، الخطوط، الألوان، إمكانية الوصول، SEO، التحليلات وحزمة **الـ 3D/Three.js (`open-3d-skills`)** الكاملة | **68** | **14** |
| **02** | [`design-mobile`](./skills/design-mobile/SKILL.md) | تصميم تجارب iOS وAndroid وفق معايير HIG وMaterial وتفاعلات اللمس والتباين | &mdash; | &mdash; |
| **03** | [`design-desktop`](./skills/design-desktop/SKILL.md) | واجهات سطح المكتب بـ PyQt/PySide وWinUI 3 وElectron وFlet وتأثيرات Glassmorphism | &mdash; | &mdash; |
| **04** | [`design-figma`](./skills/design-figma/SKILL.md) | التحويل ثنائي الاتجاه في Figma (`Figma <-> Code`)، المتغيرات التصميمية وCode Connect | **31** | **9** |

#### المجموعة 02 &mdash; الهندسة الأساسية والواجهات الخلفية والبيانات
| # | المهارة | نطاق المسؤولية والمزايا المدمجة | المراجع | السكربتات |
|---:|---|---|---:|---:|
| **05** | [`code-engineering`](./skills/code-engineering/SKILL.md) | المعمارية، أنماط React (`vercel-labs`)، الترحيل من CRA إلى Next.js ومراجعة الأداء | **277** | **17** |
| **06** | [`backend-comprehensive`](./skills/backend-comprehensive/SKILL.md) | APIs (REST/GraphQL/gRPC)، التخزين المؤقت، الطوابير وهندسة **الذكاء الاصطناعي وRAG والوكلاء** | **7** | &mdash; |
| **07** | [`database-comprehensive`](./skills/database-comprehensive/SKILL.md) | نمذجة قواعد البيانات، PostgreSQL، الفهارس، Supabase، Redis، الترحيل، ETL وعلوم البيانات | **11** | &mdash; |

#### المجموعة 03 &mdash; الجودة والأمان والإصلاح الجذري
| # | المهارة | نطاق المسؤولية والمزايا المدمجة | المراجع | السكربتات |
|---:|---|---|---:|---:|
| **08** | [`security-comprehensive`](./skills/security-comprehensive/SKILL.md) | نمذجة التهديدات، OWASP Top 10، تأمين المصادقة والأسرار وحزمة **اختبار الاختراق الذكي (`usestrix/strix`)** | **29** | **14** |
| **09** | [`testing-comprehensive`](./skills/testing-comprehensive/SKILL.md) | اختبارات Playwright، واجهات `pytest-qt`، الانحدار البصري، العقود وبوابات CI | **4** | **7** |
| **10** | [`repair-stability`](./skills/repair-stability/SKILL.md) | إعادة إنتاج الأعطال، عزل السبب الجذري، التصحيح الجراحي ومنع رجوع الأخطاء | &mdash; | &mdash; |

#### المجموعة 04 &mdash; البنية السحابية والنشر والتكاملات
| # | المهارة | نطاق المسؤولية والمزايا المدمجة | المراجع | السكربتات |
|---:|---|---|---:|---:|
| **11** | [`devops-comprehensive`](./skills/devops-comprehensive/SKILL.md) | خطوط CI/CD، تشخيص إخفاقات البناء، `gh` CLI، Linux/systemd، الشبكات والمراقبة | **13** | **10** |
| **12** | [`deployment-comprehensive`](./skills/deployment-comprehensive/SKILL.md) | النشر الإنتاجي على Vercel وNetlify وCloudflare وRender وEAS مع خطط التراجع والتدريج | **488** | **19** |
| **13** | [`integrations`](./skills/integrations/SKILL.md) | ربط Slack وLinear وNotion وSentry وGitHub CLI وتطبيقات Claude وبروتوكول `ucp` | **1** | &mdash; |

#### المجموعة 05 &mdash; تطبيقات الجوال والوسائط الإبداعية
| # | المهارة | نطاق المسؤولية والمزايا المدمجة | المراجع | السكربتات |
|---:|---|---|---:|---:|
| **14** | [`mobile-development`](./skills/mobile-development/SKILL.md) | تطوير Expo وReact Native (`vercel-labs`)، Expo Router، الأداء والعمل دون اتصال | **114** | &mdash; |
| **15** | [`multimedia-content`](./skills/multimedia-content/SKILL.md) | الفن التوليدي `p5.js`، صور GIF عالية الدقة، Remotion، فيديو Sora، الصوتيات والألعاب | **30** | **32** |

#### المجموعة 06 &mdash; تنسيق الوكلاء والإدارة والتوثيق
| # | المهارة | نطاق المسؤولية والمزايا المدمجة | المراجع | السكربتات |
|---:|---|---|---:|---:|
| **16** | [`agent-workflows`](./skills/agent-workflows/SKILL.md) | العصف الذهني، التخطيط قبل الكود، TDD، تفويض الوكلاء الفرعيين وفروع Git worktrees | &mdash; | &mdash; |
| **17** | [`project-management`](./skills/project-management/SKILL.md) | حوكمة SDLC، تحليل المتطلبات، تخطيط السباقات، إدارة المخاطر وتنسيق الإصدارات | &mdash; | &mdash; |
| **18** | [`documentation-comprehensive`](./skills/documentation-comprehensive/SKILL.md) | التوثيق التقني، أتمتة `.docx`/`.pdf`/`.pptx`/`.xlsx`، قواعد Notion والكتابة ثنائية اللغة | **5** | **78** |
| **19** | [`cityofaiagents-operations`](./skills/cityofaiagents-operations/SKILL.md) | حوكمة CityOfAIAgents، تدقيق بيئات العمل، الترجمة التقنية ولقطات الحالة الآمنة | &mdash; | **2** |

> **المحركان المشتركان:** يحتوي كل من [`_skill-governance`](./skills/_skill-governance) و[`sdlc-system`](./skills/sdlc-system) على المعايير المشتركة، وهما مستثنيان قصداً من الاستدعاء المباشر عبر `NON_SKILL_EXEMPT` في [`tools/validate_skills.py`](./tools/validate_skills.py).

</div>

<img src="./assets/circuit-divider.svg" alt="" width="100%">

<div dir="rtl">

## عقد تنفيذ المهارة

المهارة داخل المكتبة ليست نصاً عاماً، بل **عقد تشغيل من 5 مراحل** يحافظ على خفة السياق وسرعة التنفيذ:

</div>

<div align="center">
<img src="./assets/skill-contract.svg" alt="5-Stage Skill Contract and Progressive Disclosure" width="100%">
</div>

<br>

<div dir="rtl">

| جزء العقد | وظيفته الدقيقة في التشغيل |
| --- | --- |
| `name` | المعرّف المطابق تماماً لاسم المجلد والمستدعى بصيغة `$name` |
| `description` | إشارة التفعيل وشروط الاستدعاء بحد أقصى `<= 1,024` حرفاً |
| **Scope** | حدود المسؤولية لمنع التداخل أو الانحراف أثناء التنفيذ |
| **Workflow** | خطوات منهجية مرتبة — التخطيط والفهم قبل التعديل |
| **Verification** | فحص إلزامي بالتشغيل أو الاختبار أو المعاينة قبل إعلان الإنجاز |
| **References & Scripts** | مراجع متعمقة في `references/` (**1,078** ملفاً) وأدوات في `scripts/` (**202** أداة) |

</div>

<div dir="ltr">

```text
skills/<skill-name>/
├── SKILL.md          # Thin decision router, contract, workflow, and proof gate
├── scripts/          # Runnable generators, linters, converters, and validators (202 total)
└── references/       # Deep domain manuals loaded selectively on demand (1,078 total)
```

</div>

<img src="./assets/circuit-divider.svg" alt="" width="100%">

<div dir="rtl">

## وصفات التركيب التفاعلية

عندما تتقاطع المهمة عبر عدة طبقات، تمرر السلسلة نتائج واضحة من مالك إلى التالي:

</div>

<div align="center">
<img src="./assets/composition-flow.svg" alt="Multi-Skill Composition Flows for Production Web Launch and Zero-Regression Bug Recovery" width="100%">
</div>

<br>

<div dir="rtl">

<details open>
<summary><strong>وصفة 01 &mdash; من الفكرة إلى إطلاق واجهة ويب / 3D احترافية</strong> &nbsp; <code>$design-web &rarr; $code-engineering &rarr; $testing-comprehensive</code></summary>

<div dir="ltr">

```text
$design-web -> $code-engineering -> $testing-comprehensive
Design a dark-glass 3D SaaS landing page with responsive layout tokens,
implement modular React components without layout shift (CLS < 0.1, LCP < 2.5s),
and verify desktop + mobile viewports via Playwright before handoff.
```

</div>

**المخرجات المتوقعة:** هوية بصرية مخصصة، تنفيذ React منظم، وفحص استجابة وأداء موثق.
</details>

<details>
<summary><strong>وصفة 02 &mdash; بناء API محصّن وقابل للنشر التدريجي</strong> &nbsp; <code>$backend &rarr; $database &rarr; $security &rarr; $deployment</code></summary>

<div dir="ltr">

```text
$backend-comprehensive -> $database-comprehensive -> $security-comprehensive -> $deployment-comprehensive
Architect a versioned REST API with rate limiting, tuned PostgreSQL indexes (p95 < 200ms),
run OWASP Top 10 + auth checks, and deliver a canary deployment + rollback checklist.
```

</div>

**المخرجات المتوقعة:** عقود API واضحة، استعلامات مفهرسة، مراجعة أمنية شاملة، وخطة نشر وتراجع.
</details>

<details>
<summary><strong>وصفة 03 &mdash; عزل عطل غامض وإغلاقه باختبار منع رجوع</strong> &nbsp; <code>$repair-stability &rarr; $code-engineering &rarr; $testing-comprehensive</code></summary>

<div dir="ltr">

```text
$repair-stability -> $code-engineering -> $testing-comprehensive
Reproduce the intermittent checkout race failure, isolate the root cause,
apply the smallest surgical fix without side effects, and add an automated regression test.
Return changed files, test output, residual risk, and next step.
```

</div>

**المخرجات المتوقعة:** إعادة إنتاج مؤكدة، تعديل جراحي محدود، واختبار دائم يمنع تكرار المشكلة.
</details>

<details>
<summary><strong>وصفة 04 &mdash; تطوير وإطلاق تطبيق جوال متكامل</strong> &nbsp; <code>$design-mobile &rarr; $mobile-development &rarr; $testing &rarr; $deployment</code></summary>

<div dir="ltr">

```text
$design-mobile -> $mobile-development -> $testing-comprehensive -> $deployment-comprehensive
Create an offline-tolerant Expo Router app following iOS HIG and Material 3 navigation,
optimize list rendering, test edge states, and configure EAS production builds.
```

</div>

**المخرجات المتوقعة:** شاشات متوافقة مع المنصات، أداء سلس مع وضع Offline، وجاهزية بناء EAS.
</details>

<details>
<summary><strong>وصفة 05 &mdash; خط عمل وكلاء قابل للتتبع والتوثيق المزدوج</strong> &nbsp; <code>$agent-workflows &rarr; $project-management &rarr; $documentation-comprehensive</code></summary>

<div dir="ltr">

```text
$agent-workflows -> $project-management -> $documentation-comprehensive
Establish brainstormed specs, milestone owners, risk mitigations, and TDD verification gates,
then author synchronized English and Arabic technical documentation with zero broken links.
```

</div>

**المخرجات المتوقعة:** مراحل محددة المالكين، سجل مخاطر، ووثائق متطابقة خالية من الروابط المكسورة.
</details>

<details>
<summary><strong>وصفة 06 &mdash; أصول بصرية احترافية وعروض قيادية</strong> &nbsp; <code>$multimedia-content &rarr; $design-figma &rarr; $documentation-comprehensive</code></summary>

<div dir="ltr">

```text
$multimedia-content -> $design-figma -> $documentation-comprehensive
Generate high-FPS 2x supersampled demo GIFs and coherent visual assets matching our Figma palette,
then compile a visual-audited PowerPoint/PDF executive briefing.
```

</div>

**المخرجات المتوقعة:** وسائط متسقة مع نظام الألوان وعرض تقديمي مدقق بصرياً قبل التسليم.
</details>

</div>

<img src="./assets/circuit-divider.svg" alt="" width="100%">

<div dir="rtl">

## التثبيت وإعداد الوكلاء

### 1. استنساخ المستودع في مسار دائم

ضع المكتبة خارج مجلدات المشاريع المؤقتة لتبقى متاحة عبر جميع المستودعات:

</div>

<div dir="ltr">

```bash
# macOS / Linux
git clone https://github.com/Dev-KAIDO/agent-skills.git ~/.kaido-skills
```

```powershell
# Windows PowerShell
git clone https://github.com/Dev-KAIDO/agent-skills.git "$env:USERPROFILE\.kaido-skills"
```

</div>

<div dir="rtl">

### 2. ربط المكتبة بمحرك الوكيل

<details open>
<summary><strong>الخيار أ &mdash; إعداد OpenCode (<code>~/.config/opencode/opencode.jsonc</code>)</strong></summary>

<div dir="ltr">

**macOS / Linux:**
```jsonc
{
  "skills": {
    "paths": ["/home/<user>/.kaido-skills/skills"]
  }
}
```

**Windows:**
```jsonc
{
  "skills": {
    "paths": ["C:\\Users\\<user>\\.kaido-skills\\skills"]
  }
}
```

</div>
</details>

<details>
<summary><strong>الخيار ب &mdash; إعداد Antigravity وسجل المهارات العام (<code>skills.json</code>)</strong></summary>

اربط ملف `skills.json` العام أو قواعد التوجيه التلقائي بمسار مجلد `skills/` المنسوخ (`~/.kaido-skills/skills` أو `C:\Users\<user>\.kaido-skills\skills`) ليتم تفعيل المهارات واكتشافها تلقائياً في أي مشروع.
</details>

---

### صيغة الاستدعاء الاحترافية

لا تكتفِ بكتابة اسم المهارة؛ قدّم لها **النتيجة والقيود ودليل الإثبات**:

</div>

<div dir="ltr">

```text
# Avoid vague prompts:
$backend-comprehensive fix api

# Use precision contracts:
$backend-comprehensive
Design the /v1/orders idempotent endpoint using our existing PostgreSQL pool,
enforce p95 < 200ms latency with max 3 exponential-backoff retries,
and run the integration suite. Return changed files, test output, and open risks.
```

</div>

<img src="./assets/circuit-divider.svg" alt="" width="100%">

<div dir="rtl">

## التحقق الآلي و CI

يفحص المستودع نفسه تلقائياً عند كل `push` أو `pull_request` عبر [`tools/validate_skills.py`](./tools/validate_skills.py) وملف [`.github/workflows/validate.yml`](./.github/workflows/validate.yml):

</div>

<div dir="ltr">

```bash
python tools/validate_skills.py
```

```text
============================================================
Kaido skills validation — 19 skills checked
============================================================
RESULT: PASS — 0 errors, 0 warning(s)
```

</div>

<div dir="rtl">

> **ملاحظة لأنظمة Windows:** إذا لم تكن هناك توزيعة Linux مثبّتة داخل WSL محلياً، يُظهر فحص Bash تحذيراً محلياً فقط (`skipped`) بينما يكتمل الفحص بـ **0 أخطاء و0 تحذيرات** على بيئة GitHub Actions (Ubuntu).

### بوابات الجودة قبل التسليم

| فحوصات المدقق الآلي (`validate_skills.py`) | بوابات الجودة الإلزامية قبل التسليم |
| --- | --- |
| 1. تطابق `name` مع اسم المجلد في الـ 19 مهارة | **01 · الفهم:** حصر النطاق والقيود والافتراضات بوضوح |
| 2. اختصار `description` بحد `<= 1,024` حرفاً | **02 · التوجيه:** إسناد المالك الواحد المسؤول فعلياً |
| 3. خلو الروابط في `scripts/` و`references/` من أي كسر | **03 · النطاق:** تعديل الملفات الضرورية بأقل diff ممكن |
| 4. منع وجود `SKILL.md` متداخلة في المجلدات الفرعية | **04 · السلوك:** تقديم دليل تشغيل أو اختبار فعلي |
| 5. فحص صياغة Python AST لجميع ملفات `.py` | **05 · المخاطر:** مراجعة الأمان والحالات الطرفية والتراجع |
| 6. فحص Node (`node --check`) وShell (`bash -n`) | **06 · التسليم:** ملفات وأدلة وروابط وخطوة تالية واضحة |
| 7. إلزام ترميز UTF-8 وصحة جميع ملفات JSON | توحيد القيم والعتبات المشتركة عبر [`CONSISTENCY.md`](./CONSISTENCY.md) |
| 8. خلو المستودع من ملفات البناء المؤقتة والأسرار | توثيق آخر تدقيق كامل في [`FINAL_AUDIT.md`](./FINAL_AUDIT.md) |

---

## المساهمة والإسناد

أضف مهارة جديدة فقط عندما يظهر **نمط متكرر ومستقل** لا يغطيه أي من المجالات الـ 19 الحالية، وفضّل دائماً توسيع `references/` أو `scripts/` داخل المالك المناسب.

<details>
<summary><strong>قائمة الفحص قبل الدمج</strong></summary>

1. تسمية المهارة باسم المجال الوظيفي لا باسم أداة عابرة.
2. الحفاظ على إيجاز `SKILL.md` وتركيز `description` (`<= 1,024` حرفاً).
3. فصل المراجع الطويلة في `references/` والسكربتات القابلة للتكرار في `scripts/`.
4. مزامنة أي قيمة أو عتبة متقاطعة داخل [`CONSISTENCY.md`](./CONSISTENCY.md) أولاً.
5. تشغيل `python tools/validate_skills.py` والتأكد من تحقيق **0 أخطاء** قبل الرفع.
</details>

### المصادر والإسناد (`CREDITS.md`)

جميع تفاصيل المستودعات المفتوحة المدمجة وإشعارات التراخيص محفوظة بالكامل في [`CREDITS.md`](./CREDITS.md)، بما في ذلك تكاملات **MIT** من [`Moh4696/open-3d-skills`](https://github.com/Moh4696/open-3d-skills) و[`vercel-labs`](https://github.com/vercel-labs/agent-skills)، وتكاملات **Apache-2.0** لاختبارات الأمان من [`usestrix/strix`](https://github.com/usestrix/strix).

> **ملاحظة الاستخدام:** تسرّع المهارات والسكربتات جودة التنفيذ والاتساق المعماري، لكن مسؤولية مراجعة القرارات والتحقق النهائي في بيئة الإنتاج تبقى على عاتق المهندس المنفّذ.

</div>

<img src="./assets/circuit-divider.svg" alt="" width="100%">

<div align="center">

**Route the Outcome &bull; Guard Context Economy &bull; Prove Every Handoff**

<br>

<a href="https://github.com/Dev-KAIDO"><img src="https://img.shields.io/badge/Architected%20%26%20Maintained%20by-Eng__Abdulrhaman%20%28Dev--KAIDO%29-10b981?style=for-the-badge&logo=github&logoColor=white" alt="Maintained by Eng Abdulrhaman Dev-KAIDO"></a>

</div>
