# سبّورة | Sabbora

**حصة تفاعلية بإنترنت أو بدونه — Interactive lessons, online or offline.**

**إعداد وتنفيذ: عبد الرحمن عوض الكريم (أبو هيثم)** — © 2026 جميع الحقوق محفوظة. انظر [LICENSE.md](LICENSE.md).
**Created by Abdulrahman Awad Alkarim (Abu Haitham)** — © 2026 All rights reserved.

> نسخة أولية للتجربة والنقاش. An early preview for testing and discussion.

---


## الإصدار ٥٫٤ التجريبي

يشرح معالج إنشاء الدرس خطواته داخل الواجهة. وتضيف الحزمة خادمًا اختياريًا لتسليمات الصوت والفيديو والشاشة والصورة والرابط، مع حفظها على جهاز المعلم. راجع [دليل تشغيل خادم الفصل](classroom/GUIDE.md).

## الإصدار ٥٫١ — واجهة الهاتف والتابلت

- معاينة الشريحة أولًا على الهاتف، مع لوحة خصائص تفتح عند الطلب.
- أدوات التنقل وكشف الإجابة ثابتة أثناء العرض، وبقية الأدوات مرتبة في لوحة مستقلة.
- متابعة آخر درس، وتنقل سفلي للهاتف، ومعاينات تُحمّل عند الاقتراب من بطاقات الدروس.
- يتضمن الإصدار تحديثًا لملفات التطبيق المخزّنة دون اتصال. افتح الموقع بالاتصال بعد النشر لتصل النسخة الجديدة إلى الجهاز.

## الجديد في الإصدار ٥
- **درس من ملف جاهز:** Word وPowerPoint وPDF وExcel (بنك أسئلة أو جدول) والصور والفيديو تتحول إلى شرائح تلقائيًا، ومعها نموذج Excel لبنك الأسئلة.
- **أدوات العرض:** كتابة نص بلوحة المفاتيح، وقلم وتظليل وأشكال وممحاة وتراجع، وليزر، وسبورة (بيضاء أو مربعات أو أسطر أو خضراء)، وجرس، ومؤقت بحلقة، ونجوم ولوحة متصدرين، ومجموعات عشوائية، وتركيز، وستارة، وشاشة سوداء، وعرض كل الشرائح، واختصارات تعمل بلوحة المفاتيح العربية والإنجليزية.
- **شريحة جدول** جديدة.
- **الخطوط:** العربية بخط أميري ومن اليمين، والإنجليزية بخط Lexend ومن اليسار.

## بالعربية

برنامج عرض تفاعلي عربي وإنجليزي مستقل، لا يحتاج PowerPoint. يجهّز فيه المعلم درسه ويعرضه على السبورة، ويتفاعل معه الطلاب بالفرق والبطاقات الملونة، ولاحقًا من هواتفهم.

### ما يعمل الآن (وضع «السبورة وحدها»)
- **دليل استخدام كامل داخل البرنامج:** موقع أم تطبيق، وأول درس، وطرق البناء، وأدوات العرض، والبطاقات، وأسئلة شائعة.
- **مكتبة النماذج:** ٨ دروس جاهزة، منها دروس «دليل المعلم» ودرس «مصادر الطاقة» (٢٢ شريحة).
- **درس بالذكاء الاصطناعي:** من نص الدرس أو PDF أو Word أو صور الكتاب إلى درس كامل بشرائح الشرح والأسئلة.
- **واجهة بلغتين:** العربية والإنجليزية، مع تبديل فوري من أعلى الصفحة.
- **دروس بلغتين:** لكل درس لغته (عربي من اليمين، إنجليزي من اليسار) بخط مناسب لكل لغة.
- **الشرائح:** عنوان، شرح بنقاط، صورة، فيديو (ملف يعمل بلا إنترنت أو رابط YouTube).
- **الاستيراد:** ملف PDF (كل صفحة شريحة)، صور صفحات الكتاب، ملف فيديو، أسئلة من «دليل المعلم».
- **الأسئلة:** اختيار من متعدد، صح أو خطأ، ملء الفراغ، إجابة قصيرة، سحابة كلمات، «أشِر إلى المكان» على صورة.
- **فيديو تفاعلي:** أسئلة تظهر داخل الفيديو عند دقائق يحددها المعلم.
- **أدوات العرض:** عدّ البطاقات الملونة لكل خيار، كشف الإجابة، القلم، المؤقت بصوت تنبيه، طالب عشوائي، فرق ولوحة نقاط، ملء الشاشة.
- **الحزمة الورقية:** ورقة عمل، ومفتاح إجابات، وبطاقات إجابة ملونة للطباعة.
- **ملف الدرس الواحد (.sabbora):** الدرس بصوره وفيديوهاته في ملف واحد يُشارك بالفلاش أو واتساب.
- **يعمل بلا إنترنت** بعد أول زيارة، ويُثبَّت على الجهاز كتطبيق.

### التشغيل
- **على الإنترنت:** ارفع محتويات المجلد إلى مستودع GitHub جديد، ثم **Settings → Pages → Deploy from a branch → main → / (root)**.
- **على جهازك:** شغّل خادمًا محليًا بسيطًا في المجلد، ثم افتح `http://localhost:8000`:
  ```
  python -m http.server 8000
  ```
  فتح `index.html` مباشرة من الملفات لا يكفي، لأن المتصفح يمنع الحفظ في هذه الحالة.

### المرحلة التالية
انظر [ROADMAP.md](ROADMAP.md): شبكة الفصل بلا إنترنت، ثم الحصص عبر الإنترنت.

---

## In English

A standalone Arabic–English interactive presentation app that does not need PowerPoint. Teachers build a lesson and present it on the board; students take part in teams and with coloured cards, and later from their phones.

### Working now ("Board only" mode)
- **A complete in-app user guide:** website or app, your first lesson, ways to build, presenting tools, cards and FAQ.
- **Template library:** 8 ready lessons, including the Teacher's Guide lessons and the Energy Sources lesson (22 slides).
- **AI lesson:** from lesson text, a PDF, a Word file or textbook photos to a full lesson with explanation slides and questions.
- **Two interface languages:** Arabic and English, switched instantly from the top bar.
- **Two lesson languages:** each lesson has its own language (Arabic right-to-left, English left-to-right) with a suitable typeface for each.
- **Slides:** title, bullet explanation, image, video (an offline file or a YouTube link).
- **Import:** PDF (one slide per page), textbook photos, video files, questions from Teacher's Guide.
- **Questions:** multiple choice, true or false, fill in the blank, short answer, word cloud, and "point to it" on an image.
- **Interactive video:** questions appear inside the video at moments the teacher chooses.
- **Presenting tools:** coloured-card tally per option, answer reveal, pen, timer with an alert sound, random student picker, teams and scoreboard, full screen.
- **Paper pack:** worksheet, answer key and printable coloured answer cards.
- **Single lesson file (.sabbora):** the whole lesson, with its images and videos, in one file to share by USB stick or WhatsApp.
- **Works offline** after the first visit, and installs as an app.

### Running it
- **Online:** upload the folder contents to a new GitHub repository, then **Settings → Pages → Deploy from a branch → main → / (root)**.
- **On your computer:** run a simple local server in the folder (`python -m http.server 8000`) and open `http://localhost:8000`. Opening `index.html` directly from the file system is not enough, because the browser blocks saving there.

## Third-party components
| Component | License |
|---|---|
| pdf.js 3.11.174 | Apache-2.0 |
| mammoth.js 1.8.0 | BSD-2-Clause |
| fflate 0.8.2 (Excel files) | MIT |
| IBM Plex Sans Arabic | SIL OFL 1.1 |
| Amiri | SIL OFL 1.1 |
| Lexend | SIL OFL 1.1 |
| Inter | SIL OFL 1.1 |
| Amiri | SIL OFL 1.1 |

License files are in `vendor/`.
