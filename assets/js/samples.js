"use strict";
/* درسان تجريبيان (عربي وإنجليزي) ليرى المعلم البرنامج يعمل فورًا. */
window.SAMPLES = {
  media: {
    "sample-water": `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c2410c"/></marker></defs><rect width="800" height="500" fill="#dff0fb"/><circle cx="700" cy="80" r="46" fill="#f5b841"/><g stroke="#f5b841" stroke-width="6" stroke-linecap="round"><line x1="700" y1="14" x2="700" y2="0"/><line x1="636" y1="80" x2="620" y2="80"/><line x1="655" y1="35" x2="644" y2="24"/><line x1="745" y1="125" x2="756" y2="136"/></g><polygon points="430,500 620,215 800,410 800,500" fill="#7d8f55"/><polygon points="620,215 585,268 612,258 635,275 655,262" fill="#fff"/><rect x="0" y="372" width="470" height="128" fill="#3e8fd6"/><path d="M0 372q30-14 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0" fill="none" stroke="#9fd0f5" stroke-width="5"/><path d="M600 300C565 375 515 400 455 418" fill="none" stroke="#3e8fd6" stroke-width="12" stroke-linecap="round"/><g fill="#fff" stroke="#b7c7d8" stroke-width="3"><ellipse cx="360" cy="105" rx="72" ry="40"/><ellipse cx="425" cy="88" rx="62" ry="48"/><ellipse cx="482" cy="110" rx="58" ry="36"/></g><g stroke="#3e63dd" stroke-width="5" stroke-linecap="round"><line x1="430" y1="165" x2="418" y2="205"/><line x1="465" y1="165" x2="453" y2="205"/><line x1="500" y1="160" x2="488" y2="200"/><line x1="448" y1="220" x2="436" y2="258"/><line x1="483" y1="220" x2="471" y2="258"/></g><path d="M160 360C120 300 210 260 170 200S230 150 270 130" fill="none" stroke="#c2410c" stroke-width="5" stroke-dasharray="12 10" marker-end="url(#a)"/><path d="M230 360C195 305 280 270 245 215" fill="none" stroke="#c2410c" stroke-width="5" stroke-dasharray="12 10" marker-end="url(#a)"/></svg>`,
    "sample-plant": `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="500" viewBox="0 0 600 500"><rect width="600" height="500" fill="#f2faef"/><circle cx="520" cy="70" r="38" fill="#f5b841"/><rect y="330" width="600" height="170" fill="#a47148"/><g fill="none" stroke="#e8d3b5" stroke-width="7" stroke-linecap="round"><path d="M300 330V420"/><path d="M300 360C280 380 250 385 230 410"/><path d="M300 360C320 380 352 386 372 410"/><path d="M300 395C285 420 265 430 250 460"/><path d="M300 395C318 420 338 430 352 462"/><path d="M300 420L300 470"/></g><rect x="293" y="150" width="14" height="182" rx="6" fill="#3b8a3a"/><g fill="#55a84f"><ellipse cx="248" cy="262" rx="52" ry="22" transform="rotate(-25 248 262)"/><ellipse cx="352" cy="228" rx="52" ry="22" transform="rotate(25 352 228)"/><ellipse cx="254" cy="196" rx="40" ry="17" transform="rotate(-25 254 196)"/></g><g fill="#e5484d"><circle cx="300" cy="96" r="24"/><circle cx="336" cy="120" r="24"/><circle cx="322" cy="160" r="24"/><circle cx="278" cy="160" r="24"/><circle cx="264" cy="120" r="24"/></g><circle cx="300" cy="130" r="20" fill="#f5b841"/></svg>`
  },
  lessons: [
    {
      id: "sample-ar",
      title: "دورة الماء في الطبيعة",
      subject: "العلوم",
      grade: "الرابع",
      lang: "ar",
      slides: [
        { type: "title", title: "دورة الماء في الطبيعة", text: "العلوم • الصف الرابع" },
        { type: "content", title: "كيف يتحرك الماء؟", text: "- تسخّن الشمس مياه البحار فيتبخر جزء منها.\n- يبرد بخار الماء في الأعلى فيتكاثف ويكوّن السحب.\n- تثقل القطرات فتسقط مطرًا أو ثلجًا أو بَرَدًا.\n- يعود الماء إلى البحار عبر الأنهار والمياه الجوفية.", media: "sample-water" },
        { type: "cloud", title: "اكتب كلمة واحدة تخطر ببالك عندما تسمع كلمة «مطر»." },
        { type: "mcq", title: "ما اسم عملية تحوّل الماء إلى بخار بفعل حرارة الشمس؟", options: ["التكاثف", "التبخر", "الهطول", "التجمد"], answer: 1, notes: "ذكّر الطلاب بتجربة الماء المغلي." },
        { type: "point", title: "أين يحدث التكاثف في الرسم؟ أشِر إليه.", media: "sample-water", hot: { x: 0.53, y: 0.2, r: 0.11 } },
        { type: "tf", title: "الهطول هو سقوط الماء على الأرض مطرًا أو ثلجًا أو بَرَدًا.", answer: 0 },
        { type: "fill", title: "تُسمّى عملية تحوّل بخار الماء إلى قطرات صغيرة ____.", answer: "التكاثف" },
        { type: "short", title: "رتّب مراحل دورة الماء الثلاث.", answer: "التبخر، ثم التكاثف، ثم الهطول." }
      ]
    },
    {
      id: "sample-en",
      title: "Parts of a Plant",
      subject: "Science",
      grade: "3",
      lang: "en",
      slides: [
        { type: "title", title: "Parts of a Plant", text: "Science • Grade 3" },
        { type: "content", title: "What does each part do?", text: "- Roots hold the plant in the soil and take in water.\n- The stem carries water up to the leaves.\n- Leaves use sunlight to make food for the plant.\n- Flowers make seeds that grow into new plants.", media: "sample-plant" },
        { type: "mcq", title: "Which part of the plant takes in water from the soil?", options: ["Leaves", "Roots", "Flower"], answer: 1 },
        { type: "point", title: "Point to the stem.", media: "sample-plant", hot: { x: 0.5, y: 0.5, r: 0.06 } },
        { type: "tf", title: "Leaves use sunlight to make food for the plant.", answer: 0 },
        { type: "fill", title: "Flowers make ____ that grow into new plants.", answer: "seeds" },
        { type: "cloud", title: "Name a plant you have seen this week." }
      ]
    }
  ]
};
