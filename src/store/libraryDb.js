/**
 * 我的典藏：使用者自行匯入的經典／講記文字檔，存放於瀏覽器 IndexedDB（僅存在本機裝置）。
 * localStorage 容量約 5MB，不足以保存整本書，故全文改用 IndexedDB。
 */
const DB_NAME = 'jz-library';
const STORE = 'docs';

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx(mode, fn) {
  return open().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const store = t.objectStore(STORE);
        const out = fn(store);
        t.oncomplete = () => resolve(out?.result ?? out);
        t.onerror = () => reject(t.error);
      }),
  );
}

/** 自動判斷編碼：先試 UTF-8，若出現大量亂碼再改以 Big5 / GBK 解碼 */
export async function readTextFile(file) {
  const buf = await file.arrayBuffer();
  const tryDecode = (enc) => {
    try {
      return new TextDecoder(enc, { fatal: false }).decode(buf);
    } catch {
      return null;
    }
  };
  const bad = (s) => (s.match(/\uFFFD/g) || []).length / Math.max(1, s.length);
  let text = tryDecode('utf-8');
  if (bad(text) > 0.01) {
    const candidates = ['big5', 'gbk'].map(tryDecode).filter(Boolean);
    candidates.sort((a, b) => bad(a) - bad(b));
    if (candidates[0] && bad(candidates[0]) < bad(text)) text = candidates[0];
  }
  return text.replace(/\r\n?/g, '\n');
}

export async function addDoc({ name, text, note = '', libraryId = null }) {
  const doc = {
    id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.replace(/\.txt$/i, ''),
    note,
    libraryId,
    size: text.length,
    text,
    addedAt: new Date().toISOString(),
  };
  await tx('readwrite', (s) => s.put(doc));
  return doc;
}

export async function listDocs() {
  const all = await tx('readonly', (s) => s.getAll());
  return (all || [])
    .map(({ text, ...meta }) => meta)
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export const getDoc = (id) => tx('readonly', (s) => s.get(id));
export const deleteDoc = (id) => tx('readwrite', (s) => s.delete(id));

/** 全文搜尋，回傳每份文件最多 5 段前後文摘錄 */
export async function searchDocs(query, perDoc = 5) {
  const q = query.trim();
  if (!q) return [];
  const all = await tx('readonly', (s) => s.getAll());
  const lower = q.toLowerCase();
  const results = [];
  for (const doc of all || []) {
    const hay = doc.text.toLowerCase();
    const hits = [];
    let idx = hay.indexOf(lower);
    let count = 0;
    while (idx !== -1) {
      count++;
      if (hits.length < perDoc) {
        const start = Math.max(0, idx - 40);
        const end = Math.min(doc.text.length, idx + q.length + 60);
        hits.push({ pos: idx, before: doc.text.slice(start, idx), match: doc.text.slice(idx, idx + q.length), after: doc.text.slice(idx + q.length, end) });
      }
      idx = hay.indexOf(lower, idx + lower.length);
    }
    if (count) results.push({ id: doc.id, name: doc.name, count, hits });
  }
  return results.sort((a, b) => b.count - a.count);
}
