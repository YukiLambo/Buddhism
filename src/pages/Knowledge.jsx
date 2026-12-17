import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, ChevronRight, BookOpen, Upload, Search, FileText, Trash2, ChevronLeft, Sparkles, Lightbulb } from 'lucide-react';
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
              <button key={n.id} onClick={() => onOpen(n)} className="card group relative block w-full !p-4 text-left transition-all duration-500 hover:shadow-glow">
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

function ConceptSheet({ node, onClose, onArticle }) {
  const { go } = useApp();
  const related = node ? articles.filter((a) => a.tags.some((t) => node.articleTags.includes(t))).slice(0, 3) : [];
  return (
    <Sheet open={!!node} onClose={onClose} eyebrow={node ? `概念地圖 · ${node.levelName}` : ''} title={node?.title}>
      {node && (
        <div className="space-y-5">
          <p className="text-[15px] leading-body">{node.summary}</p>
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
                {node.sources.map((s) => libById[s] && <li key={s}>· {libById[s].title}</li>)}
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

function LibraryTab({ focusId }) {
  const { notify } = useApp();
  const [cat, setCat] = useState('全部');
  const [item, setItem] = useState(null);
  const [docs, setDocs] = useState([]);
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [reading, setReading] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  const cats = ['全部', ...new Set(library.map((l) => l.category))];
  const list = cat === '全部' ? library : library.filter((l) => l.category === cat);

  const refresh = () => listDocs().then(setDocs).catch(() => setDocs([]));
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    if (focusId) setItem(libById[focusId] || null);
  }, [focusId]);

  const onFiles = async (e) => {
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    setBusy(true);
    try {
      for (const f of files) {
        const text = await readTextFile(f);
        await addDoc({ name: f.name, text });
      }
      notify(`已匯入 ${files.length} 份文件至本機典藏`);
      refresh();
    } catch (err) {
      notify('匯入失敗：' + err.message);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const doSearch = async (e) => {
    e?.preventDefault();
    if (!q.trim()) return setResults(null);
    setResults(await searchDocs(q));
  };

  return (
    <div className="space-y-6">
      {/* 內建書目 */}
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
              <FileText size={20} className="icon shrink-0 text-dai" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px]">{l.title}</div>
                <div className="mt-0.5 truncate text-xs text-mute">
                  {l.author} · {l.tradition}
                </div>
              </div>
              <ChevronRight size={18} className="icon shrink-0 text-mute" />
            </button>
          ))}
        </div>
      </section>

      {/* 我的典藏 */}
      <section className="card glow-behind">
        <div className="eyebrow">我的典藏 · 僅保存於本機</div>
        <h3 className="mt-1 font-serif text-lg tracking-sutra">匯入你的經典文字檔</h3>
        <p className="mt-1.5 text-sm leading-body text-mute">
          可匯入 .txt 檔（支援 UTF-8、Big5、GBK），全文存放於此裝置的瀏覽器資料庫，可離線閱讀與全文搜尋，不會上傳到任何伺服器。
        </p>
        <input ref={fileRef} type="file" accept=".txt,text/plain" multiple hidden onChange={onFiles} />
        <button className="btn-primary mt-4" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Upload size={16} className="icon" /> {busy ? '匯入中…' : '選擇文字檔'}
        </button>

        {docs.length > 0 && (
          <>
            <form onSubmit={doSearch} className="mt-5 flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="icon absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" />
                <input className="field !pl-10" placeholder="全文搜尋，例如：阿賴耶識、mindfulness" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <button className="btn-ghost" type="submit">
                搜尋
              </button>
            </form>

            {results && (
              <div className="mt-4 space-y-3">
                {results.length === 0 && <p className="text-sm text-mute">找不到「{q}」。</p>}
                {results.map((r) => (
                  <div key={r.id} className="rounded-2xl border hairline p-3">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="truncate">{r.name}</span>
                      <span className="num shrink-0 text-xs text-mute">{r.count} 處</span>
                    </div>
                    {r.hits.map((h, i) => (
                      <button key={i} onClick={() => setReading({ id: r.id, pos: h.pos })} className="block w-full rounded-lg px-2 py-1.5 text-left text-xs leading-relaxed text-mute hover:bg-ink/5">
                        …{h.before}
                        <mark className="rounded bg-gold/30 px-0.5 text-ink">{h.match}</mark>
                        {h.after}…
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}

            <ul className="mt-5 divide-y hairline">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center gap-3 py-3">
                  <button className="min-w-0 flex-1 text-left" onClick={() => setReading({ id: d.id, pos: 0 })}>
                    <div className="truncate text-sm">{d.name}</div>
                    <div className="num text-xs text-mute">{d.size.toLocaleString()} 字</div>
                  </button>
                  <button
                    className="p-2 text-mute hover:text-ink"
                    aria-label="刪除"
                    onClick={async () => {
                      await deleteDoc(d.id);
                      notify('已從本機典藏移除');
                      refresh();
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
                    return n && <span key={c} className="chip">{n.title}</span>;
                  })}
                </div>
              </div>
            )}
            <div className="rounded-2xl bg-dai/10 p-4 text-sm leading-body">
              {item.builtIn ? '本經已內建全文與導讀，可至「經典」頁閱讀。' : '基於版權考量，App 僅收錄書目與摘要。若你持有原文檔案，可在下方「我的典藏」匯入至本機閱讀與搜尋。'}
            </div>
          </div>
        )}
      </Sheet>
      <DocReader docId={reading?.id} startPos={reading?.pos} onClose={() => setReading(null)} />
    </div>
  );
}

export default function Knowledge() {
  const { nav } = useApp();
  const [tab, setTab] = useState(nav.payload?.tab || 'concepts');
  const [node, setNode] = useState(null);
  const [article, setArticle] = useState(null);

  useEffect(() => {
    if (nav.payload?.tab) setTab(nav.payload.tab);
    if (nav.payload?.articleId) setArticle(articles.find((a) => a.id === nav.payload.articleId) || null);
  }, [nav.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const initialTag = useMemo(() => nav.payload?.articleTag, [nav.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="佛法知識庫" title="由淺入深，學以致用" subtitle="概念地圖、佛學心理學短文與經典資料庫" />
      <Segmented
        className="sticky top-[calc(env(safe-area-inset-top)+8px)] z-20"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'concepts', label: '概念地圖' },
          { value: 'articles', label: '佛學心理學' },
          { value: 'library', label: '典藏資料庫' },
        ]}
      />
      {tab === 'concepts' && <ConceptMap onOpen={setNode} />}
      {tab === 'articles' && <Articles initialTag={initialTag} onOpen={setArticle} />}
      {tab === 'library' && <LibraryTab focusId={nav.payload?.itemId} />}

      <ConceptSheet
        node={node}
        onClose={() => setNode(null)}
        onArticle={(a) => {
          setNode(null);
          setArticle(a);
        }}
      />
      <ArticleSheet article={article} onClose={() => setArticle(null)} />
    </div>
  );
}
