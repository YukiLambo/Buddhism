import glossary from '../data/glossary.json';

export const glossaryByTerm = Object.fromEntries(glossary.map((g) => [g.term, g]));

/**
 * 將經文切成 [{ text, term? }] 片段。每個名詞只標記第一次出現的位置，避免畫面過於擁擠。
 */
export function segmentText(text, keys = []) {
  const marks = [];
  const taken = new Array(text.length).fill(false);
  const items = keys
    .map((k) => glossaryByTerm[k])
    .filter(Boolean)
    .flatMap((g) => (g.match || []).map((m) => ({ term: g.term, m })))
    .sort((a, b) => b.m.length - a.m.length);
  const done = new Set();
  for (const { term, m } of items) {
    if (done.has(term)) continue;
    let from = 0;
    while (from <= text.length) {
      const i = text.indexOf(m, from);
      if (i === -1) break;
      if (!taken.slice(i, i + m.length).some(Boolean)) {
        for (let j = i; j < i + m.length; j++) taken[j] = true;
        marks.push({ start: i, end: i + m.length, term });
        done.add(term);
        break;
      }
      from = i + 1;
    }
  }
  marks.sort((a, b) => a.start - b.start);
  const out = [];
  let cur = 0;
  for (const mk of marks) {
    if (mk.start > cur) out.push({ text: text.slice(cur, mk.start) });
    out.push({ text: text.slice(mk.start, mk.end), term: mk.term });
    cur = mk.end;
  }
  if (cur < text.length) out.push({ text: text.slice(cur) });
  return out;
}
