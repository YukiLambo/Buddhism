import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Heart, Minus, Plus, Eye, EyeOff, PenLine, ChevronRight, Library, BookMarked } from 'lucide-react';
import { useApp } from '../store/AppStore';
import PageHeader from '../components/PageHeader';
import GlossarySheet from '../components/GlossarySheet';
import scriptures from '../data/scriptures.json';
import library from '../data/library.json';
import { segmentText } from '../lib/glossary';

const LAYERS = [
  { key: 'plain', label: '白話翻譯' },
  { key: 'insight', label: '核心真諦' },
  { key: 'question', label: '生活一問' },
];

function SectionCard({ scripture, section, index, onTerm, highlight }) {
  const { state, toggleFavorite, notify, go } = useApp();
  const { showPlain, fontScale } = state.settings;
  const [layer, setLayer] = useState(showPlain ? 'plain' : null);
  useEffect(() => setLayer(showPlain ? 'plain' : null), [showPlain]);
  const favId = `${scripture.id}-${index}`;
  const fav = state.favorites.some((f) => f.id === favId);
  const segs = segmentText(section.original, section.glossaryKeys);

  return (
    <article id={`sec-${index}`} className={`card scroll-mt-24 transition-shadow duration-600 ${highlight ? 'shadow-glow' : ''}`}>
      <div className="mb-3 flex items-center justify-between">
        <span className="num text-xs tracking-[0.2em] text-gold">{String(index + 1).padStart(2, '0')}</span>
        <button
          onClick={() => notify(toggleFavorite({ id: favId, text: section.original, source: `《${scripture.title}》` }) ? '已收藏金句' : '已取消收藏')}
          className={`p-1 transition-colors ${fav ? 'text-accent' : 'text-mute hover:text-ink'}`}
          aria-label="收藏金句"
        >
          <Heart size={17} className="icon" fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <p className="sutra text-ink" style={{ fontSize: `${19 * fontScale}px` }}>
        {segs.map((s, i) =>
          s.term ? (
            <span key={i} role="button" tabIndex={0} className="glossary-term" onClick={() => onTerm(s.term)} onKeyDown={(e) => e.key === 'Enter' && onTerm(s.term)}>
              {s.text}
            </span>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {LAYERS.map((l, i) => (
          <button key={l.key} onClick={() => setLayer(layer === l.key ? null : l.key)} className={`chip ${layer === l.key ? 'chip-on' : 'text-mute'}`}>
            <span className="num">{'①②③'[i]}</span> {l.label}
          </button>
        ))}
      </div>

      {layer && (
        <div key={layer} className="mt-4 animate-fadeUp border-t hairline pt-4" style={{ fontSize: `${15 * fontScale}px` }}>
          {layer === 'plain' && <p className="leading-body text-ink/90">{section.plain}</p>}
          {layer === 'insight' && (
            <div>
              <div className="eyebrow mb-1.5 !text-accent">這句話想破除的執著</div>
              <p className="leading-body text-ink/90">{section.coreInsight}</p>
            </div>
          )}
          {layer === 'question' && (
            <div className="rounded-2xl bg-dai/10 p-4">
              <div className="eyebrow mb-1.5 !text-dai">生活一問</div>
              <p className="font-serif leading-sutra">{section.reflectionPrompt}</p>
              <button className="btn-primary mt-4 !bg-dai" onClick={() => go('journal', { view: 'form', prompt: section.reflectionPrompt, from: `《${scripture.shortTitle}》第 ${index + 1} 段` })}>
                <PenLine size={16} className="icon" /> 寫進今日日記
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function Reader({ scripture, focusIndex, onBack }) {
  const { state, updateSettings, logActivity } = useApp();
  const [term, setTerm] = useState(null);
  const [hl, setHl] = useState(focusIndex);
  const logged = useRef(false);

  useEffect(() => {
    if (!logged.current) {
      logActivity({ read: scripture.id });
      logged.current = true;
    }
  }, [scripture.id, logActivity]);

  useEffect(() => {
    if (focusIndex == null) return;
    const t = setTimeout(() => document.getElementById(`sec-${focusIndex}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
    const t2 = setTimeout(() => setHl(null), 2600);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [focusIndex]);

  const { fontScale, showPlain } = state.settings;
  const setScale = (d) => updateSettings({ fontScale: Math.min(1.4, Math.max(0.85, +(fontScale + d).toFixed(2))) });

  return (
    <div>
      <div className="sticky top-0 z-30 -mx-5 mb-2 px-5 pb-3 pt-[calc(env(safe-area-inset-top)+12px)] glass !border-x-0 !border-t-0">
        <div className="flex items-center justify-between gap-2">
          <button onClick={onBack} className="btn-ghost !px-3" aria-label="返回">
            <ArrowLeft size={16} className="icon" />
          </button>
          <div className="flex items-center gap-1.5">
            <button className="btn-ghost !px-3" onClick={() => setScale(-0.1)} aria-label="縮小字體">
              <Minus size={15} className="icon" />
            </button>
            <span className="num w-10 text-center text-xs text-mute">{Math.round(fontScale * 100)}%</span>
            <button className="btn-ghost !px-3" onClick={() => setScale(0.1)} aria-label="放大字體">
              <Plus size={15} className="icon" />
            </button>
            <button className={`btn-ghost ${showPlain ? '!text-accent' : ''}`} onClick={() => updateSettings({ showPlain: !showPlain })}>
              {showPlain ? <Eye size={15} className="icon" /> : <EyeOff size={15} className="icon" />} 白話
            </button>
          </div>
        </div>
      </div>

      <header className="glow-behind py-8 text-center">
        <div className="eyebrow">{scripture.translator}</div>
        <h1 className="mt-3 font-serif text-[26px] tracking-[0.12em]">{scripture.title}</h1>
        <div className="mx-auto my-5 w-20 gold-rule" />
        <p className="mx-auto max-w-md text-sm leading-body text-mute">{scripture.intro}</p>
        <p className="mt-3 text-[11px] text-mute/80">出處：{scripture.source}</p>
        <p className="mt-4 text-xs text-mute">點選經文中帶金線的名詞，可查看辭典解釋。</p>
      </header>

      <div className="space-y-4">
        {scripture.sections.map((s, i) => (
          <SectionCard key={i} scripture={scripture} section={s} index={i} onTerm={setTerm} highlight={hl === i} />
        ))}
      </div>
      <div className="py-10 text-center font-serif text-sm tracking-[0.3em] text-mute">— 經 終 —</div>
      <GlossarySheet term={term} onClose={() => setTerm(null)} />
    </div>
  );
}

export default function Scriptures() {
  const { nav, go } = useApp();
  const [openId, setOpenId] = useState(nav.payload?.scriptureId || null);
  const [focus, setFocus] = useState(nav.payload?.sectionIndex ?? null);

  useEffect(() => {
    setOpenId(nav.payload?.scriptureId || null);
    setFocus(nav.payload?.sectionIndex ?? null);
  }, [nav.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = scriptures.find((s) => s.id === openId);
  if (open) return <Reader scripture={open} focusIndex={focus} onBack={() => setOpenId(null)} />;

  const related = library.filter((l) => !l.builtIn);

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="經典導讀" title="讀經，亦讀心" subtitle="每段經文皆有白話、真諦與生活一問三個層次" />
      {scriptures.map((s) => (
        <button key={s.id} onClick={() => setOpenId(s.id)} className="glow-behind card group block w-full text-left transition-all duration-600 hover:shadow-glow animate-fadeUp">
          <div className="flex items-center gap-5">
            <div className="vertical-rl font-serif text-[22px] tracking-[0.25em] text-accent">{s.shortTitle}</div>
            <div className="min-w-0 flex-1">
              <div className="font-serif text-lg tracking-sutra">{s.title}</div>
              <div className="mt-0.5 text-xs text-mute">{s.translator}</div>
              <p className="mt-2 line-clamp-3 text-sm leading-body text-mute">{s.intro}</p>
              <div className="mt-3 flex items-center gap-2 text-xs text-dai">
                <BookMarked size={14} className="icon" /> {s.sections.length} 段 · 三層次導讀
              </div>
            </div>
            <ChevronRight size={20} className="icon text-mute transition-transform duration-500 group-hover:translate-x-1" />
          </div>
        </button>
      ))}

      <section className="card">
        <div className="flex items-center justify-between">
          <div>
            <div className="eyebrow">延伸典藏</div>
            <h3 className="mt-1 font-serif text-lg tracking-sutra">講記與研究資料</h3>
          </div>
          <button className="btn-ghost" onClick={() => go('knowledge', { tab: 'library' })}>
            <Library size={16} className="icon" /> 全部
          </button>
        </div>
        <ul className="mt-3 divide-y hairline">
          {related.slice(0, 5).map((l) => (
            <li key={l.id} className="py-3">
              <button className="w-full text-left" onClick={() => go('knowledge', { tab: 'library', itemId: l.id })}>
                <div className="text-sm">{l.title}</div>
                <div className="mt-0.5 text-xs text-mute">{l.category} · {l.tradition}</div>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
