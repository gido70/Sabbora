'use strict';
const q = selector => document.querySelector(selector);
const labels = { audio: 'صوت', video: 'فيديو', screen: 'تسجيل الشاشة', image: 'صورة', link: 'رابط' };
const accepts = { audio: 'audio/*', video: 'video/*', screen: 'video/*', image: 'image/*' };
const params = new URLSearchParams(location.hash.slice(1));
const key = params.get('teacher');
let roomId = params.get('room');
const say = message => { q('#status').textContent = message; };
const node = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const failure = 'تعذّر إكمال العملية. تحقق من الاتصال أو من بقاء الاستقبال مفتوحًا.';
const api = async (suffix, { method = 'GET', data, headers = {}, room = true } = {}) => {
  if (key) headers.Authorization = 'Bearer ' + key;
  const response = await fetch('/api/rooms' + (room ? '/' + roomId : '') + suffix, {
    method, headers, body: data, cache: 'no-store'
  });
  if (!response.ok) throw new Error(response.status);
  return response;
};

async function refresh() {
  const room = await (await api('')).json();
  q('#close').disabled = !room.open;
  q('#items').replaceChildren(...room.items.map(item => {
    const row = node('li', [item.name, labels[item.kind], new Date(item.at).toLocaleTimeString('ar')].join(' · '));
    const download = node('button', 'تنزيل');
    const remove = node('button', 'حذف');
    download.onclick = async () => {
      try {
        const response = await api('/items/' + item.id);
        const url = URL.createObjectURL(await response.blob());
        const a = node('a', '');
        a.href = url;
        a.download = item.kind + '-' + item.id + item.extension;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch { say(failure); }
    };
    remove.onclick = async () => {
      if (!confirm('حذف هذا التسليم من مجلد الحصة؟')) return;
      try { await api('/items/' + item.id, { method: 'DELETE' }); await refresh(); }
      catch { say(failure); }
    };
    row.append(' ', download, remove);
    return row;
  }));
  if (!room.items.length) q('#items').append(node('li', 'لا توجد تسليمات بعد.'));
}
function joinLink() {
  try {
    const url = new URL(q('#address').value);
    q('#join-link').value = ['http:', 'https:'].includes(url.protocol) ? url.origin + '/#room=' + roomId : '';
  } catch { q('#join-link').value = ''; }
}
async function loadRooms() {
  const rooms = await (await api('', { room: false })).json();
  q('#rooms').replaceChildren(Object.assign(node('option', 'اختر حصة محفوظة'), { value: '' }),
    ...rooms.reverse().map(room => Object.assign(node('option', room.title), { value: room.id })));
  q('#rooms').value = roomId || '';
}
function teacher() {
  q('#teacher').hidden = false;
  q('#address').value = location.origin;
  q('#address').oninput = joinLink;
  void loadRooms().catch(() => say(failure));
  q('#rooms').onchange = async () => {
    roomId = q('#rooms').value;
    q('#activity').hidden = !roomId;
    if (!roomId) return;
    joinLink();
    await refresh().catch(() => say(failure));
  };
  for (const [kind, label] of Object.entries(labels)) {
    const item = node('label', '');
    const check = node('input', '');
    Object.assign(check, { type: 'checkbox', name: 'allowed', value: kind, checked: true });
    item.append(check, label);
    q('#options').append(item);
  }
  q('#setup').onsubmit = async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const allowed = form.getAll('allowed');
    if (!allowed.length) return say('اختر نوع تسليم واحدًا على الأقل.');
    try {
      const response = await api('', { room: false, method: 'POST', headers: { 'Content-Type': 'application/json' },
        data: JSON.stringify({ title: form.get('title'), allowed }) });
      roomId = (await response.json()).id;
      await loadRooms();
      q('#activity').hidden = false;
      joinLink();
      await refresh();
      say('الحصة مفتوحة. شارك رابط الطالب فقط.');
    } catch { say(failure); }
  };
  q('#refresh').onclick = () => refresh().catch(() => say(failure));
  q('#close').onclick = async () => {
    try { await api('/close', { method: 'POST' }); await refresh(); say('أُغلق الاستقبال.'); }
    catch { say(failure); }
  };
  setInterval(() => { if (roomId && !document.hidden) void refresh().catch(() => {}); }, 5000);
}

async function student() {
  const room = await (await api('')).json();
  q('#student').hidden = false;
  q('#activity-title').textContent = room.title;
  if (!room.open) { q('#submit').hidden = true; return say('هذه الحصة مغلقة.'); }
  const form = q('#submit');
  const { kind, name, file, link } = Object.fromEntries(['kind', 'name', 'file', 'link'].map(k => [k, form.elements.namedItem(k)]));
  const capture = q('#capture');
  const stop = q('#stop');
  let recording;
  let stream;
  let captured;
  let captureTimer;
  const update = () => {
    captured = null;
    q('#recorded').textContent = '';
    file.value = '';
    file.accept = accepts[kind.value] || '';
    q('#file-field').hidden = kind.value === 'link';
    q('#link-field').hidden = kind.value !== 'link';
    link.disabled = kind.value !== 'link';
    capture.hidden = !window.MediaRecorder || (kind.value === 'screen'
      ? !navigator.mediaDevices?.getDisplayMedia : !['audio', 'video'].includes(kind.value) || !navigator.mediaDevices?.getUserMedia);
  };
  kind.replaceChildren(...room.allowed.map(value => Object.assign(node('option', labels[value]), { value })));
  kind.onchange = update;
  update();
  capture.onclick = async () => {
    capture.disabled = true;
    kind.disabled = true;
    form.querySelector('button[type=submit]').disabled = true;
    try {
      stream = kind.value === 'screen' ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : await navigator.mediaDevices.getUserMedia({ audio: true, video: kind.value === 'video' });
      const chunks = [];
      let size = 0;
      recording = new MediaRecorder(stream, { audioBitsPerSecond: 64000, videoBitsPerSecond: 1600000 });
      recording.ondataavailable = event => {
        size += event.data.size;
        if (size <= 20 * 1024 * 1024) chunks.push(event.data);
        else if (recording.state !== 'inactive') recording.stop();
      };
      recording.onstop = () => {
        clearTimeout(captureTimer);
        stream.getTracks().forEach(track => track.stop());
        const mime = recording.mimeType;
        const ext = mime.includes('mp4') ? 'mp4' : mime.includes('ogg') ? 'ogg' : 'webm';
        captured = size <= 20 * 1024 * 1024 && size ? new File(chunks, 'recording.' + ext, { type: mime }) : null;
        if (captured) file.value = '';
        q('#recorded').textContent = captured ? 'التسجيل جاهز للإرسال.' : 'التسجيل فارغ أو تجاوز 20 ميغابايت. جرّب تسجيلًا أقصر أو ملفًا جاهزًا.';
        stop.hidden = true;
        capture.hidden = false;
        capture.disabled = kind.disabled = form.querySelector('button[type=submit]').disabled = false;
      };
      stop.onclick = () => { if (recording.state !== 'inactive') recording.stop(); };
      stream.getTracks().forEach(track => { track.onended = stop.onclick; });
      recording.start(1000);
      captureTimer = setTimeout(stop.onclick, 90000);
      stop.hidden = false;
      capture.hidden = true;
      say('التسجيل جارٍ. يمكنك إيقافه قبل الإرسال.');
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      capture.disabled = kind.disabled = form.querySelector('button[type=submit]').disabled = false;
      say('التسجيل المباشر غير متاح الآن. يمكنك رفع ملف جاهز.');
    }
  };
  file.onchange = () => { captured = null; q('#recorded').textContent = ''; };
  form.onsubmit = async event => {
    event.preventDefault();
    const isLink = kind.value === 'link';
    const data = isLink ? link.value.trim() : captured || file.files[0];
    if (!data) return say('أضف الملف أو الرابط أولًا.');
    if (!isLink && data.size > 20 * 1024 * 1024) return say('اختر ملفًا أصغر من 20 ميغابايت.');
    const submit = form.querySelector('button[type=submit]');
    submit.disabled = true;
    try {
      await api('/submit', { method: 'POST', data, headers: {
        'X-Kind': kind.value, 'X-Name': encodeURIComponent(name.value.trim()), 'X-Filename': encodeURIComponent(data.name || '')
      } });
      link.value = '';
      update();
      say('وصل التسليم إلى جهاز المعلم.');
    } catch { say(failure + ' ما زال الملف متاحًا لإعادة المحاولة.'); }
    finally { submit.disabled = false; }
  };
}
if (key) teacher();
else if (roomId) void student().catch(() => say('تعذّر فتح الحصة. اطلب رابطًا صالحًا من المعلم.'));
else say('افتح رابط المعلم من نافذة التشغيل، أو استخدم رابط الحصة الذي أرسله المعلم.');
