"use strict";
/* سبّورة — استيراد أي ملف جاهز: Word وExcel وPowerPoint وPDF والصور والفيديو.
   يُرجع شرائح بصيغة سبّورة؛ الوسائط في الحقل _blob ويحفظها التطبيق.
   إعداد وتنفيذ: عبد الرحمن عوض الكريم (أبو هيثم). */
window.Importer = (() => {
  const loaded = {};
  const loadScript = src => loaded[src] || (loaded[src] = new Promise((ok, fail) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => fail(new Error("load " + src)); document.head.append(s); }));
  const clean = s => String(s ?? "").replace(/[‎‏‪-‮]/g, "").replace(/\s+/g, " ").trim();
  const latin = s => String(s ?? "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
  const norm = s => latin(clean(s)).replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();
  const words = s => clean(s).split(" ").filter(Boolean).length;
  const baseName = n => n.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  const detectLang = text => { const a = (text.match(/[؀-ۿ]/g) || []).length, l = (text.match(/[A-Za-z]/g) || []).length; return a >= l * 0.5 ? "ar" : "en"; };
  const dataUrlToBlob = async u => (await fetch(u)).blob();
  const xml = s => new DOMParser().parseFromString(s, "application/xml");
  const byTag = (n, t) => [...n.getElementsByTagName(t)];
  const lastPart = n => n.localName || n.nodeName.split(":").pop();
  const kids = (n, name) => [...n.childNodes].filter(c => c.nodeType === 1 && lastPart(c) === name);
  const desc = (n, name) => [...n.getElementsByTagName("*")].filter(c => lastPart(c) === name);
  const content = (title, bulletList) => ({ type: "content", title, text: bulletList.map(b => "- " + b).join("\n") });

  /* النص الطويل: ٦ نقاط أو نحو ٧٠ كلمة في الشريحة */
  function chunk(title, items, cont) {
    const parts = [];
    items.forEach(t => {
      if (words(t) <= 40) { parts.push(t); return; }
      const sents = t.match(/[^.!؟?؛]+[.!؟?؛]*/g) || [t];
      let acc = "";
      sents.forEach(x => { if (words(acc + " " + x) > 32 && acc) { parts.push(clean(acc)); acc = x; } else acc += " " + x; });
      if (clean(acc)) parts.push(clean(acc));
    });
    const out = []; let cur = [], w = 0;
    parts.forEach(p => { const pw = words(p); if (cur.length && (cur.length >= 6 || w + pw > 70)) { out.push(cur); cur = []; w = 0; } cur.push(p); w += pw; });
    if (cur.length) out.push(cur);
    return out.map((b, i) => content(i ? title + " " + cont : title, b));
  }
  function tables(title, rows, cont) {
    rows = rows.map(r => r.slice(0, 7).map(clean)).filter(r => r.some(Boolean));
    if (!rows.length) return [];
    const head = rows[0], body = rows.slice(1), per = 8, out = [];
    if (!body.length) return [{ type: "table", title, rows: [head] }];
    for (let k = 0; k < body.length; k += per) out.push({ type: "table", title: k ? title + " " + cont : title, rows: [head, ...body.slice(k, k + per)] });
    return out;
  }

  /* ---------- PDF: صورة لكل صفحة، ونصها في الملاحظات ---------- */
  async function pdf(file, onProgress) {
    await loadScript("vendor/pdf.min.js");
    const lib = window.pdfjsLib;
    try { lib.GlobalWorkerOptions.workerSrc = "vendor/pdf.worker.min.js"; } catch { /* */ }
    const buf = await file.arrayBuffer();
    let doc;
    try { doc = await lib.getDocument({ data: buf.slice(0), isEvalSupported: false }).promise; }
    catch { await loadScript("vendor/pdf.worker.min.js"); doc = await lib.getDocument({ data: buf.slice(0), isEvalSupported: false }).promise; }
    const slides = []; let all = "";
    const max = Math.min(doc.numPages, 120);
    for (let p = 1; p <= max; p++) {
      onProgress?.(p, max);
      const page = await doc.getPage(p);
      const vp0 = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: Math.min(2.4, 1800 / Math.max(vp0.width, vp0.height)) });
      const c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const tc = await page.getTextContent();
      const text = tc.items.map(i => i.str + (i.hasEOL ? "\n" : "")).join("").trim();
      all += " " + text;
      slides.push({ type: "image", title: "", notes: text, _blob: await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.86)) });
    }
    return { slides, text: all, truncated: doc.numPages > max ? doc.numPages : 0 };
  }

  /* ---------- Word ---------- */
  async function docx(file, cont) {
    await loadScript("vendor/mammoth.browser.min.js");
    const res = await window.mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() }, { styleMap: ["p[style-name='Title'] => h1.doc-title:fresh", "p[style-name='العنوان'] => h1.doc-title:fresh", "p[style-name='Subtitle'] => h2:fresh"] });
    const doc = new DOMParser().parseFromString("<div>" + res.value + "</div>", "text/html");
    let title = "";
    const dt = doc.querySelector("h1.doc-title");
    if (dt && clean(dt.textContent)) { title = clean(dt.textContent); dt.remove(); }
    const sections = []; let cur = { title: "", items: [] };
    const push = () => { if (cur.title || cur.items.length) sections.push(cur); };
    const walk = node => {
      for (const n of node.children) {
        const tag = n.tagName.toLowerCase();
        if (/^h[1-4]$/.test(tag)) { push(); cur = { title: clean(n.textContent), items: [] }; }
        else if (tag === "p") {
          n.querySelectorAll("img").forEach(img => cur.items.push({ img: img.getAttribute("src") }));
          const t = clean(n.textContent); const b = n.querySelector("strong");
          if (t) cur.items.push({ text: t, bold: !!b && clean(b.textContent) === t });
        } else if (tag === "ul" || tag === "ol") n.querySelectorAll(":scope > li").forEach(li => { const t = clean(li.textContent); if (t) cur.items.push({ text: t }); });
        else if (tag === "table") cur.items.push({ table: [...n.querySelectorAll("tr")].map(tr => [...tr.children].map(td => clean(td.textContent))) });
        else walk(n);
      }
    };
    walk(doc.body.firstElementChild); push();
    if (!sections.some(s => s.title)) {
      const all = sections.flatMap(s => s.items); sections.length = 0; cur = { title: "", items: [] };
      all.forEach(it => { if (it.bold && words(it.text) <= 10) { push(); cur = { title: it.text, items: [] }; } else cur.items.push(it); });
      push();
    }
    if (!title && sections[0] && !sections[0].title && sections[0].items[0]?.text && words(sections[0].items[0].text) <= 12 && sections.length > 1) { title = sections[0].items.shift().text; if (!sections[0].items.length) sections.shift(); }
    const slides = []; let text = title;
    for (const s of sections) {
      const t = s.title || title; let buf = [];
      text += "\n" + s.title;
      const flush = () => { if (buf.length) slides.push(...chunk(t, buf, cont)); buf = []; };
      for (const it of s.items) {
        if (it.img) { flush(); slides.push({ type: "image", title: t, _blob: await dataUrlToBlob(it.img) }); }
        else if (it.table) { flush(); slides.push(...tables(t, it.table, cont)); }
        else { buf.push(it.text); text += "\n" + it.text; }
      }
      flush();
      if (!s.items.length && s.title) slides.push({ type: "content", title: s.title, text: "" });
    }
    return { slides, title, text };
  }

  /* ---------- Excel و CSV ---------- */
  function readXlsx(buf) {
    const files = fflate.unzipSync(new Uint8Array(buf));
    const get = p => files[p] ? fflate.strFromU8(files[p]) : null;
    const wb = get("xl/workbook.xml"); if (!wb) throw new Error("bad");
    const rels = byTag(xml(get("xl/_rels/workbook.xml.rels") || "<r/>"), "Relationship");
    const shared = get("xl/sharedStrings.xml") ? byTag(xml(get("xl/sharedStrings.xml")), "si").map(si => byTag(si, "t").map(t => t.textContent).join("")) : [];
    const colIndex = ref => { const m = /^([A-Z]+)/.exec(ref || ""); if (!m) return -1; let n = 0; for (const ch of m[1]) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
    return byTag(xml(wb), "sheet").map(s => {
      const rid = s.getAttribute("r:id") || s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
      const rel = rels.find(r => r.getAttribute("Id") === rid);
      let target = rel ? rel.getAttribute("Target") : ""; target = target.startsWith("/") ? target.slice(1) : "xl/" + target.replace(/^\.\//, "");
      const sx = get(target); if (!sx) return null;
      const rows = [];
      byTag(xml(sx), "row").forEach(row => {
        const vals = [];
        byTag(row, "c").forEach(c => { const i = colIndex(c.getAttribute("r")); if (i < 0 || i > 40) return; const t = c.getAttribute("t"), v = byTag(c, "v")[0]; vals[i] = t === "s" ? shared[Number(v?.textContent)] ?? "" : t === "inlineStr" ? byTag(c, "t").map(x => x.textContent).join("") : v ? v.textContent : ""; });
        rows.push(Array.from(vals, x => clean(x)));
      });
      return { name: s.getAttribute("name"), rows: rows.filter(r => r.some(Boolean)) };
    }).filter(Boolean);
  }
  function readCsv(text) {
    text = text.replace(/^﻿/, "");
    const first = text.split(/\r?\n/)[0] || "";
    const delim = [";", "\t", ","].map(d => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < text.length; i++) { const ch = text[i]; if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; } else if (ch === '"') q = true; else if (ch === delim) { row.push(f); f = ""; } else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; } else f += ch; }
    if (f || row.length) { row.push(f); rows.push(row); }
    return [{ name: "", rows: rows.map(r => r.map(clean)).filter(r => r.some(Boolean)) }];
  }
  const H = {
    q: ["السؤال", "نص السؤال", "question", "question text"], type: ["نوع السؤال", "النوع", "type", "question type"],
    ans: ["رقم الخيار الصحيح", "الاجابه الصحيحه", "الاجابه", "answer", "correct answer", "correct option", "correct"],
    exp: ["الاجابه المتوقعه", "الاجابه المتوقعه (للاجابه القصيره)", "expected answer", "expected answer (short answer)", "model answer"],
    opt: [["الخيار 1", "الخيار ا", "ا", "option 1", "option a", "a"], ["الخيار 2", "الخيار ب", "ب", "option 2", "option b", "b"], ["الخيار 3", "الخيار ج", "ج", "option 3", "option c", "c"], ["الخيار 4", "الخيار د", "د", "option 4", "option d", "d"], ["الخيار 5", "option 5", "e"], ["الخيار 6", "option 6", "f"]]
  };
  const findCol = (head, al) => head.findIndex(h => al.map(norm).includes(norm(h)));
  function sheets(list, cont) {
    for (const sh of list) {
      const hi = sh.rows.slice(0, 5).findIndex(r => findCol(r, H.q) >= 0);
      if (hi < 0) continue;
      const head = sh.rows[hi];
      const c = { q: findCol(head, H.q), type: findCol(head, H.type), ans: findCol(head, H.ans), exp: findCol(head, H.exp), opt: H.opt.map(a => findCol(head, a)).filter(i => i >= 0) };
      const out = [];
      sh.rows.slice(hi + 1).forEach(r => {
        const title = r[c.q]; if (!title) return;
        const options = c.opt.map(i => r[i]).filter(Boolean);
        const tr = norm(c.type >= 0 ? r[c.type] : "");
        const type = /صح|خطا|true|false/.test(tr) ? "tf" : /قصير|short/.test(tr) ? "short" : /سحاب|cloud|راي|opinion/.test(tr) ? "cloud" : /فراغ|blank|fill/.test(tr) ? "fill" : options.length >= 2 ? "mcq" : "short";
        const a = norm(c.ans >= 0 ? r[c.ans] : "");
        if (type === "tf") out.push({ type, title, answer: /^(صح|صحيح|صحيحه|true|1)$/.test(a) ? 0 : 1 });
        else if (type === "mcq") {
          const L = ["ا", "ب", "ج", "د", "ه", "و"], Lt = ["a", "b", "c", "d", "e", "f"];
          let i = /^\d$/.test(a) ? Number(a) - 1 : L.indexOf(a) >= 0 ? L.indexOf(a) : Lt.indexOf(a);
          if (i < 0) i = options.findIndex(o => norm(o) === a);
          out.push({ type, title, options: options.slice(0, 6), answer: i >= 0 && i < options.length ? i : 0 });
        } else if (type === "cloud") out.push({ type, title });
        else out.push({ type, title: type === "fill" && !/_{2,}/.test(title) ? title + " ____" : title, answer: (c.exp >= 0 && r[c.exp]) || (c.ans >= 0 ? r[c.ans] : "") || "" });
      });
      if (out.length) return { slides: out, text: out.map(s => s.title).join("\n"), bank: true };
    }
    const slides = []; let text = "";
    list.forEach(sh => { slides.push(...tables(sh.name, sh.rows, cont)); text += sh.rows.map(r => r.join(" ")).join("\n"); });
    return { slides, text };
  }

  /* ---------- PowerPoint ---------- */
  async function pptx(file) {
    const files = fflate.unzipSync(new Uint8Array(await file.arrayBuffer()));
    const get = p => files[p] ? fflate.strFromU8(files[p]) : null;
    const relsOf = path => { const dir = path.slice(0, path.lastIndexOf("/")), name = path.slice(path.lastIndexOf("/") + 1); const r = get(dir + "/_rels/" + name + ".rels"); return r ? byTag(xml(r), "Relationship").map(x => ({ id: x.getAttribute("Id"), type: x.getAttribute("Type"), target: resolve(dir, x.getAttribute("Target")) })) : []; };
    const resolve = (dir, t) => { if (t.startsWith("/")) return t.slice(1); const parts = dir.split("/"); t.split("/").forEach(p => { if (p === "..") parts.pop(); else if (p !== ".") parts.push(p); }); return parts.join("/"); };
    const pres = get("ppt/presentation.xml"); if (!pres) throw new Error("bad");
    const presRels = relsOf("ppt/presentation.xml");
    const ids = desc(xml(pres), "sldId").map(n => n.getAttribute("r:id") || n.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"));
    const paraText = p => desc(p, "t").map(t => t.textContent).join("");
    const mime = n => /\.png$/i.test(n) ? "image/png" : /\.gif$/i.test(n) ? "image/gif" : /\.svg$/i.test(n) ? "image/svg+xml" : "image/jpeg";
    const slides = []; let title0 = "", all = "";
    for (const [k, rid] of ids.entries()) {
      const path = presRels.find(r => r.id === rid)?.target; if (!path || !get(path)) continue;
      const d = xml(get(path)); const rels = relsOf(path);
      let title = "", bullets = [], images = [], tbls = [];
      desc(d, "sp").forEach(sp => {
        const ph = desc(sp, "ph")[0]; const pht = ph ? ph.getAttribute("type") || "body" : "";
        if (/sldNum|dt|ftr/.test(pht)) return;
        const paras = desc(sp, "p").filter(p => lastPart(p.parentNode) === "txBody").map(p => clean(paraText(p))).filter(Boolean);
        if (!paras.length) return;
        if (!title && (pht === "title" || pht === "ctrTitle")) title = paras.join(" ");
        else bullets.push(...paras);
      });
      if (!title && bullets.length && words(bullets[0]) <= 12) title = bullets.shift();
      desc(d, "tbl").forEach(tb => tbls.push(desc(tb, "tr").map(tr => desc(tr, "tc").map(tc => clean(desc(tc, "t").map(t => t.textContent).join(" "))))));
      for (const blip of desc(d, "blip")) {
        const id = blip.getAttribute("r:embed") || blip.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "embed");
        const target = rels.find(r => r.id === id)?.target;
        if (target && files[target] && !/\.(emf|wmf)$/i.test(target)) images.push(new Blob([files[target]], { type: mime(target) }));
      }
      let notes = "";
      const np = rels.find(r => /notesSlide$/.test(r.type))?.target;
      if (np && get(np)) notes = desc(xml(get(np)), "sp").filter(sp => (desc(sp, "ph")[0]?.getAttribute("type")) === "body").map(sp => desc(sp, "p").map(p => clean(paraText(p))).filter(Boolean).join("\n")).join("\n");
      all += " " + title + " " + bullets.join(" ");
      if (k === 0 && title && !images.length && !tbls.length && bullets.length <= 1) { title0 = title; slides.push({ type: "title", title, text: bullets.join(" — "), notes }); continue; }
      if (bullets.length || (!images.length && !tbls.length)) slides.push({ type: "content", title, text: bullets.map(b => "- " + b).join("\n"), notes, _blob: images[0] || null });
      else if (images.length) slides.push({ type: "image", title, notes, _blob: images[0] });
      images.slice(bullets.length ? 1 : 1).forEach(b => slides.push({ type: "image", title, _blob: b }));
      tbls.forEach(rows => slides.push({ type: "table", title, rows: rows.map(r => r.slice(0, 7)).slice(0, 10) }));
    }
    return { slides, title: title0, text: all };
  }

  /* ---------- نقطة الدخول ---------- */
  async function parse(files, opts = {}) {
    files = [...files];
    const cont = opts.cont || "(تابع)";
    const out = { title: "", slides: [], text: "", note: "" };
    for (const f of files) {
      const n = f.name.toLowerCase();
      let r = null;
      if (n.endsWith(".pdf")) r = await pdf(f, opts.onProgress);
      else if (n.endsWith(".docx")) r = await docx(f, cont);
      else if (n.endsWith(".pptx")) { await loadScript("vendor/fflate.min.js"); r = await pptx(f); }
      else if (n.endsWith(".xlsx")) { await loadScript("vendor/fflate.min.js"); r = sheets(readXlsx(await f.arrayBuffer()), cont); }
      else if (n.endsWith(".csv")) r = sheets(readCsv(await f.text()), cont);
      else if (f.type.startsWith("image/")) r = { slides: [{ type: "image", title: "", _blob: f }], text: "" };
      else if (f.type.startsWith("video/")) r = { slides: [{ type: "video", title: baseName(f.name), _video: f, cues: [] }], text: baseName(f.name) };
      else if (/\.(doc|xls|ppt)$/.test(n)) throw new Error("old:" + n.split(".").pop());
      else throw new Error("type");
      if (r.truncated) out.note = "pdf:" + r.truncated;
      if (r.bank) out.bank = true;
      out.slides.push(...r.slides); out.text += " " + (r.text || "");
      if (!out.title) out.title = r.title || baseName(f.name);
    }
    out.lang = detectLang(out.title + " " + out.text);
    return out;
  }

  /* ---------- نموذج بنك الأسئلة (Excel) ---------- */
  function bankTemplate(lang) {
    const ar = lang !== "en";
    const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const cell = (ref, v, s, num) => v === "" || v == null ? `<c r="${ref}" s="${s}"/>` : num ? `<c r="${ref}" s="${s}"><v>${v}</v></c>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
    const T = ar ? {
      cols: ["م", "نوع السؤال", "السؤال", "الخيار 1", "الخيار 2", "الخيار 3", "الخيار 4", "رقم الخيار الصحيح", "الإجابة المتوقعة (للإجابة القصيرة)"],
      types: ["اختيار من متعدد", "صح أو خطأ", "إجابة قصيرة", "سحابة كلمات", "ملء الفراغ"], answers: ["1", "2", "3", "4", "صح", "خطأ"],
      sheet: "الأسئلة", help: "التعليمات", pt: ["نوع السؤال", "اختر النوع من القائمة."], pa: ["الإجابة الصحيحة", "اختيار من متعدد: رقم الخيار. صح أو خطأ: اختر صح أو خطأ."], err: ["اختر من القائمة", "اضغط السهم بجانب الخانة واختر من القائمة."],
      how: ["طريقة تعبئة بنك الأسئلة", "", "١. اكتب كل سؤال في سطر في ورقة «الأسئلة».", "٢. اختر «نوع السؤال» من القائمة المنسدلة.", "٣. اختيار من متعدد: اكتب الخيارات، ثم اختر «رقم الخيار الصحيح».", "٤. صح أو خطأ: اختر «صح» أو «خطأ» في عمود «رقم الخيار الصحيح».", "٥. إجابة قصيرة أو ملء الفراغ: اكتب الإجابة في العمود الأخير. في ملء الفراغ ضع ____ مكان الكلمة.", "٦. سحابة كلمات: اكتب السؤال فقط.", "٧. احفظ الملف، ثم ارفعه في سبّورة: «درس من ملف» أو «استيراد ملف» داخل الدرس."]
    } : {
      cols: ["#", "Question type", "Question", "Option 1", "Option 2", "Option 3", "Option 4", "Correct option", "Expected answer (short answer)"],
      types: ["Multiple choice", "True or false", "Short answer", "Word cloud", "Fill in the blank"], answers: ["1", "2", "3", "4", "True", "False"],
      sheet: "Questions", help: "Instructions", pt: ["Question type", "Choose the type from the list."], pa: ["Correct answer", "Multiple choice: option number. True or false: choose True or False."], err: ["Choose from the list", "Click the arrow next to the cell and pick a value."],
      how: ["How to fill in the question bank", "", "1. Type one question per row in the “Questions” sheet.", "2. Pick the “Question type” from the drop-down list.", "3. Multiple choice: type the options, then pick the “Correct option”.", "4. True or false: pick True or False in the “Correct option” column.", "5. Short answer or fill in the blank: type the answer in the last column. For fill in the blank put ____ where the word goes.", "6. Word cloud: type the question only.", "7. Save the file and upload it in Sabbora: “Lesson from a file” or “Import a file” inside a lesson."]
    };
    const L = "ABCDEFGHI", last = 101;
    let data = `<row r="1" ht="34" customHeight="1">${T.cols.map((h, i) => cell(L[i] + "1", h, 1)).join("")}</row>`;
    for (let r = 2; r <= last; r++) data += `<row r="${r}" ht="24" customHeight="1">${cell("A" + r, r - 1, 2, true)}${[...L.slice(1)].map(c => cell(c + r, "", c === "H" || c === "B" ? 4 : 3)).join("")}</row>`;
    const dv = (sq, list, p) => `<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" errorTitle="${esc(T.err[0])}" error="${esc(T.err[1])}" promptTitle="${esc(p[0])}" prompt="${esc(p[1])}" sqref="${sq}"><formula1>"${esc(list.join(","))}"</formula1></dataValidation>`;
    const dir = ar ? 'rightToLeft="1" ' : "", al = ar ? "right" : "left";
    const s1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><tabColor rgb="FF1F3A5F"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView ${dir}tabSelected="1" zoomScale="115" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="B2" sqref="B2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="1" width="5" customWidth="1"/><col min="2" max="2" width="18" customWidth="1"/><col min="3" max="3" width="46" customWidth="1"/><col min="4" max="7" width="18" customWidth="1"/><col min="8" max="8" width="15" customWidth="1"/><col min="9" max="9" width="28" customWidth="1"/></cols><sheetData>${data}</sheetData><dataValidations count="2">${dv("B2:B" + last, T.types, T.pt)}${dv("H2:H" + last, T.answers, T.pa)}</dataValidations><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
    const s2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><tabColor rgb="FFF5B841"/></sheetPr><sheetViews><sheetView ${dir}showGridLines="0" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="1" width="120" customWidth="1"/></cols><sheetData>${T.how.map((t, i) => `<row r="${i + 1}" ht="${i ? 22 : 30}" customHeight="1">${cell("A" + (i + 1), t, i ? 6 : 5)}</row>`).join("")}</sheetData></worksheet>`;
    const font = ar ? "Arial" : "Calibri";
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="5"><font><sz val="12"/><name val="${font}"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="${font}"/></font><font><sz val="10"/><color rgb="FF8A95A8"/><name val="${font}"/></font><font><b/><sz val="15"/><color rgb="FF1F3A5F"/><name val="${font}"/></font><font><sz val="12"/><color rgb="FF16233F"/><name val="${font}"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F3A5F"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF0FA"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF4DA"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFD9DFEA"/></left><right style="thin"><color rgb="FFD9DFEA"/></right><top style="thin"><color rgb="FFD9DFEA"/></top><bottom style="thin"><color rgb="FFD9DFEA"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="49" fontId="4" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${al}" vertical="center" wrapText="1"/></xf><xf numFmtId="49" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="${al}" vertical="center"/></xf><xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="${al}" vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    const enc = s => fflate.strToU8(s);
    const zip = fflate.zipSync({
      "[Content_Types].xml": enc(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`),
      "_rels/.rels": enc(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
      "xl/workbook.xml": enc(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${esc(T.sheet)}" sheetId="1" r:id="rId1"/><sheet name="${esc(T.help)}" sheetId="2" r:id="rId2"/></sheets></workbook>`),
      "xl/_rels/workbook.xml.rels": enc(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`),
      "xl/styles.xml": enc(styles), "xl/worksheets/sheet1.xml": enc(s1), "xl/worksheets/sheet2.xml": enc(s2)
    }, { level: 6 });
    return { blob: new Blob([zip], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), name: ar ? "نموذج بنك الأسئلة - سبّورة.xlsx" : "Sabbora question bank template.xlsx" };
  }

  return { parse, bankTemplate, accept: ".pdf,.docx,.pptx,.xlsx,.csv,.doc,.xls,.ppt,image/*,video/*" };
})();
