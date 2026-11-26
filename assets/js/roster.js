"use strict";
/* سبّورة — نموذج Excel لأسماء الطلاب: تنزيل النموذج، وقراءة الملف بعد تعبئته، وفحص الأخطاء.
   إعداد وتنفيذ: عبد الرحمن عوض الكريم (أبو هيثم). */
window.Roster = (() => {
  const T = {
    ar: {
      sheet: "الطلاب", help: "التعليمات", file: "نموذج أسماء الطلاب - سبّورة.xlsx",
      cols: ["م", "اسم الطالب", "الصف", "الشعبة", "رقم الطالب (اختياري)"],
      grades: ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر", "الحادي عشر", "الثاني عشر"],
      sections: ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح", "ط", "ي"],
      pName: ["اسم الطالب", "اكتب الاسم الثلاثي، حرفان على الأقل."], eName: ["الاسم غير صحيح", "اكتب الاسم بحرفين على الأقل، وبلا أرقام."],
      pGrade: ["الصف", "اختر الصف من القائمة."], eGrade: ["اختر من القائمة", "اضغط السهم بجانب الخانة واختر الصف."],
      pSec: ["الشعبة", "اختر الشعبة من القائمة."], eSec: ["اختر من القائمة", "اضغط السهم بجانب الخانة واختر الشعبة."],
      pId: ["رقم الطالب", "اختياري. اكتبه كما في سجل المدرسة."],
      howTitle: "طريقة تعبئة النموذج",
      how: [
        "١. اكتب في ورقة «الطلاب» اسم كل طالب في سطر، في عمود «اسم الطالب».",
        "٢. اختر «الصف» و«الشعبة» من القائمة المنسدلة (اضغط السهم بجانب الخانة). لا تكتبهما بيدك.",
        "٣. إن كان لك فصل واحد، يمكنك ترك الصف والشعبة فارغين.",
        "٤. «رقم الطالب» اختياري.",
        "٥. لا تغيّر عناوين الأعمدة، ولا تحذف ورقة «الطلاب».",
        "٦. احفظ الملف بصيغة Excel ‏(xlsx)، ثم ارفعه في سبّورة من: الإعدادات ← فصولي وطلابي ← ارفع الملف.",
        "سيفحص سبّورة الملف قبل الحفظ، ويخبرك بأي سطر فيه خطأ لتصححه.",
        "",
        "مثال:  أحمد محمد علي  |  السابع  |  أ"
      ],
      noClass: "فصلي"
    },
    en: {
      sheet: "Students", help: "Instructions", file: "Sabbora student list template.xlsx",
      cols: ["#", "Student name", "Grade", "Section", "Student ID (optional)"],
      grades: ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"],
      sections: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
      pName: ["Student name", "Full name, at least 2 letters."], eName: ["Invalid name", "Use at least 2 letters and no digits."],
      pGrade: ["Grade", "Choose the grade from the list."], eGrade: ["Choose from the list", "Click the arrow next to the cell and pick a grade."],
      pSec: ["Section", "Choose the section from the list."], eSec: ["Choose from the list", "Click the arrow next to the cell and pick a section."],
      pId: ["Student ID", "Optional. As in the school register."],
      howTitle: "How to fill in the template",
      how: [
        "1. In the “Students” sheet, type one student per row in the “Student name” column.",
        "2. Pick “Grade” and “Section” from the drop-down list (click the arrow next to the cell). Don't type them.",
        "3. If you teach one class only, you can leave Grade and Section empty.",
        "4. “Student ID” is optional.",
        "5. Don't change the column headings or delete the “Students” sheet.",
        "6. Save as Excel (xlsx) and upload it in Sabbora: Settings → My classes → Upload file.",
        "Sabbora checks the file before saving and tells you which row needs fixing.",
        "",
        "Example:  Sara Ahmed  |  Grade 7  |  A"
      ],
      noClass: "My class"
    }
  };

  /* ---------- أدوات ---------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const colL = i => String.fromCharCode(65 + i);
  const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩", FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  const latinDigits = s => String(s).replace(/[٠-٩]/g, d => AR_DIGITS.indexOf(d)).replace(/[۰-۹]/g, d => FA_DIGITS.indexOf(d));
  const clean = s => latinDigits(String(s ?? "")).replace(/[‎‏‪-‮]/g, "").replace(/\s+/g, " ").trim();
  const norm = s => clean(s).replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/^الصف\s*/, "").replace(/^grade\s*/i, "").toLowerCase();

  /* ---------- كتابة النموذج ---------- */
  function cell(ref, value, style, number) {
    if (value == null || value === "") return `<c r="${ref}" s="${style}"/>`;
    if (number) return `<c r="${ref}" s="${style}"><v>${value}</v></c>`;
    return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${esc(value)}</t></is></c>`;
  }
  function validation(sqref, type, formula, prompt, error, extra = "") {
    return `<dataValidation type="${type}" allowBlank="1" showInputMessage="1" showErrorMessage="1"${extra} errorTitle="${esc(error ? error[0] : "")}" error="${esc(error ? error[1] : "")}" promptTitle="${esc(prompt[0])}" prompt="${esc(prompt[1])}" sqref="${sqref}">${formula}</dataValidation>`;
  }

  /* رقم الصف أو الشعبة بأي لغة كُتب (−1 إن لم يُعرف) */
  const gIdx = g => g ? Math.max(T.ar.grades.indexOf(g), T.en.grades.indexOf(g)) : -1;
  const sIdx = s => s ? Math.max(T.ar.sections.indexOf(s), T.en.sections.indexOf(s)) : -1;

  function buildTemplate(lang, classes = []) {
    const L = T[lang] || T.ar, rtl = lang !== "en";
    const existing = [];
    classes.forEach(c => {
      const g = gIdx(c.grade) >= 0 ? L.grades[gIdx(c.grade)] : "", sec = sIdx(c.section) >= 0 ? L.sections[sIdx(c.section)] : "";
      c.students.forEach(s => existing.push([s.name, g, sec, s.sid || ""]));
    });
    const rows = Math.max(100, existing.length + 50);
    const last = rows + 1;
    let data = `<row r="1" ht="30" customHeight="1">${L.cols.map((h, i) => cell(colL(i) + "1", h, 1)).join("")}</row>`;
    for (let r = 2; r <= last; r++) {
      const ex = existing[r - 2] || [];
      data += `<row r="${r}" ht="22" customHeight="1">${cell("A" + r, r - 1, 2, true)}${cell("B" + r, ex[0], 3)}${cell("C" + r, ex[1], 3)}${cell("D" + r, ex[2], 3)}${cell("E" + r, ex[3], 4)}</row>`;
    }
    const list = arr => `<formula1>"${esc(arr.join(","))}"</formula1>`;
    const dv = [
      validation(`B2:B${last}`, "textLength", "<formula1>2</formula1><formula2>60</formula2>", L.pName, L.eName, ' operator="between"'),
      validation(`C2:C${last}`, "list", list(L.grades), L.pGrade, L.eGrade),
      validation(`D2:D${last}`, "list", list(L.sections), L.pSec, L.eSec),
      validation(`E2:E${last}`, "textLength", "<formula1>20</formula1>", L.pId, null, ' operator="lessThanOrEqual"')
    ];
    const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetPr><tabColor rgb="FF0B3A35"/><pageSetUpPr fitToPage="1"/></sheetPr>
<dimension ref="A1:E${last}"/>
<sheetViews><sheetView ${rtl ? 'rightToLeft="1" ' : ""}tabSelected="1" zoomScale="120" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="B2" sqref="B2"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols><col min="1" max="1" width="6" customWidth="1"/><col min="2" max="2" width="36" customWidth="1"/><col min="3" max="3" width="16" customWidth="1"/><col min="4" max="4" width="12" customWidth="1"/><col min="5" max="5" width="22" customWidth="1"/></cols>
<sheetData>${data}</sheetData>
<dataValidations count="${dv.length}">${dv.join("")}</dataValidations>
<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
<pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
    let help = cell("A1", L.howTitle, 5) ;
    let helpRows = `<row r="1" ht="28" customHeight="1">${help}</row>`;
    L.how.forEach((line, i) => { helpRows += `<row r="${i + 3}" ht="22" customHeight="1">${cell("A" + (i + 3), line, 6)}</row>`; });
    const sheet2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetPr><tabColor rgb="FFE7BD6C"/></sheetPr>
<sheetViews><sheetView ${rtl ? 'rightToLeft="1" ' : ""}showGridLines="0" workbookViewId="0"/></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols><col min="1" max="1" width="110" customWidth="1"/></cols>
<sheetData>${helpRows}</sheetData>
<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
</worksheet>`;
    const align = rtl ? "right" : "left";
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="5"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><sz val="10"/><color rgb="FF8A9B98"/><name val="Arial"/></font><font><b/><sz val="15"/><color rgb="FF0B3A35"/><name val="Arial"/></font><font><sz val="12"/><color rgb="FF16302E"/><name val="Arial"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B3A35"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF4F0"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFC9D9D3"/></left><right style="thin"><color rgb="FFC9D9D3"/></right><top style="thin"><color rgb="FFC9D9D3"/></top><bottom style="thin"><color rgb="FFC9D9D3"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="7">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="49" fontId="4" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${align}" vertical="center"/></xf>
<xf numFmtId="49" fontId="4" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="${align}" vertical="center"/></xf>
<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="${align}" vertical="center" wrapText="1"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
    const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<bookViews><workbookView activeTab="0"/></bookViews>
<sheets><sheet name="${esc(L.sheet)}" sheetId="1" r:id="rId1"/><sheet name="${esc(L.help)}" sheetId="2" r:id="rId2"/></sheets>
</workbook>`;
    const enc = s => fflate.strToU8(s);
    const files = {
      "[Content_Types].xml": enc(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`),
      "_rels/.rels": enc(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`),
      "docProps/core.xml": enc(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(L.file.replace(".xlsx", ""))}</dc:title><dc:creator>سبّورة — عبد الرحمن عوض الكريم (أبو هيثم)</dc:creator></cp:coreProperties>`),
      "xl/workbook.xml": enc(workbook),
      "xl/_rels/workbook.xml.rels": enc(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`),
      "xl/styles.xml": enc(styles),
      "xl/worksheets/sheet1.xml": enc(sheet1),
      "xl/worksheets/sheet2.xml": enc(sheet2)
    };
    const zip = fflate.zipSync(files, { level: 6 });
    return { blob: new Blob([zip], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), name: L.file };
  }

  /* ---------- قراءة الملف ---------- */
  const xml = s => new DOMParser().parseFromString(s, "application/xml");
  const byTag = (node, tag) => [...node.getElementsByTagName(tag)];
  const textOf = node => byTag(node, "t").map(t => t.textContent).join("");
  const colIndex = ref => { const m = /^([A-Z]+)/.exec(ref || ""); if (!m) return -1; let n = 0; for (const ch of m[1]) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };

  function readXlsx(buf) {
    let files;
    try { files = fflate.unzipSync(new Uint8Array(buf)); } catch { throw new Error("not_xlsx"); }
    const get = p => files[p] ? fflate.strFromU8(files[p]) : null;
    const wb = get("xl/workbook.xml");
    if (!wb) throw new Error("not_xlsx");
    const sheets = byTag(xml(wb), "sheet").map(s => ({ name: s.getAttribute("name"), rid: s.getAttribute("r:id") || s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") }));
    const wanted = sheets.find(s => /^(الطلاب|students)$/i.test((s.name || "").trim())) || sheets[0];
    const rels = byTag(xml(get("xl/_rels/workbook.xml.rels") || "<r/>"), "Relationship");
    const rel = rels.find(r => r.getAttribute("Id") === wanted.rid);
    let target = rel ? rel.getAttribute("Target") : "worksheets/sheet1.xml";
    target = target.startsWith("/") ? target.slice(1) : "xl/" + target.replace(/^\.\//, "");
    const shared = get("xl/sharedStrings.xml") ? byTag(xml(get("xl/sharedStrings.xml")), "si").map(textOf) : [];
    const sheet = get(target);
    if (!sheet) throw new Error("no_sheet");
    const out = [];
    byTag(xml(sheet), "row").forEach(row => {
      const r = Number(row.getAttribute("r")) || out.length + 1;
      const vals = [];
      byTag(row, "c").forEach(c => {
        const i = colIndex(c.getAttribute("r"));
        if (i < 0 || i > 30) return;
        const type = c.getAttribute("t");
        const v = byTag(c, "v")[0];
        let val = "";
        if (type === "s") val = shared[Number(v?.textContent)] ?? "";
        else if (type === "inlineStr") val = textOf(c);
        else val = v ? v.textContent : "";
        vals[i] = val;
      });
      out.push({ r, vals });
    });
    return out;
  }

  function readCsv(text) {
    text = text.replace(/^﻿/, "");
    const first = text.split(/\r?\n/)[0] || "";
    const delim = [";", "\t", ","].map(d => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], field = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; } else field += ch; }
      else if (ch === '"') q = true;
      else if (ch === delim) { row.push(field); field = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(field); rows.push(row); row = []; field = ""; }
      else field += ch;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    return rows.map((vals, k) => ({ r: k + 1, vals }));
  }

  const ALIASES = {
    name: ["اسم الطالب", "الاسم", "اسم", "student name", "name", "full name"],
    grade: ["الصف", "grade", "class level", "year"],
    section: ["الشعبة", "الشعبه", "الفصل", "section", "class"],
    sid: ["رقم الطالب", "رقم الطالب (اختياري)", "الرقم", "student id", "student id (optional)", "id"]
  };

  /* يحوّل صفوف الملف إلى طلاب مع فحص كل صف */
  function analyse(rows, lang) {
    const L = T[lang] || T.ar, other = T[lang === "en" ? "ar" : "en"];
    const msg = lang === "en"
      ? { noName: "Name is empty", short: "Name is too short", digits: "Name contains digits", grade: "Grade is not from the list", section: "Section is not from the list", dupId: "Student ID repeated", dup: "Name repeated in this class", row: "row" }
      : { noName: "الاسم فارغ", short: "الاسم قصير جدًا", digits: "الاسم فيه أرقام", grade: "الصف ليس من القائمة", section: "الشعبة ليست من القائمة", dupId: "رقم الطالب مكرر", dup: "الاسم مكرر في هذا الفصل", row: "السطر" };
    // تحديد الأعمدة من صف العناوين
    let map = { name: 1, grade: 2, section: 3, sid: 4 }, start = 0;
    const hIdx = rows.slice(0, 5).findIndex(row => row.vals.some(v => ALIASES.name.includes(norm(v)) || ALIASES.name.map(norm).includes(norm(v))));
    if (hIdx >= 0) {
      const h = rows[hIdx].vals.map(norm);
      map = {};
      for (const [k, al] of Object.entries(ALIASES)) { const i = h.findIndex(v => al.map(norm).includes(v)); if (i >= 0) map[k] = i; }
      start = hIdx + 1;
    } else {
      const filled = rows.map(r => r.vals.filter(v => clean(v)).length);
      if (filled.every(n => n <= 1)) { const col = rows.map(r => r.vals.findIndex(v => clean(v))).find(i => i >= 0) ?? 0; map = { name: col }; }
    }
    const n = x => new Intl.NumberFormat(lang === "en" ? "en-US" : "ar-EG").format(x);
    const gk = x => norm(x).replace(/^ال/, "").replace(/ ال/g, " ");
    const gradeKey = new Map(), secKey = new Map();
    [L, other].forEach(x => {
      x.grades.forEach((g, i) => { gradeKey.set(gk(g), L.grades[i]); gradeKey.set(String(i + 1), L.grades[i]); });
      x.sections.forEach((s, i) => secKey.set(norm(s), L.sections[i]));
    });
    secKey.set(norm("ه"), L.sections[4]);
    const out = [];
    const seenName = new Map(), seenId = new Map();
    rows.slice(start).forEach(row => {
      const v = k => map[k] == null ? "" : clean(row.vals[map[k]]);
      const name = v("name"), gRaw = v("grade"), sRaw = v("section"), sid = v("sid");
      if (!name && !gRaw && !sRaw && !sid) return;
      const errors = [], warns = [];
      if (!name) errors.push(msg.noName);
      else if (name.replace(/[^\p{L}]/gu, "").length < 2) errors.push(msg.short);
      else if (/\d/.test(name)) errors.push(msg.digits);
      let grade = "", section = "";
      if (gRaw) { grade = gradeKey.get(gk(gRaw)) || ""; if (!grade) errors.push(msg.grade + ": «" + gRaw + "»"); }
      if (sRaw) { section = secKey.get(norm(sRaw)) || ""; if (!section) errors.push(msg.section + ": «" + sRaw + "»"); }
      const cls = grade || section ? [grade, section].filter(Boolean).join(" / ") : L.noClass;
      if (name && !errors.length) {
        const k = cls + "|" + norm(name);
        if (seenName.has(k)) warns.push(msg.dup + " (" + msg.row + " " + n(seenName.get(k)) + ")"); else seenName.set(k, row.r);
        if (sid) { const ki = cls + "|" + sid; if (seenId.has(ki)) errors.push(msg.dupId + " (" + msg.row + " " + n(seenId.get(ki)) + ")"); else seenId.set(ki, row.r); }
      }
      out.push({ row: row.r, name, grade, section, sid, cls, errors, warns });
    });
    return out;
  }

  async function parseFile(file, lang) {
    const name = (file.name || "").toLowerCase();
    if (name.endsWith(".xls")) throw new Error("old_xls");
    if (name.endsWith(".csv") || name.endsWith(".txt") || file.type === "text/csv") return analyse(readCsv(await file.text()), lang);
    return analyse(readXlsx(await file.arrayBuffer()), lang);
  }

  return { buildTemplate, parseFile, T, gIdx, sIdx };
})();
