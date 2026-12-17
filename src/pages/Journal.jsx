import { useEffect, useMemo, useState } from 'react';
import {
  addMonths, eachDayOfInterval, endOfMonth, endOfWeek, isSameMonth, isToday, startOfMonth, startOfWeek, subMonths, isAfter,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, X, Save, PenLine, Sparkles, Check, BookOpen, Wind, CalendarDays } from 'lucide-react';
import { useApp } from '../store/AppStore';
import PageHeader from '../components/PageHeader';
import Segmented from '../components/Segmented';
import Sheet from '../components/Sheet';
import { ArticleSheet } from './Knowledge';
import { dayKey, fmt, fromKey, weekdayZh } from '../lib/date';
import {
  emptyEntry, MERIT_TAGS, HABIT_TAGS, PRECEPTS, RITUALS, GENTLE_MESSAGES, TAG_TO_ARTICLE, isEntryMeaningful,
} from '../store/schema';
import scriptures from '../data/scriptures.json';
import articles from '../data/articles.json';
import kit from '../data/emergencyKit.json';

const TEMPLATE_NAME = { mindful: '日常正念版', devoted: '居士精進版', custom: '完全自訂' };
const allPrompts = scriptures.flatMap((s) => s.sections.map((x, i) => ({ prompt: x.reflectionPrompt, from: `《${s.shortTitle}》第 ${i + 1} 段` })));

function Block({ title, hint, children, accent = 'gold' }) {
  const bar = { gold: 'bg-dot-gold', dai: 'bg-dot-dai', tan: 'bg-dot-tan' }[accent];
  return (
    <section className="card animate-fadeUp">
      <div className="mb-3 flex items-center gap-2.5">
        <span className={`h-4 w-0.5 rounded-full ${bar}`} />
        <h3 className="font-serif text-[16px] tracking-sutra">{title}</h3>
      </div>
      {hint && <p className="-mt-1.5 mb-3 text-xs text-mute">{hint}</p>}
      {children}
    </section>
  );
}

function AutoTextarea(props) {
  return <textarea rows={2} {...props} className={`field resize-none leading-body ${props.className || ''}`} onInput={(e) => { e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`; }} />;
}

/* ───────── 日記表單 ───────── */
function JournalForm({ date, setDate, incoming }) {
  const { state, getEntry, saveEntry, notify } = useApp();
  const { template, scoring, customItems } = state.settings;
  const [draft, setDraft] = useState(() => structuredClone(getEntry(date)));

  useEffect(() => {
    const base = structuredClone(getEntry(date));
    if (incoming?.prompt && !base.answers.some((a) => a.prompt === incoming.prompt)) {
      base.answers = [...base.answers, { prompt: incoming.prompt, from: incoming.from, answer: '' }];
    }
    if (incoming?.emotion) {
      base.reflections = [...base.reflections, { tag: '', event: `當下感到「${incoming.emotion}」：`, reframe: '' }];
    }
    setDraft(base);
  }, [date, incoming]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const dayPrompt = allPrompts[fromKey(date).getDate() % allPrompts.length];

  const score = useMemo(() => {
    const merit = Math.floor((draft.recitation || 0) / 108) + draft.merits.tags.length + Object.values(draft.rituals).filter(Boolean).length + Object.values(draft.precepts).filter((v) => v === 'good').length;
    const aware = draft.reflections.filter((r) => r.tag || r.event.trim()).length + Object.values(draft.precepts).filter((v) => v === 'notice').length;
    return { merit, aware };
  }, [draft]);

  const onSave = () => {
    const clean = {
      ...draft,
      gratitude: draft.gratitude.length ? draft.gratitude : [''],
      reflections: draft.reflections.filter((r) => r.tag || r.event.trim() || r.reframe.trim()),
      answers: draft.answers,
    };
    saveEntry(date, clean);
    const honest = clean.reflections.length > 0 || Object.values(clean.precepts).includes('notice');
    if (honest) notify(GENTLE_MESSAGES[Math.floor(Math.random() * GENTLE_MESSAGES.length)], { tone: 'gentle', duration: 3800 });
    else notify('已存檔，願你今日安好');
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <label className="relative flex items-center gap-2 text-sm text-mute">
          <CalendarDays size={16} className="icon" />
          <span className="num">{fmt(date, 'yyyy 年 M 月 d 日')}</span> · {weekdayZh(date)}
          <input
            type="date"
            className="absolute inset-0 opacity-0"
            value={date}
            max={dayKey()}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            aria-label="選擇日期"
          />
        </label>
        <span className="chip text-mute">{TEMPLATE_NAME[template]}</span>
      </div>

      <Block title="感恩與隨喜" hint="今天值得感謝或為他人歡喜的事（1–3 條）" accent="gold">
        <div className="space-y-2">
          {draft.gratitude.map((g, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="num w-4 text-xs text-gold">{i + 1}</span>
              <input
                className="field"
                value={g}
                placeholder={['今天，我感謝……', '我為某人歡喜，因為……', '一個小小的美好是……'][i]}
                onChange={(e) => set({ gratitude: draft.gratitude.map((x, j) => (j === i ? e.target.value : x)) })}
              />
              {draft.gratitude.length > 1 && (
                <button className="p-1 text-mute" onClick={() => set({ gratitude: draft.gratitude.filter((_, j) => j !== i) })} aria-label="移除">
                  <X size={16} className="icon" />
                </button>
              )}
            </div>
          ))}
          {draft.gratitude.length < 3 && (
            <button className="btn-ghost !py-1.5 text-xs" onClick={() => set({ gratitude: [...draft.gratitude, ''] })}>
              <Plus size={14} className="icon" /> 再加一條
            </button>
          )}
        </div>
      </Block>

      <Block title="今日覺察" hint="今天有哪一刻，你清楚地看見了自己的心？" accent="tan">
        <AutoTextarea value={draft.insight} placeholder="例如：開會時發現自己急著辯解，停下來呼吸了一次……" onChange={(e) => set({ insight: e.target.value })} />
      </Block>

      <Block title="功德善行" hint="一件善行也很好，點選標籤並補充說明" accent="gold">
        <div className="flex flex-wrap gap-1.5">
          {MERIT_TAGS.map((t) => {
            const on = draft.merits.tags.includes(t);
            return (
              <button key={t} className={`chip ${on ? 'chip-on' : 'text-mute'}`} onClick={() => set({ merits: { ...draft.merits, tags: on ? draft.merits.tags.filter((x) => x !== t) : [...draft.merits.tags, t] } })}>
                {on && <Check size={12} className="icon" />}
                {t}
              </button>
            );
          })}
        </div>
        <AutoTextarea className="mt-3" value={draft.merits.note} placeholder="備註：做了什麼、對誰、當時的心情……" onChange={(e) => set({ merits: { ...draft.merits, note: e.target.value } })} />
      </Block>

      <Block title="省察與轉念" hint="看見習氣不是失敗，而是轉化的開始" accent="tan">
        <div className="space-y-4">
          {draft.reflections.map((r, i) => (
            <div key={i} className="space-y-2.5 rounded-2xl border hairline p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-mute">習氣標籤</span>
                <button className="p-1 text-mute" onClick={() => set({ reflections: draft.reflections.filter((_, j) => j !== i) })} aria-label="移除這則">
                  <X size={15} className="icon" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HABIT_TAGS.map((t) => (
                  <button key={t} className={`chip ${r.tag === t ? 'chip-on' : 'text-mute'}`} onClick={() => set({ reflections: draft.reflections.map((x, j) => (j === i ? { ...x, tag: x.tag === t ? '' : t } : x)) })}>
                    {t}
                  </button>
                ))}
              </div>
              <AutoTextarea value={r.event} placeholder="發生了什麼事？當時身心的感受？" onChange={(e) => set({ reflections: draft.reflections.map((x, j) => (j === i ? { ...x, event: e.target.value } : x)) })} />
              <AutoTextarea value={r.reframe} placeholder="可以轉念的地方：下次我可以怎麼看、怎麼做？" onChange={(e) => set({ reflections: draft.reflections.map((x, j) => (j === i ? { ...x, reframe: e.target.value } : x)) })} />
            </div>
          ))}
          <button className="btn-ghost !py-1.5 text-xs" onClick={() => set({ reflections: [...draft.reflections, { tag: '', event: '', reframe: '' }] })}>
            <Plus size={14} className="icon" /> 新增一則省察
          </button>
        </div>
      </Block>

      <Block title="生活一問" hint="把經文帶進生活，誠實地回答就好" accent="dai">
        <div className="space-y-4">
          {draft.answers.map((a, i) => (
            <div key={i} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="font-serif text-[15px] leading-sutra">{a.prompt}</p>
                <button className="p-1 text-mute" onClick={() => set({ answers: draft.answers.filter((_, j) => j !== i) })} aria-label="移除提問">
                  <X size={15} className="icon" />
                </button>
              </div>
              {a.from && <div className="text-xs text-dai">{a.from}</div>}
              <AutoTextarea value={a.answer} placeholder="我的回答……" onChange={(e) => set({ answers: draft.answers.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)) })} />
            </div>
          ))}
          {!draft.answers.some((a) => a.prompt === dayPrompt.prompt) && (
            <button className="w-full rounded-2xl border border-dashed border-dai/40 p-3.5 text-left transition-colors hover:bg-dai/5" onClick={() => set({ answers: [...draft.answers, { ...dayPrompt, answer: '' }] })}>
              <div className="eyebrow mb-1 !text-dai">今日一問 · 點選加入</div>
              <p className="font-serif text-[15px] leading-sutra">{dayPrompt.prompt}</p>
            </button>
          )}
        </div>
      </Block>

      {template === 'devoted' && (
        <>
          <Block title="早晚課、誦經與持咒" accent="dai">
            <div className="flex flex-wrap gap-2">
              {RITUALS.map((r) => (
                <button key={r.key} className={`chip !px-4 !py-2 !text-sm ${draft.rituals[r.key] ? 'chip-on' : 'text-mute'}`} onClick={() => set({ rituals: { ...draft.rituals, [r.key]: !draft.rituals[r.key] } })}>
                  {draft.rituals[r.key] && <Check size={14} className="icon" />} {r.label}
                </button>
              ))}
            </div>
            <div className="mt-4 border-t hairline pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm">持咒／念佛計數</div>
                  <div className="text-xs text-mute">一串念珠為 108 遍</div>
                </div>
                <div className="num font-serif text-3xl text-accent">{draft.recitation || 0}</div>
              </div>
              <div className="mt-3 flex gap-2">
                <button className="btn-ghost flex-1" onClick={() => set({ recitation: Math.max(0, (draft.recitation || 0) - 1) })}>−1</button>
                <button className="btn-ghost flex-1" onClick={() => set({ recitation: (draft.recitation || 0) + 1 })}>+1</button>
                <button className="btn-ghost flex-1" onClick={() => set({ recitation: (draft.recitation || 0) + 21 })}>+21</button>
                <button className="btn-primary flex-1" onClick={() => set({ recitation: (draft.recitation || 0) + 108 })}>+108</button>
              </div>
            </div>
          </Block>
          <Block title="五戒自省" hint="溫和地回顧，沒有對錯，只有覺察" accent="tan">
            <div className="divide-y hairline">
              {PRECEPTS.map((p, i) => (
                <div key={p} className="flex items-center justify-between py-2.5">
                  <span className="font-serif text-[15px] tracking-sutra">{p}</span>
                  <div className="flex gap-1.5">
                    {[
                      ['good', '守持良好'],
                      ['notice', '可以留意'],
                    ].map(([v, l]) => (
                      <button key={v} className={`chip ${draft.precepts[i] === v ? 'chip-on' : 'text-mute'}`} onClick={() => set({ precepts: { ...draft.precepts, [i]: draft.precepts[i] === v ? undefined : v } })}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Block>
          {scoring && (
            <section className="glow-behind card flex items-center justify-around text-center">
              <div>
                <div className="num font-serif text-3xl text-accent">+{score.merit}</div>
                <div className="mt-1 text-xs text-mute">今日功德</div>
              </div>
              <div className="h-10 w-px bg-mute/20" />
              <div>
                <div className="num font-serif text-3xl text-dai">{score.aware}</div>
                <div className="mt-1 text-xs text-mute">覺察次數</div>
              </div>
            </section>
          )}
        </>
      )}

      {template === 'custom' && (
        <Block title="我的每日追蹤" hint="可在「設定」中新增或移除項目" accent="dai">
          {customItems.length === 0 ? (
            <p className="text-sm text-mute">尚無自訂項目。</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {customItems.map((c) => (
                <button key={c.id} className={`chip !px-4 !py-2 !text-sm ${draft.custom[c.id] ? 'chip-on' : 'text-mute'}`} onClick={() => set({ custom: { ...draft.custom, [c.id]: !draft.custom[c.id] } })}>
                  {draft.custom[c.id] && <Check size={14} className="icon" />} {c.label}
                </button>
              ))}
            </div>
          )}
        </Block>
      )}

      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-30 flex justify-center px-5">
        <button className="btn-primary w-full max-w-md !py-3 shadow-glow" onClick={onSave}>
          <Save size={17} className="icon" /> 存檔
        </button>
      </div>
    </div>
  );
}

/* ───────── 日曆回顧 ───────── */
function dotsFor(entry, act) {
  return {
    gold: !!entry && (entry.gratitude?.some((g) => g.trim()) || entry.merits?.tags?.length > 0 || !!entry.merits?.note?.trim()),
    dai: !!act && (act.read?.length > 0 || act.practice),
    tan: !!entry && (entry.reflections?.length > 0 || !!entry.insight?.trim()),
  };
}

function DayDetail({ date, onClose, onEdit }) {
  const { state, customItems = state.settings.customItems } = { ...useApp() };
  if (!date) return null;
  const e = state.entries[date];
  const a = state.activity[date];
  const has = isEntryMeaningful(e) || a;
  return (
    <Sheet
      open={!!date}
      onClose={onClose}
      eyebrow={weekdayZh(date)}
      title={fmt(date, 'M 月 d 日')}
      footer={
        !isAfter(fromKey(date), new Date()) && (
          <button className="btn-primary w-full !py-3" onClick={onEdit}>
            <PenLine size={16} className="icon" /> {isEntryMeaningful(e) ? '編輯這天的日記' : '補寫這天的日記'}
          </button>
        )
      }
    >
      {!has ? (
        <p className="py-8 text-center text-sm text-mute">這一天還沒有記錄。每一天都是新的開始。</p>
      ) : (
        <div className="space-y-5 text-[15px]">
          {a && (a.read?.length > 0 || a.practice || a.sos?.length > 0) && (
            <div className="flex flex-wrap gap-2">
              {a.read?.length > 0 && <span className="chip text-dai"><BookOpen size={13} className="icon" /> 讀經</span>}
              {a.practice && <span className="chip text-dai"><Check size={13} className="icon" /> 微練習</span>}
              {a.sos?.map((s, i) => (
                <span key={i} className="chip text-mute"><Wind size={13} className="icon" /> {kit.find((k) => k.id === s)?.emotion}</span>
              ))}
            </div>
          )}
          {e?.gratitude?.some((g) => g.trim()) && (
            <div>
              <div className="eyebrow mb-1.5 !text-dot-gold">感恩與隨喜</div>
              <ul className="space-y-1">{e.gratitude.filter((g) => g.trim()).map((g, i) => <li key={i}>· {g}</li>)}</ul>
            </div>
          )}
          {e?.insight?.trim() && (
            <div>
              <div className="eyebrow mb-1.5 !text-dot-tan">今日覺察</div>
              <p className="leading-body whitespace-pre-wrap">{e.insight}</p>
            </div>
          )}
          {(e?.merits?.tags?.length > 0 || e?.merits?.note?.trim()) && (
            <div>
              <div className="eyebrow mb-1.5 !text-dot-gold">功德善行</div>
              <div className="mb-1 flex flex-wrap gap-1.5">{e.merits.tags.map((t) => <span key={t} className="chip chip-on">{t}</span>)}</div>
              {e.merits.note && <p className="leading-body">{e.merits.note}</p>}
            </div>
          )}
          {e?.reflections?.length > 0 && (
            <div>
              <div className="eyebrow mb-1.5 !text-dot-tan">省察與轉念</div>
              <div className="space-y-2.5">
                {e.reflections.map((r, i) => (
                  <div key={i} className="rounded-2xl border hairline p-3">
                    {r.tag && <span className="chip mb-1.5 text-accent">{r.tag}</span>}
                    {r.event && <p className="leading-body">{r.event}</p>}
                    {r.reframe && <p className="mt-1.5 leading-body text-dai">↳ 轉念：{r.reframe}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {e?.answers?.some((x) => x.answer?.trim()) && (
            <div>
              <div className="eyebrow mb-1.5 !text-dot-dai">生活一問</div>
              {e.answers.filter((x) => x.answer?.trim()).map((x, i) => (
                <div key={i} className="mb-2">
                  <p className="font-serif text-sm text-mute">{x.prompt}</p>
                  <p className="mt-1 leading-body">{x.answer}</p>
                </div>
              ))}
            </div>
          )}
          {e && (Object.values(e.rituals || {}).some(Boolean) || e.recitation > 0 || Object.keys(e.precepts || {}).length > 0) && (
            <div>
              <div className="eyebrow mb-1.5">精進紀錄</div>
              <div className="flex flex-wrap gap-1.5">
                {RITUALS.filter((r) => e.rituals?.[r.key]).map((r) => <span key={r.key} className="chip chip-on">{r.label}</span>)}
                {e.recitation > 0 && <span className="chip chip-on num">持咒 {e.recitation} 遍</span>}
                {Object.entries(e.precepts || {}).filter(([, v]) => v).map(([i, v]) => (
                  <span key={i} className={`chip ${v === 'good' ? 'chip-on' : 'text-mute'}`}>{PRECEPTS[i]} · {v === 'good' ? '守持良好' : '可以留意'}</span>
                ))}
              </div>
            </div>
          )}
          {e && Object.values(e.custom || {}).some(Boolean) && (
            <div>
              <div className="eyebrow mb-1.5">每日追蹤</div>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(e.custom).filter(([, v]) => v).map(([id]) => (
                  <span key={id} className="chip chip-on">{customItems.find((c) => c.id === id)?.label || '已刪除的項目'}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}

function CalendarView({ onEdit }) {
  const { state } = useApp();
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const [selected, setSelected] = useState(null);
  const [article, setArticle] = useState(null);

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  const stats = useMemo(() => {
    const active = (k) => isEntryMeaningful(state.entries[k]) || state.activity[k]?.practice || state.activity[k]?.read?.length;
    let streak = 0;
    const d = new Date();
    if (!active(dayKey(d))) d.setDate(d.getDate() - 1);
    while (active(dayKey(d))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    const prefix = fmt(month, 'yyyy-MM');
    const counts = {};
    let recorded = 0;
    Object.entries(state.entries).forEach(([k, e]) => {
      if (!k.startsWith(prefix)) return;
      if (isEntryMeaningful(e)) recorded++;
      e.reflections?.forEach((r) => r.tag && (counts[r.tag] = (counts[r.tag] || 0) + 1));
    });
    Object.entries(state.activity).forEach(([k, a]) => {
      if (!k.startsWith(prefix)) return;
      a.sos?.forEach((s) => {
        const em = kit.find((x) => x.id === s);
        if (em) counts[em.emotion] = (counts[em.emotion] || 0) + 1;
      });
    });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
    let rec = null;
    if (top.length) {
      const t = top[0][0];
      const artTag = TAG_TO_ARTICLE[t] || kit.find((k) => k.emotion === t)?.articleTag;
      rec = articles.find((a) => a.tags.includes(artTag)) || null;
    }
    return { streak, recorded, top, rec };
  }, [state.entries, state.activity, month]);

  const canNext = isAfter(startOfMonth(new Date()), month);

  return (
    <div className="space-y-4 pb-6">
      <section className="glow-behind card">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="num font-serif text-3xl text-accent">{stats.streak}</div>
            <div className="mt-1 text-xs text-mute">連續修持天數</div>
          </div>
          <div>
            <div className="num font-serif text-3xl text-dai">{stats.recorded}</div>
            <div className="mt-1 text-xs text-mute">本月記錄天數</div>
          </div>
        </div>
        <div className="my-4 gold-rule" />
        <div className="eyebrow mb-2">本月最常出現的情緒／習氣</div>
        {stats.top.length === 0 ? (
          <p className="text-sm text-mute">本月尚無省察紀錄。</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {stats.top.map(([t, n]) => (
              <span key={t} className="chip text-accent">
                {t} <span className="num text-mute">×{n}</span>
              </span>
            ))}
          </div>
        )}
        {stats.rec && (
          <button onClick={() => setArticle(stats.rec)} className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-dai/10 p-3.5 text-left transition-colors hover:bg-dai/15">
            <Sparkles size={18} className="icon shrink-0 text-dai" />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] tracking-wider text-dai">為你推薦 · 佛學心理學</div>
              <div className="mt-0.5 truncate text-sm">{stats.rec.title}</div>
            </div>
            <ChevronRight size={16} className="icon text-mute" />
          </button>
        )}
      </section>

      <section className="card !px-3">
        <div className="mb-3 flex items-center justify-between px-2">
          <button className="btn-ghost !p-2" onClick={() => setMonth((m) => subMonths(m, 1))} aria-label="上個月">
            <ChevronLeft size={16} className="icon" />
          </button>
          <div className="num font-serif text-lg tracking-sutra">{fmt(month, 'yyyy 年 M 月')}</div>
          <button className="btn-ghost !p-2" onClick={() => setMonth((m) => addMonths(m, 1))} disabled={!canNext} style={{ opacity: canNext ? 1 : 0.3 }} aria-label="下個月">
            <ChevronRight size={16} className="icon" />
          </button>
        </div>
        <div className="grid grid-cols-7 text-center text-[11px] text-mute">
          {['一', '二', '三', '四', '五', '六', '日'].map((w) => (
            <div key={w} className="pb-2">{w}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {days.map((d) => {
            const k = dayKey(d);
            const inMonth = isSameMonth(d, month);
            const dots = dotsFor(state.entries[k], state.activity[k]);
            const today = isToday(d);
            return (
              <button
                key={k}
                onClick={() => setSelected(k)}
                className={`relative mx-auto flex aspect-square w-full max-w-[52px] flex-col items-center justify-center rounded-2xl transition-colors duration-500 hover:bg-ink/5 ${inMonth ? '' : 'opacity-30'}`}
              >
                <span className={`num text-sm ${today ? 'grid h-7 w-7 place-items-center rounded-full border border-gold/70 text-accent' : ''}`}>{d.getDate()}</span>
                <span className="mt-1 flex h-1.5 gap-[3px]">
                  {dots.gold && <i className="h-1.5 w-1.5 rounded-full bg-dot-gold shadow-[0_0_6px_#C5A265]" />}
                  {dots.dai && <i className="h-1.5 w-1.5 rounded-full bg-dot-dai shadow-[0_0_6px_#5B7078]" />}
                  {dots.tan && <i className="h-1.5 w-1.5 rounded-full bg-dot-tan shadow-[0_0_6px_#8C6A4A]" />}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-mute">
          <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-dot-gold" /> 感恩／善行</span>
          <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-dot-dai" /> 讀經／微練習</span>
          <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-dot-tan" /> 省察與轉念</span>
        </div>
      </section>

      <DayDetail
        date={selected}
        onClose={() => setSelected(null)}
        onEdit={() => {
          const d = selected;
          setSelected(null);
          onEdit(d);
        }}
      />
      <ArticleSheet article={article} onClose={() => setArticle(null)} />
    </div>
  );
}

export default function Journal() {
  const { nav } = useApp();
  const [view, setView] = useState(nav.payload?.view || 'form');
  const [date, setDate] = useState(nav.payload?.date || dayKey());
  const [incoming, setIncoming] = useState(nav.payload);

  useEffect(() => {
    if (nav.payload?.view) setView(nav.payload.view);
    if (nav.payload?.prompt || nav.payload?.emotion) setDate(dayKey());
    setIncoming(nav.payload);
  }, [nav.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="修行日記" title={view === 'form' ? '今日覺察' : '日曆回顧'} subtitle={view === 'form' ? '去批判，只看見；每一次記錄都是功課' : '以微光色點，回看走過的每一天'} />
      <Segmented
        value={view}
        onChange={setView}
        options={[
          { value: 'form', label: '記錄' },
          { value: 'calendar', label: '日曆回顧' },
        ]}
      />
      {view === 'form' ? (
        <JournalForm date={date} setDate={(d) => { setIncoming(null); setDate(d); }} incoming={incoming} />
      ) : (
        <CalendarView
          onEdit={(d) => {
            setIncoming(null);
            setDate(d);
            setView('form');
          }}
        />
      )}
    </div>
  );
}
