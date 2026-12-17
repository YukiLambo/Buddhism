import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, ChevronRight, BookOpen, Upload, Search, FileText, Trash2, ChevronLeft, Lightbulb, ShieldAlert, PenLine, X, BookA, Network, Library } from 'lucide-react';
import GlossarySheet from '../components/GlossarySheet';
import glossary from '../data/glossary.json';
import { useApp } from '../store/AppStore';
import PageHeader from '../components/PageHeader';
import Segmented from '../components/Segmented';
import Sheet from '../components/Sheet';
import conceptMap from '../data/conceptMap.json';
import articles from '../data/articles.json';
import library from '../data/library.json';
import { addDoc, deleteDoc, getDoc, listDocs, readTextFile, searchDocs } from '../store/libraryDb';

const allNodes = conceptMap.flatMap((l) => l.nodes.map((n) => ({ ...n, levelName: l.levelName })));
const libById = Object.fromEntries(library.map((l) => [l.id, l]));
const ARTICLE_TAGS = [...new Set(articles.flatMap((a) => a.tags))];

export function EmpowermentBadge() {
  return <span className="chip shrink-0 !border-[#B07A3B]/40 !px-2 !py-0 text-[10px] text-[#B07A3B]">需傳承</span>;
}

function PracticeNote({ text }) {
  return (
    <div className="flex gap-2.5 rounded-2xl border border-[#B07A3B]/30 bg-[#B07A3B]/[0.07] p-4 text-sm leading-body">
      <ShieldAlert size={18} className="icon mt-0.5 shrink-0 text-[#B07A3B]" />
      <p>{text}</p>
    </div>
  );
}

/* ───────── 概念地圖 ───────── */
function ConceptMap({ onOpen }) {
  return (
    <div className="relative space-y-8">
      {conceptMap.map((lvl, li) => (
        <section key={lvl.level} className="animate-fadeUp" style={{ animationDelay: `${li * 100}ms`, paddingLeft: `${li * 14}px` }}>
          <div className="mb-3 flex items-baseline gap-3">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-gold/50 font-serif text-sm text-accent">{lvl.level}</span>
            <h3 className="font-serif text-lg tracking-sutra">{lvl.levelName}</h3>
            <span className="text-xs text-mute">{lvl.levelDesc}</span>
          </div>
          <div className="relative ml-3.5 space-y-3 border-l border-gold/30 pl-5">
            {lvl.nodes.map((n) => (
              <button key={n.id} onClick={() => onOpen({ ...n, levelName: lvl.levelName })} className="card group relative block w-full !p-4 text-left transition-all duration-500 hover:shadow-glow">
                <span className="absolute -left-[25px] top-6 h-2 w-2 rounded-full bg-gold shadow-[0_0_10px_rgb(var(--gold)/0.8)]" />
                <div className="flex items-center justify-between gap-2">
                  <div className="font-serif text-[16px] tracking-sutra">{n.title}</div>
                  <ChevronRight size={18} className="icon text-mute transition-transform duration-500 group-hover:translate-x-1" />
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm leading-body text-mute">{n.summary}</p>
                {n.relatedVerse && <div className="mt-2 text-xs text-dai">經文：{n.relatedVerse.quote}</div>}
              </button>
            ))}
          </div>
          {li < conceptMap.length - 1 && <div className="ml-3.5 mt-3 h-6 border-l border-dashed border-gold/30" />}
        </section>
      ))}
    </div>
  );
}

function ConceptSheet({ node, onClose, onArticle, onSource }) {
  const { go } = useApp();
  const related = node ? articles.filter((a) => a.tags.some((t) => node.articleTags.includes(t))).slice(0, 3) : [];
  return (
    <Sheet open={!!node} onClose={onClose} eyebrow={node ? `概念地圖 · ${node.levelName}` : ''} title={node?.title}>
      {node && (
        <div className="space-y-5">
          <p className="text-[15px] leading-body">{node.summary}</p>
          {node.note && <PracticeNote text={node.note} />}
          <div className="rounded-2xl bg-gold/10 p-4">
            <div className="eyebrow mb-1.5 flex items-center gap-1.5 !text-accent">
              <Lightbulb size={13} className="icon" /> 生活中的應用
            </div>
            <p className="text-sm leading-body">{node.dailyUse}</p>
          </div>
          {node.relatedVerse && (
            <button
              className="glow-behind block w-full rounded-2xl border hairline p-4 text-left transition-all duration-500 hover:shadow-glow"
              onClick={() => {
                onClose();
                go('scriptures', { scriptureId: node.relatedVerse.scriptureId, sectionIndex: node.relatedVerse.sectionIndex });
              }}
            >
              <div className="eyebrow mb-1.5">對應經文 · 《心經》第 {node.relatedVerse.sectionIndex + 1} 段</div>
              <p className="sutra text-[16px]">{node.relatedVerse.quote}</p>
              <div className="mt-2 flex items-center gap-1 text-xs text-dai">
                前往閱讀 <ChevronRight size={14} className="icon" />
              </div>
            </button>
          )}
          {related.length > 0 && (
            <div>
              <div className="eyebrow mb-2">相關短文</div>
              <div className="space-y-2">
                {related.map((a) => (
                  <button key={a.id} onClick={() => onArticle(a)} className="flex w-full items-center justify-between rounded-xl border hairline px-4 py-3 text-left text-sm hover:bg-ink/5">
                    {a.title}
                    <ChevronRight size={16} className="icon text-mute" />
                  </button>
                ))}
              </div>
            </div>
          )}
          {node.sources?.length > 0 && (
            <div>
              <div className="eyebrow mb-2">延伸資料</div>
              <ul className="space-y-1 text-sm text-mute">
                {node.sources.map(
                  (s) =>
                    libById[s] && (
                      <li key={s}>
                        <button className="flex w-full items-center justify-between py-1 text-left hover:text-ink" onClick={() => onSource?.(s)}>
                          <span>· {libById[s].title}</span>
                          {libById[s].requiresEmpowerment && <EmpowermentBadge />}
                        </button>
                      </li>
                    ),
                )}
              </ul>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}

/* ───────── 佛學心理學 ───────── */
function Articles({ initialTag, onOpen }) {
  const [tag, setTag] = useState(initialTag || '全部');
  useEffect(() => setTag(initialTag || '全部'), [initialTag]);
  const list = tag === '全部' ? articles : articles.filter((a) => a.tags.includes(tag));
  return (
    <div className="space-y-4">
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-none">
        {['全部', ...ARTICLE_TAGS].map((t) => (
          <button key={t} onClick={() => setTag(t)} className={`chip shrink-0 ${tag === t ? 'chip-on' : 'text-mute'}`}>
            {t}
          </button>
        ))}
      </div>
      {list.map((a, i) => (
        <button key={a.id} onClick={() => onOpen(a)} className="card group block w-full text-left transition-all duration-500 hover:shadow-glow animate-fadeUp" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="flex items-center gap-2 text-xs text-mute">
            {a.tags.map((t) => (
              <span key={t} className="text-dai">#{t}</span>
            ))}
            <span className="ml-auto flex items-center gap-1 num">
              <Clock size={12} className="icon" /> {a.readTime} 分鐘
            </span>
          </div>
          <h3 className="mt-2 font-serif text-[17px] leading-snug tracking-sutra">{a.title}</h3>
          <p className="mt-1.5 text-sm leading-body text-mute">{a.summary}</p>
        </button>
      ))}
    </div>
  );
}

export function ArticleSheet({ article, onClose }) {
  const { go } = useApp();
  return (
    <Sheet open={!!article} onClose={onClose} tall eyebrow={article ? `佛學心理學 · ${article.tags.join('、')} · ${article.readTime} 分鐘` : ''} title={article?.title}>
      {article && (
        <div className="space-y-4">
          <p className="font-serif text-[15px] leading-sutra text-accent">{article.summary}</p>
          <div className="gold-rule" />
          {article.content.map((p, i) => (
            <p key={i} className="text-[15px] leading-[1.85]">
              {p}
            </p>
          ))}
          <p className="pt-4 text-xs text-mute">{article.source}</p>
          <button
            className="btn-primary !bg-dai"
            onClick={() => {
              onClose();
              go('journal', { view: 'form', prompt: `讀完〈${article.title}〉，我想到生活中的哪件事？`, from: '佛學心理學短文' });
            }}
          >
            <PenLine size={16} className="icon" /> 寫下讀後心得
          </button>
        </div>
      )}
    </Sheet>
  );
}

/* ───────── 典藏資料庫 ───────── */
const PAGE = 3500;

function DocReader({ docId, startPos, onClose }) {
  const [doc, setDoc] = useState(null);
  const [page, setPage] = useState(0);
  const scroller = useRef();
  useEffect(() => {
    if (!docId) return setDoc(null);
    getDoc(docId).then((d) => {
      setDoc(d);
      setPage(startPos ? Math.floor(startPos / PAGE) : 0);
    });
  }, [docId, startPos]);
  const pages = doc ? Math.max(1, Math.ceil(doc.text.length / PAGE)) : 1;
  const text = doc ? doc.text.slice(page * PAGE, (page + 1) * PAGE) : '';
  const turn = (d) => {
    setPage((p) => Math.min(pages - 1, Math.max(0, p + d)));
    scroller.current?.scrollIntoView({ block: 'start' });
  };
  return (
    <Sheet
      open={!!docId}
      onClose={onClose}
      tall
      eyebrow="我的典藏"
      title={doc?.name}
      footer={
        doc && (
          <div className="flex items-center justify-between">
            <button className="btn-ghost" onClick={() => turn(-1)} disabled={page === 0}>
              <ChevronLeft size={16} className="icon" /> 上一頁
            </button>
            <span className="num text-xs text-mute">
              {page + 1} / {pages}
            </span>
            <button className="btn-ghost" onClick={() => turn(1)} disabled={page >= pages - 1}>
              下一頁 <ChevronRight size={16} className="icon" />
            </button>
          </div>
        )
      }
    >
      <div ref={scroller} />
      <pre className="whitespace-pre-wrap break-words font-serif text-[15px] leading-[1.95] tracking-[0.03em]">{text}</pre>
    </Sheet>
  );
}

function LibraryTab({ focusId, docs, refreshDocs, onConcept }) {
  const { notify } = useApp();
  const [cat, setCat] = useState('全部');
  const [item, setItem] = useState(null);
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [reading, setReading] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();
  const linkRef = useRef();

  const cats = ['全部', ...new Set(library.map((l) => l.category))];
  const list = cat === '全部' ? library : library.filter((l) => l.category === cat);
  const docFor = (id) => docs.find((d) => d.libraryId === id);

  useEffect(() => {
    if (focusId) setItem(libById[focusId] || null);
  }, [focusId]);

  const importFiles = async (files, libraryId = null) => {
    if (!files.length) return;
    setBusy(true);
    try {
      for (const f of files) {
        const text = await readTextFile(f);
        await addDoc({ name: libraryId ? libById[libraryId].title : f.name, text, libraryId });
      }
      notify(libraryId ? '原文已匯入，並連結到這筆書目' : `已匯入 ${files.length} 份文件至本機典藏`);
      await refreshDocs();
    } catch (err) {
      notify('匯入失敗：' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const doSearch = async (e) => {
    e?.preventDefault();
    if (!q.trim()) return setResults(null);
    setResults(await searchDocs(q));
  };

  const linked = item ? docFor(item.id) : null;

  return (
    <div className="space-y-6">
      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <div className="eyebrow">內建書目</div>
            <h3 className="mt-1 font-serif text-lg tracking-sutra">經典與研究資料庫</h3>
          </div>
          <span className="num text-xs text-mute">{library.length} 筆</span>
        </div>
        <div className="-mx-5 mb-3 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-none">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`chip shrink-0 ${cat === c ? 'chip-on' : 'text-mute'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="space-y-2.5">
          {list.map((l) => (
            <button key={l.id} onClick={() => setItem(l)} className="card group flex w-full items-center gap-3 !p-4 text-left transition-all duration-500 hover:shadow-glow">
              <FileText size={20} className={`icon shrink-0 ${docFor(l.id) || l.builtIn ? 'text-accent' : 'text-dai'}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[15px]">{l.title}</span>
                  {l.requiresEmpowerment && <EmpowermentBadge />}
                </div>
                <div className="mt-0.5 truncate text-xs text-mute">
                  {l.author} · {l.tradition}
                  {(docFor(l.id) || l.builtIn) && <span className="text-accent"> · 可讀原文</span>}
                </div>
              </div>
              <ChevronRight size={18} className="icon shrink-0 text-mute" />
            </button>
          ))}
        </div>
      </section>

      <section className="card glow-behind">
        <div className="eyebrow">我的典藏 · 僅保存於本機</div>
        <h3 className="mt-1 font-serif text-lg tracking-sutra">匯入你的經典文字檔</h3>
        <p className="mt-1.5 text-sm leading-body text-mute">
          可匯入 .txt 檔（支援 UTF-8、Big5、GBK）。全文存放於此裝置的瀏覽器資料庫，可離線閱讀與全文搜尋，不會上傳到任何伺服器。也可以在書目詳情中匯入，讓原文與書目連結。
        </p>
        <input ref={fileRef} type="file" accept=".txt,text/plain" multiple hidden onChange={(e) => importFiles([...(e.target.files || [])]).then(() => (e.target.value = ''))} />
        <button className="btn-primary mt-4" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Upload size={16} className="icon" /> {busy ? '匯入中…' : '選擇文字檔'}
        </button>

        {docs.length > 0 && (
          <>
            <form onSubmit={doSearch} className="mt-5 flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="icon absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" />
                <input className="field !pl-10" placeholder="只搜尋我的典藏全文" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <button className="btn-ghost" type="submit">
                搜尋
              </button>
            </form>
            {results && <DocHits results={results} q={q} onOpen={setReading} />}
            <ul className="mt-5 divide-y hairline">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center gap-3 py-3">
                  <button className="min-w-0 flex-1 text-left" onClick={() => setReading({ id: d.id, pos: 0 })}>
                    <div className="truncate text-sm">{d.name}</div>
                    <div className="num text-xs text-mute">
                      {d.size.toLocaleString()} 字{d.libraryId && libById[d.libraryId] ? ' · 已連結書目' : ''}
                    </div>
                  </button>
                  <button
                    className="p-2 text-mute hover:text-ink"
                    aria-label="刪除"
                    onClick={async () => {
                      await deleteDoc(d.id);
                      notify('已從本機典藏移除');
                      refreshDocs();
                      setResults(null);
                    }}
                  >
                    <Trash2 size={16} className="icon" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <Sheet open={!!item} onClose={() => setItem(null)} eyebrow={item ? `${item.category} · ${item.language}` : ''} title={item?.title}>
        {item && (
          <div className="space-y-4">
            <div className="text-sm text-mute">
              {item.author} · {item.tradition}
            </div>
            {item.practiceNote && <PracticeNote text={item.practiceNote} />}
            <p className="text-[15px] leading-body">{item.summary}</p>
            <div className="flex flex-wrap gap-1.5">
              {item.themes.map((t) => (
                <span key={t} className="chip text-dai">
                  #{t}
                </span>
              ))}
            </div>
            {item.concepts?.length > 0 && (
              <div>
                <div className="eyebrow mb-2">對應概念</div>
                <div className="flex flex-wrap gap-2">
                  {item.concepts.map((c) => {
                    const n = allNodes.find((x) => x.id === c);
                    return (
                      n && (
                        <button key={c} className="chip hover:text-accent" onClick={() => { setItem(null); onConcept(n); }}>
                          <Network size={12} className="icon" /> {n.title}
                        </button>
                      )
                    );
                  })}
                </div>
              </div>
            )}
            <div className="rounded-2xl bg-dai/10 p-4 text-sm leading-body">
              {item.builtIn ? (
                '本經已內建全文與導讀，可至「經典」頁閱讀。'
              ) : linked ? (
                <div className="flex items-center justify-between gap-3">
                  <span>你已匯入這份資料的原文（{linked.size.toLocaleString()} 字）。</span>
                  <button className="btn-primary shrink-0 !bg-dai" onClick={() => setReading({ id: linked.id, pos: 0 })}>
                    <BookOpen size={15} className="icon" /> 閱讀原文
                  </button>
                </div>
              ) : (
                <>
                  <p>基於版權考量，App 只收錄書目與摘要。若你持有原文檔案，可匯入本機，之後就能在這裡直接閱讀，也能被全文搜尋找到。</p>
                  <input ref={linkRef} type="file" accept=".txt,text/plain" hidden onChange={(e) => importFiles([...(e.target.files || [])].slice(0, 1), item.id).then(() => (e.target.value = ''))} />
                  <button className="btn-ghost mt-3" onClick={() => linkRef.current?.click()} disabled={busy}>
                    <Upload size={15} className="icon" /> 匯入此書原文
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </Sheet>
      <DocReader docId={reading?.id} startPos={reading?.pos} onClose={() => setReading(null)} />
    </div>
  );
}

function DocHits({ results, q, onOpen }) {
  return (
    <div className="mt-4 space-y-3">
      {results.length === 0 && <p className="text-sm text-mute">我的典藏中找不到「{q}」。</p>}
      {results.map((r) => (
        <div key={r.id} className="rounded-2xl border hairline p-3">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="truncate">{r.name}</span>
            <span className="num shrink-0 text-xs text-mute">{r.count} 處</span>
          </div>
          {r.hits.map((h, i) => (
            <button key={i} onClick={() => onOpen({ id: r.id, pos: h.pos })} className="block w-full rounded-lg px-2 py-1.5 text-left text-xs leading-relaxed text-mute hover:bg-ink/5">
              …{h.before}
              <mark className="rounded bg-gold/30 px-0.5 text-ink">{h.match}</mark>
              {h.after}…
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ───────── 名詞辭典 ───────── */
function GlossaryTab({ onOpen }) {
  const sorted = useMemo(() => [...glossary].sort((a, b) => a.pinyin.localeCompare(b.pinyin)), []);
  return (
    <div className="space-y-2.5">
      <p className="text-xs text-mute">共 {glossary.length} 個名詞，依拼音排序。經文中帶金線的詞也會連到這裡。</p>
      {sorted.map((g) => (
        <button key={g.term} onClick={() => onOpen(g.term)} className="card group flex w-full items-center gap-3 !p-4 text-left transition-all duration-500 hover:shadow-glow">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-[16px] tracking-sutra">{g.term}</span>
              <span className="num text-[11px] text-dai">{g.pinyin}</span>
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-mute">{g.explanation}</p>
          </div>
          <ChevronRight size={18} className="icon shrink-0 text-mute" />
        </button>
      ))}
    </div>
  );
}

/* ───────── 知識庫整合搜尋 ───────── */
const has = (q, ...fields) => fields.some((f) => (Array.isArray(f) ? f.join(' ') : f || '').toLowerCase().includes(q));

function SearchResults({ q, docs, onConcept, onArticle, onTerm, onLibrary, onDoc }) {
  const lower = q.trim().toLowerCase();
  const [docHits, setDocHits] = useState(null);
  useEffect(() => {
    let alive = true;
    if (!docs.length) return setDocHits([]);
    const t = setTimeout(() => searchDocs(q, 2).then((r) => alive && setDocHits(r)), 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q, docs.length]);

  const concepts = allNodes.filter((n) => has(lower, n.title, n.summary, n.dailyUse));
  const arts = articles.filter((a) => has(lower, a.title, a.summary, a.content, a.tags));
  const terms = glossary.filter((g) => has(lower, g.term, g.explanation, g.pinyin));
  const libs = library.filter((l) => has(lower, l.title, l.author, l.summary, l.themes, l.tradition));
  const total = concepts.length + arts.length + terms.length + libs.length + (docHits?.length || 0);

  const Group = ({ icon: Icon, title, count, children }) =>
    count > 0 && (
      <section>
        <div className="eyebrow mb-2 flex items-center gap-1.5">
          <Icon size={13} className="icon" /> {title} · <span className="num">{count}</span>
        </div>
        <div className="space-y-2">{children}</div>
      </section>
    );
  const Row = ({ title, sub, onClick, badge }) => (
    <button onClick={onClick} className="card flex w-full items-center gap-3 !p-3.5 text-left transition-all duration-500 hover:shadow-glow">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[15px]">{title}</span>
          {badge}
        </div>
        {sub && <div className="mt-0.5 line-clamp-1 text-xs text-mute">{sub}</div>}
      </div>
      <ChevronRight size={16} className="icon shrink-0 text-mute" />
    </button>
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {docHits !== null && total === 0 && <p className="py-10 text-center text-sm text-mute">找不到與「{q}」相關的內容。</p>}
      <Group icon={Network} title="概念地圖" count={concepts.length}>
        {concepts.map((n) => <Row key={n.id} title={n.title} sub={`${n.levelName} · ${n.summary}`} onClick={() => onConcept(n)} />)}
      </Group>
      <Group icon={BookA} title="名詞辭典" count={terms.length}>
        {terms.map((g) => <Row key={g.term} title={g.term} sub={g.explanation} onClick={() => onTerm(g.term)} />)}
      </Group>
      <Group icon={Lightbulb} title="佛學心理學" count={arts.length}>
        {arts.map((a) => <Row key={a.id} title={a.title} sub={a.summary} onClick={() => onArticle(a)} />)}
      </Group>
      <Group icon={Library} title="書目" count={libs.length}>
        {libs.map((l) => <Row key={l.id} title={l.title} sub={`${l.author} · ${l.tradition}`} badge={l.requiresEmpowerment && <EmpowermentBadge />} onClick={() => onLibrary(l.id)} />)}
      </Group>
      {docHits?.length > 0 && (
        <section>
          <div className="eyebrow mb-2 flex items-center gap-1.5">
            <FileText size={13} className="icon" /> 我的典藏全文 · <span className="num">{docHits.length}</span>
          </div>
          <DocHits results={docHits} q={q} onOpen={onDoc} />
        </section>
      )}
    </div>
  );
}

export default function Knowledge() {
  const { nav } = useApp();
  const [tab, setTab] = useState(nav.payload?.tab || 'concepts');
  const [node, setNode] = useState(null);
  const [article, setArticle] = useState(null);
  const [term, setTerm] = useState(null);
  const [libFocus, setLibFocus] = useState(nav.payload?.itemId || null);
  const [query, setQuery] = useState('');
  const [docs, setDocs] = useState([]);
  const [reading, setReading] = useState(null);

  const refreshDocs = () => listDocs().then(setDocs).catch(() => setDocs([]));
  useEffect(() => {
    refreshDocs();
  }, []);

  useEffect(() => {
    if (nav.payload?.tab) setTab(nav.payload.tab);
    if (nav.payload?.itemId) setLibFocus(nav.payload.itemId);
    if (nav.payload?.articleId) setArticle(articles.find((a) => a.id === nav.payload.articleId) || null);
  }, [nav.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const initialTag = useMemo(() => nav.payload?.articleTag, [nav.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const openLibrary = (id) => {
    setQuery('');
    setTab('library');
    setLibFocus(null);
    setTimeout(() => setLibFocus(id), 0);
  };

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="佛法知識庫" title="由淺入深，學以致用" subtitle="概念、心理學、辭典與典藏，一處搜尋" />

      <div className="relative">
        <Search size={16} className="icon absolute left-4 top-1/2 -translate-y-1/2 text-mute" />
        <input className="field glass !rounded-full !pl-11 !pr-10" placeholder="搜尋整個知識庫：空性、焦慮、灌頂…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="搜尋知識庫" />
        {query && (
          <button className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-mute" onClick={() => setQuery('')} aria-label="清除搜尋">
            <X size={16} className="icon" />
          </button>
        )}
      </div>

      {query.trim() ? (
        <SearchResults
          q={query}
          docs={docs}
          onConcept={setNode}
          onArticle={setArticle}
          onTerm={setTerm}
          onLibrary={openLibrary}
          onDoc={setReading}
        />
      ) : (
        <>
          <Segmented
            className="sticky top-[calc(env(safe-area-inset-top)+8px)] z-20"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'concepts', label: '概念地圖' },
              { value: 'articles', label: '心理學' },
              { value: 'glossary', label: '辭典' },
              { value: 'library', label: '典藏' },
            ]}
          />
          {tab === 'concepts' && <ConceptMap onOpen={setNode} />}
          {tab === 'articles' && <Articles initialTag={initialTag} onOpen={setArticle} />}
          {tab === 'glossary' && <GlossaryTab onOpen={setTerm} />}
          {tab === 'library' && <LibraryTab focusId={libFocus} docs={docs} refreshDocs={refreshDocs} onConcept={setNode} />}
        </>
      )}

      <ConceptSheet
        node={node}
        onClose={() => setNode(null)}
        onArticle={(a) => {
          setNode(null);
          setArticle(a);
        }}
        onSource={(id) => {
          setNode(null);
          openLibrary(id);
        }}
      />
      <ArticleSheet article={article} onClose={() => setArticle(null)} />
      <GlossarySheet term={term} onClose={() => setTerm(null)} />
      <DocReader docId={reading?.id} startPos={reading?.pos} onClose={() => setReading(null)} />
    </div>
  );
}
