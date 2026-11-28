"use strict";
/* دليل الاستخدام باللغتين. User guide in both languages. */
window.GUIDE = {
  ar: [
    { id: "what", title: "ما هي سبّورة؟", blocks: [
      { p: "سبّورة برنامج تعرض به درسك على السبورة أو الشاشة، وتطرح فيه أسئلة يتفاعل معها الطلاب. لا يحتاج PowerPoint، ويعمل بلا إنترنت." },
      { p: "في هذه النسخة يعمل وضع «السبورة وحدها»: المعلم وجهاز العرض فقط، ويتفاعل الطلاب بالفرق والبطاقات الملونة. للتسليم من هواتف الطلاب، راجع «خيارات تشغيل الحصة» وشغّل خادم الفصل من الحزمة الكاملة." }
    ] },
    { id: "install", title: "موقع أم تطبيق مثبّت؟", blocks: [
      { p: "البرنامج نفسه يعمل بالطريقتين، والفرق في طريقة الفتح فقط:" },
      { table: { head: ["", "كموقع في المتصفح", "كتطبيق مثبّت"], rows: [
        ["كيف أفتحه", "من رابط الموقع", "من أيقونة «سبّورة» على سطح المكتب أو الهاتف"],
        ["الإنترنت", "يحتاجه في أول فتح فقط، ثم يعمل بدونه", "يعمل بلا إنترنت بعد التثبيت"],
        ["أين تُحفظ الدروس", "في هذا المتصفح على هذا الجهاز", "على هذا الجهاز"],
        ["الأنسب", "التجربة السريعة", "الاستخدام اليومي في الفصل"]
      ] } },
      { h: "كيف أثبّته؟" },
      { ol: [
        "على الحاسوب (Chrome أو Edge): افتح الموقع، ثم اضغط زر «ثبّت التطبيق» أعلى الصفحة، أو أيقونة التثبيت في شريط العنوان.",
        "على Android: من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».",
        "على iPhone وiPad: افتح الموقع في Safari، واضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»."
      ] },
      { tip: "الدروس لا تنتقل وحدها بين الأجهزة. لنقل درس: اضغط «حفظ كملف»، ثم «فتح ملف درس» على الجهاز الآخر." },
      { note: "فتح الملف index.html مباشرة من جهازك لا يكفي، لأن المتصفح يمنع الحفظ في هذه الحالة. افتحه دائمًا من رابط الموقع أو من التطبيق المثبّت." }
    ] },
    { id: "first", title: "أول درس في خمس دقائق", blocks: [
      { ol: [
        "افتح «مكتبة النماذج»، واختر درسًا جاهزًا، ثم اضغط «أضفه إلى دروسي».",
        "سيفتح المحرر: الشرائح في جانب، والمعاينة في الوسط، والتعديل في الجانب الآخر. غيّر أي نص تريده.",
        "اضغط «عرض». تنقّل بالسهمين، واضغط على الخيارات لعدّ البطاقات، ثم «كشف الإجابة».",
        "عند الانتهاء اضغط «خروج». كل شيء يُحفظ تلقائيًا."
      ] }
    ] },
    { id: "build", title: "طرق بناء الدرس", blocks: [
      { table: { head: ["الطريقة", "متى تستخدمها", "من أين"], rows: [
        ["نموذج جاهز", "تريد أن تبدأ فورًا أو تتعلم البرنامج", "مكتبة النماذج"],
        ["الذكاء الاصطناعي", "عندك نص الدرس أو PDF أو صور الكتاب", "«درس بالذكاء الاصطناعي»"],
        ["ملف جاهز: Word أو PowerPoint أو PDF أو Excel أو صور أو فيديو", "عندك مادتك الجاهزة. كل عنوان في Word وكل شريحة في PowerPoint تصبح شريحة، وبنك أسئلة Excel يصبح أسئلة", "«درس من ملف جاهز» في الرئيسية، أو داخل الدرس: إضافة شريحة ← استيراد ملف"],
        ["من الصفر", "تريد بناء درسك بنفسك", "«درس جديد»"],
        ["من «دليل المعلم»", "جهّزت أسئلة في دليل المعلم", "المحرر ← إضافة شريحة ← أسئلة من «دليل المعلم»"]
      ] } }
    ] },
    { id: "ai", title: "إنشاء درس بالذكاء الاصطناعي", blocks: [
      { ol: [
        "اضغط «درس بالذكاء الاصطناعي»، واكتب عنوان الدرس والمادة والصف، واختر لغة الدرس.",
        "ألصق نص الدرس، أو ارفع ملف PDF أو Word. إن كانت عندك صور صفحات فارفعها، وستُرفق في ChatGPT.",
        "اضغط «نسخ الطلب»، وافتح ChatGPT أو Gemini، والصق الطلب (وأرفق الصور إن وُجدت).",
        "انسخ الرد كاملًا، وارجع والصقه، ثم اضغط «إنشاء الدرس».",
        "يفتح الدرس في المحرر بشرائح الشرح والأسئلة. راجعه قبل الحصة."
      ] },
      { tip: "النسخة المجانية من ChatGPT أو Gemini تكفي. لا ترسل أسماء الطلاب أو درجاتهم إلى أي خدمة ذكاء اصطناعي." }
    ] },
    { id: "types", title: "أنواع الشرائح والأسئلة", blocks: [
      { table: { head: ["النوع", "ماذا يفعل", "في الفصل"], rows: [
        ["عنوان", "شريحة افتتاحية باسم الدرس", "—"],
        ["شرح", "عنوان ونقاط، مع صورة اختيارية", "تشرح منها وتكتب عليها بالقلم"],
        ["صورة", "صورة أو صفحة كتاب بحجم الشاشة", "تكتب عليها بالقلم"],
        ["فيديو", "ملف فيديو أو رابط YouTube، مع أسئلة داخل الفيديو", "يتوقف الفيديو ويظهر السؤال"],
        ["اختيار من متعدد", "من خيارين إلى ستة، لكل خيار لون وشكل", "يرفع الطلاب البطاقة الملونة وتعدّها أنت"],
        ["صح أو خطأ", "عبارة صحيحة أو خاطئة", "بطاقة ▲ للصح، وبطاقة ◆ للخطأ"],
        ["ملء الفراغ", "جملة فيها كلمة محذوفة", "يجيب الطلاب، ثم تكشف الكلمة"],
        ["إجابة قصيرة", "سؤال بإجابة قصيرة", "تستمع للإجابات، ثم تكشف الإجابة النموذجية"],
        ["سحابة كلمات", "سؤال يُجاب بكلمة", "تكتب كلمات الطلاب، فتكبر الكلمة المتكررة"],
        ["أشِر إلى المكان", "صورة يحدد عليها الطلاب موضعًا", "تضع مواضع إشاراتهم، ثم تكشف المكان الصحيح"]
      ] } }
    ] },
    { id: "present", title: "أدوات العرض على السبورة", blocks: [
      { table: { head: ["الأداة", "ماذا تفعل"], rows: [
        ["السابق / التالي", "التنقل بين الشرائح، أو بالأسهم والمسافة من لوحة المفاتيح"],
        ["كشف الإجابة", "يُظهر الإجابة الصحيحة، ويخفيها بضغطة ثانية"],
        ["عدّ البطاقات", "اضغط على الخيار مرة لكل بطاقة مرفوعة بلونه؛ زر الفأرة الأيمن ينقص العدد"],
        ["تصفير العدّ", "يمسح العدد لإعادة السؤال"],
        ["قلم وتظليل وأشكال", "ارسم بثمانية ألوان وثلاثة أحجام، وظلّل الكلمات، وارسم خطًا أو سهمًا أو مستطيلًا أو دائرة"],
        ["كتابة بلوحة المفاتيح", "اضغط على الشريحة واكتب نصًا، وحرّكه من ⠿. يعمل بالعربية والإنجليزية"],
        ["ممحاة وتراجع", "اضغط على أي خط أو نص لمسحه، و«تراجع» (Ctrl+Z) يلغي آخر خطوة"],
        ["ليزر", "نقطة حمراء تتبع المؤشر لتشير إلى ما تشرحه"],
        ["سبورة", "صفحة بيضاء أو مربعات أو أسطر أو سبورة خضراء بعد الشريحة الحالية للشرح والحل"],
        ["مؤقت", "عدّ تنازلي بحلقة ملونة، وجرس في النهاية"],
        ["جرس", "صوت جرس لطيف لجذب انتباه الفصل"],
        ["النجوم", "امنح الطالب نجمة بعد اختياره عشوائيًا، ولوحة متصدرين لكل فصل"],
        ["مجموعات", "يوزّع طلاب الفصل على مجموعات عشوائية بالعدد الذي تختاره"],
        ["تركيز وستارة وشاشة سوداء", "سلّط الضوء على جزء من الشريحة، أو اكشفها تدريجيًا، أو أخفِ الشاشة مؤقتًا"],
        ["كل الشرائح", "اضغط رقم الشريحة لترى كل الشرائح وتنتقل إلى أي منها"],
        ["طالب عشوائي", "يختار اسمًا من الفصل الحالي. أضف طلابك من الإعدادات ← فصولي وطلابي: نزّل نموذج Excel، وعبّئه، وارفعه"],
        ["الفرق", "لوحة نقاط حتى ستة فرق، تُحفظ لكل درس"],
        ["ملء الشاشة / خروج", "للعرض على جهاز العرض، والخروج يعيدك إلى المحرر"]
      ] } },
      { tip: "اختصارات تعمل بلوحة المفاتيح العربية والإنجليزية: P قلم، H تظليل، T كتابة، A أشكال، E ممحاة، L ليزر، N سبورة، K جرس، R طالب عشوائي، S تركيز، C ستارة، B شاشة سوداء، G كل الشرائح، Esc إنهاء الأداة. اضغط ? لعرضها." }
    ] },
    { id: "cards", title: "البطاقات الملونة", blocks: [
      { ol: [
        "من المحرر اضغط «الحزمة الورقية».",
        "اطبع صفحة البطاقات: طقم لكل طالب أو لكل مجموعة. ألصقها على ورق مقوّى لتدوم.",
        "عند سؤال الاختيار يرفع كل طالب بطاقة لون إجابته.",
        "اضغط على كل خيار في الشاشة بعدد البطاقات المرفوعة بلونه، فيظهر العدد والشريط.",
        "اضغط «كشف الإجابة» وناقش الإجابات مع الطلاب."
      ] },
      { tip: "الأشكال (▲ ◆ ● ■) تساعد الطلاب الذين يصعب عليهم تمييز الألوان." }
    ] },
    { id: "save", title: "الحفظ والمشاركة", blocks: [
      { ul: [
        "كل تعديل يُحفظ تلقائيًا على هذا الجهاز.",
        "«حفظ كملف» يحفظ الدرس كاملًا بصوره وفيديوهاته في ملف واحد (.sabbora).",
        "أرسل الملف لزميلك بالفلاش أو واتساب، فيفتحه من «فتح ملف درس».",
        "مسح بيانات المتصفح يحذف الدروس، فاحتفظ بملفات دروسك المهمة."
      ] }
    ] },
    { id: "faq", title: "أسئلة شائعة", blocks: [
      { faq: [
        ["لماذا لا تُحفظ دروسي؟", "على الأغلب فتحت الملف index.html مباشرة من جهازك. افتح البرنامج من رابط الموقع، أو ثبّته كتطبيق."],
        ["هل يعمل YouTube بلا إنترنت؟", "لا. للعرض بلا إنترنت استخدم ملف فيديو يحق لك استخدامه."],
        ["هل يجيب الطلاب من هواتفهم؟", "يمكنهم إرسال التسليمات بعد تشغيل خادم الفصل ومشاركة رابط النشاط من لوحة المعلم."],
        ["هل أحتاج اشتراكًا في الذكاء الاصطناعي؟", "لا، النسخة المجانية من ChatGPT أو Gemini تكفي."],
        ["كيف أنقل دروسي إلى جهاز آخر؟", "«حفظ كملف» على الجهاز الأول، ثم «فتح ملف درس» على الثاني."]
      ] }
    ] }
  ],
  en: [
    { id: "what", title: "What is Sabbora?", blocks: [
      { p: "Sabbora lets you present your lesson on the board or screen and ask questions that students respond to. It does not need PowerPoint, and it works without internet." },
      { p: "This version runs the “Board only” mode: just the teacher and a projector, with students taking part in teams and with coloured cards. Answering from phones comes in the next stage." }
    ] },
    { id: "install", title: "Website or installed app?", blocks: [
      { p: "It is the same app either way; only the way you open it changes:" },
      { table: { head: ["", "As a website", "As an installed app"], rows: [
        ["How to open it", "From the website link", "From the Sabbora icon on your desktop or phone"],
        ["Internet", "Needed the first time only, then works offline", "Works offline after installing"],
        ["Where lessons are saved", "In this browser on this device", "On this device"],
        ["Best for", "A quick try", "Everyday classroom use"]
      ] } },
      { h: "How do I install it?" },
      { ol: [
        "On a computer (Chrome or Edge): open the website, then press “Install app” at the top of the page, or the install icon in the address bar.",
        "On Android: from the browser menu ⋮ choose “Install app” or “Add to Home screen”.",
        "On iPhone and iPad: open the website in Safari, tap the Share button, then “Add to Home Screen”."
      ] },
      { tip: "Lessons do not move between devices on their own. To move a lesson, press “Save as file”, then “Open a lesson file” on the other device." },
      { note: "Opening index.html directly from your computer is not enough, because the browser blocks saving there. Always open it from the website link or the installed app." }
    ] },
    { id: "first", title: "Your first lesson in five minutes", blocks: [
      { ol: [
        "Open the “Template library”, choose a ready lesson, then press “Add to my lessons”.",
        "The editor opens: slides on one side, the preview in the middle, and editing on the other side. Change any text you like.",
        "Press “Present”. Move with the arrows, tap the options to count the cards, then press “Reveal answer”.",
        "When you finish, press “Exit”. Everything is saved automatically."
      ] }
    ] },
    { id: "build", title: "Ways to build a lesson", blocks: [
      { table: { head: ["Way", "When to use it", "Where"], rows: [
        ["Ready template", "You want to start now or learn the app", "Template library"],
        ["AI", "You have the lesson text, a PDF or textbook photos", "“AI lesson”"],
        ["A ready file: Word, PowerPoint, PDF, Excel, images or video", "You have your own material. Each Word heading and each PowerPoint slide becomes a slide; an Excel question bank becomes questions", "“Lesson from a file” on the home page, or inside a lesson: Add slide → Import a file"],
        ["From scratch", "You want to build it yourself", "“New lesson”"],
        ["From Teacher's Guide", "You prepared questions in Teacher's Guide", "Editor → Add slide → Questions from Teacher's Guide"]
      ] } }
    ] },
    { id: "ai", title: "Creating a lesson with AI", blocks: [
      { ol: [
        "Press “AI lesson”, type the lesson title, subject and grade, and choose the lesson language.",
        "Paste the lesson text, or upload a PDF or Word file. If you have photos of pages, upload them; you will attach them in ChatGPT.",
        "Press “Copy prompt”, open ChatGPT or Gemini, and paste it (attaching any photos).",
        "Copy the whole reply, come back and paste it, then press “Create lesson”.",
        "The lesson opens in the editor with explanation slides and questions. Review it before class."
      ] },
      { tip: "The free version of ChatGPT or Gemini is enough. Never send student names or grades to any AI service." }
    ] },
    { id: "types", title: "Slide and question types", blocks: [
      { table: { head: ["Type", "What it does", "In class"], rows: [
        ["Title", "An opening slide with the lesson name", "—"],
        ["Explanation", "A title and bullet points, with an optional image", "Teach from it and write on it with the pen"],
        ["Image", "A full-screen image or textbook page", "Write on it with the pen"],
        ["Video", "A video file or YouTube link, with questions inside the video", "The video pauses and a question appears"],
        ["Multiple choice", "Two to six options, each with a colour and a shape", "Students raise coloured cards and you count them"],
        ["True or false", "A statement that is true or false", "▲ card for true, ◆ card for false"],
        ["Fill in the blank", "A sentence with a missing word", "Students answer, then you reveal the word"],
        ["Short answer", "A question with a short answer", "Listen to answers, then reveal the model answer"],
        ["Word cloud", "A question answered with one word", "Type the students' words; repeated words grow"],
        ["Point to it", "An image where students pick a spot", "Mark where they point, then reveal the correct spot"]
      ] } }
    ] },
    { id: "present", title: "Presenting tools", blocks: [
      { table: { head: ["Tool", "What it does"], rows: [
        ["Previous / Next", "Move between slides, or use the arrow keys and space bar"],
        ["Reveal answer", "Shows the correct answer; press again to hide it"],
        ["Card count", "Tap an option once per card raised in its colour; right-click lowers the count"],
        ["Reset count", "Clears the count to ask again"],
        ["Pen, highlighter and shapes", "Draw in eight colours and three sizes, highlight words, and draw a line, arrow, rectangle or circle"],
        ["Typing", "Click on the slide and type text with the keyboard; move it with ⠿. Works in Arabic and English"],
        ["Eraser and undo", "Click any line or text to erase it; “Undo” (Ctrl+Z) reverses the last step"],
        ["Laser", "A red dot that follows the pointer"],
        ["Board", "A white, grid, lined or chalkboard page after the current slide for explaining and solving"],
        ["Timer", "A countdown with a coloured ring and a bell at the end"],
        ["Bell", "A gentle bell to get the class's attention"],
        ["Stars", "Give a star after a random pick, with a leaderboard per class"],
        ["Groups", "Splits the class into random groups of the size you choose"],
        ["Spotlight, curtain, black screen", "Light up part of the slide, reveal it step by step, or hide the screen for a moment"],
        ["All slides", "Click the slide number to see every slide and jump to any of them"],
        ["Random student", "Picks a name from the current class. Add students in Settings → My classes: download the Excel template, fill it, upload it"],
        ["Teams", "A scoreboard for up to six teams, saved per lesson"],
        ["Full screen / Exit", "For the projector; Exit takes you back to the editor"]
      ] } },
      { tip: "Shortcuts (work with Arabic and English keyboards): P pen, H highlighter, T type, A shapes, E eraser, L laser, N board, K bell, R random student, S spotlight, C curtain, B black screen, G all slides, Esc leaves the tool. Press ? to see them." }
    ] },
    { id: "cards", title: "Coloured cards", blocks: [
      { ol: [
        "In the editor, press “Paper pack”.",
        "Print the cards page: one set per student or per group. Stick them on card so they last.",
        "For a multiple-choice question, each student raises the card in the colour of their answer.",
        "Tap each option on screen once per card raised in its colour; the count and bar appear.",
        "Press “Reveal answer” and discuss the answers with the class."
      ] },
      { tip: "The shapes (▲ ◆ ● ■) help students who find it hard to tell colours apart." }
    ] },
    { id: "save", title: "Saving and sharing", blocks: [
      { ul: [
        "Every change is saved automatically on this device.",
        "“Save as file” saves the whole lesson, with its images and videos, in one file (.sabbora).",
        "Send the file to a colleague by USB stick or WhatsApp; they open it with “Open a lesson file”.",
        "Clearing your browser data deletes your lessons, so keep files of the lessons that matter."
      ] }
    ] },
    { id: "faq", title: "Common questions", blocks: [
      { faq: [
        ["Why aren't my lessons saved?", "You most likely opened index.html directly from your computer. Open the app from the website link, or install it."],
        ["Does YouTube work offline?", "No. To present offline, use a video file you have the right to use."],
        ["Can students answer from their phones?", "That is the “Classroom network” mode, the next development stage."],
        ["Do I need an AI subscription?", "No. The free version of ChatGPT or Gemini is enough."],
        ["How do I move my lessons to another device?", "“Save as file” on the first device, then “Open a lesson file” on the second."]
      ] }
    ] }
  ]
};
