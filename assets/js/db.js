"use strict";
/* التخزين المحلي: الدروس والوسائط في IndexedDB على جهاز المعلم. */
window.DB = (() => {
  let dbp = null;
  const urls = new Map();
  function open() {
    if (!dbp) dbp = new Promise((ok, fail) => {
      const req = indexedDB.open("sabbora", 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("lessons")) db.createObjectStore("lessons", { keyPath: "id" });
        if (!db.objectStoreNames.contains("media")) db.createObjectStore("media");
      };
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fail(req.error);
    });
    return dbp;
  }
  async function tx(store, mode, fn) {
    const db = await open();
    return new Promise((ok, fail) => {
      const t = db.transaction(store, mode);
      const s = t.objectStore(store);
      const r = fn(s);
      t.oncomplete = () => ok(r && "result" in r ? r.result : undefined);
      t.onerror = () => fail(t.error);
      t.onabort = () => fail(t.error);
    });
  }
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  return {
    uid,
    lessons: () => tx("lessons", "readonly", s => s.getAll()),
    lesson: id => tx("lessons", "readonly", s => s.get(id)),
    saveLesson: l => tx("lessons", "readwrite", s => s.put(l)),
    deleteLesson: id => tx("lessons", "readwrite", s => s.delete(id)),
    async putMedia(blob, id = uid()) { await tx("media", "readwrite", s => s.put(blob, id)); return id; },
    getMedia: id => tx("media", "readonly", s => s.get(id)),
    deleteMedia: id => tx("media", "readwrite", s => s.delete(id)),
    mediaKeys: () => tx("media", "readonly", s => s.getAllKeys()),
    async url(id) {
      if (!id) return "";
      if (urls.has(id)) return urls.get(id);
      const blob = await this.getMedia(id);
      if (!blob) return "";
      const u = URL.createObjectURL(blob);
      urls.set(id, u);
      return u;
    },
    cachedUrl: id => urls.get(id) || "",
    async clearAll() {
      await tx("lessons", "readwrite", s => s.clear());
      await tx("media", "readwrite", s => s.clear());
    }
  };
})();
