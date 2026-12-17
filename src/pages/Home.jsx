import { useEffect, useMemo, useState } from 'react';
import { Heart, Share2, Wind, Check, ChevronRight, Bookmark, Columns2, Rows2, PenLine, BookOpen, Trash2 } from 'lucide-react';
import { useApp } from '../store/AppStore';
import PageHeader from '../components/PageHeader';
import Sheet from '../components/Sheet';
import LotusBreath from '../components/LotusBreath';
import verses from '../data/dailyVerses.json';
import kit from '../data/emergencyKit.json';
import practices from '../data/microPractices.json';
import { dayKey, dayOfYear, fmt, weekDays, weekdayZh } from '../lib/date';
import { getISOWeek } from 'date-fns';
import { shareText } from '../lib/share';
import { isEntryMeaningful } from '../store/schema';

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return '夜深了，願你安眠';
  if (h < 11) return '晨光初現，早安';
  if (h < 14) return '日正當中，記得呼吸';
  if (h < 18) return '午後靜好';
  return '暮色溫柔，晚安';
}

/* ───────── 每日一偈 ───────── */
function DailyVerse({ onOpenFavorites }) {
  const { state, toggleFavorite, notify } = useApp();
  const verse = verses[dayOfYear() % verses.length];
  const [vertical, setVertical] = useState(false);
  const fav = state.favorites.some((f) => f.id === verse.id);

  const onShare = async () => {
    const r = await shareText({ title: '每日一偈', text: `${verse.text}\n—— ${verse.source}` });
    if (r === 'copied') notify('已複製到剪貼簿');
  };

  return (
    <section className="glow-behind card !p-6 animate-fadeUp">
      <div className="flex items-center justify-between">
        <span className="eyebrow">每日一偈</span>
        <button className="text-mute transition-colors hover:text-ink" onClick={() => setVertical((v) => !v)} aria-label="切換直排／橫排">
          {vertical ? <Rows2 size={18} className="icon" /> : <Columns2 size={18} className="icon" />}
        </button>
      </div>
      <div className="mx-auto my-5 w-16 gold-rule" />
      {vertical ? (
        <div className="flex justify-center">
          <p className="vertical-rl sutra max-h-[300px] text-[20px] text-ink">{verse.text}</p>
        </div>
      ) : (
        <p className="sutra text-center text-[20px] text-ink">{verse.text}</p>
      )}
      <p className="mt-4 text-center text-xs tracking-wider text-mute">—— {verse.source}</p>
      <div className="mx-auto my-5 w-16 gold-rule" />
      <div className="flex items-center justify-center gap-2">
        <button
          className={`btn-ghost ${fav ? '!text-accent' : ''}`}
          onClick={() => notify(toggleFavorite({ id: verse.id, text: verse.text, source: verse.source }) ? '已收藏此偈' : '已取消收藏')}
        >
          <Heart size={16} className="icon" fill={fav ? 'currentColor' : 'none'} /> {fav ? '已收藏' : '收藏'}
        </button>
        <button className="btn-ghost" onClick={onShare}>
          <Share2 size={16} className="icon" /> 分享
        </button>
        <button className="btn-ghost" onClick={onOpenFavorites} aria-label="我的收藏">
          <Bookmark size={16} className="icon" /> <span className="num">{state.favorites.length}</span>
        </button>
      </div>
    </section>
  );
}

/* ───────── 情緒急救：三步驟 ───────── */
const PHASES = [
  { until: 4, label: '吸氣', sub: '讓光慢慢充滿胸口' },
  { until: 6, label: '屏息', sub: '安住在這片寧靜' },
  { until: 10, label: '吐氣', sub: '把緊繃輕輕放下' },
];

function Breathing({ onDone }) {
  const [round, setRound] = useState(0);
  const [t, setT] = useState(0);
  useEffect(() => {
    setT(0);
    const start = Date.now();
    const id = setInterval(() => {
      const s = (Date.now() - start) / 1000;
      setT(Math.min(10, s));
      if (s >= 10) clearInterval(id);
    }, 100);
    return () => clearInterval(id);
  }, [round]);
  const phase = PHASES.find((p) => t < p.until) || PHASES[2];
  const finished = t >= 10;
  return (
    <div className="flex flex-col items-center py-2">
      <LotusBreath key={round} size={230} />
      <div className="mt-6 h-16 text-center">
        <div className="font-serif text-2xl tracking-[0.3em] text-accent">{finished ? '很好' : phase.label}</div>
        <div className="mt-1 text-sm text-mute">{finished ? '感受此刻的身體' : phase.sub}</div>
      </div>
      <div className="num mt-2 text-xs text-mute">{Math.ceil(10 - t)} 秒</div>
      <div className="mt-6 flex gap-3">
        <button className="btn-ghost" onClick={() => setRound((r) => r + 1)} disabled={!finished}>
          再一輪
        </button>
        <button className="btn-primary" onClick={onDone} disabled={!finished} style={{ opacity: finished ? 1 : 0.4 }}>
          繼續 <ChevronRight size={16} className="icon" />
        </button>
      </div>
    </div>
  );
}

function SOSFlow({ open, onClose }) {
  const { logActivity, go, toggleFavorite, state, notify } = useApp();
  const [step, setStep] = useState(1);
  const [emotion, setEmotion] = useState(null);

  useEffect(() => {
    if (open) {
      setStep(1);
      setEmotion(null);
    }
  }, [open]);

  const pick = (e) => {
    setEmotion(e);
    setStep(2);
  };
  const toInsight = () => {
    logActivity({ sos: emotion.id });
    setStep(3);
  };
  const favId = emotion ? `sos-${emotion.id}` : '';
  const fav = state.favorites.some((f) => f.id === favId);

  return (
    <Sheet open={open} onClose={onClose} eyebrow={`當下覺察 · 第 ${step} / 3 步`} title={['此刻，你感覺如何？', '先一起呼吸十秒', '給此刻的你'][step - 1]}>
      <div className="mb-5 flex gap-1.5">
        {[1, 2, 3].map((s) => (
          <div key={s} className={`h-0.5 flex-1 rounded-full transition-colors duration-600 ${s <= step ? 'bg-gold' : 'bg-mute/20'}`} />
        ))}
      </div>

      {step === 1 && (
        <div className="grid grid-cols-2 gap-3 animate-fadeUp">
          {kit.map((e) => (
            <button key={e.id} onClick={() => pick(e)} className="card !p-4 text-left transition-all duration-500 ease-zen hover:shadow-glow active:scale-[0.98]">
              <div className="font-serif text-[16px] tracking-sutra">{e.emotion}</div>
              <div className="mt-1 text-xs text-mute">{e.hint}</div>
            </button>
          ))}
        </div>
      )}

      {step === 2 && <Breathing onDone={toInsight} />}

      {step === 3 && emotion && (
        <div className="space-y-5 animate-fadeUp">
          <div className="glow-behind rounded-2xl border hairline px-5 py-6 text-center">
            <p className="sutra text-[19px]">{emotion.verse}</p>
            <p className="mt-3 text-xs text-mute">—— {emotion.verseSource}</p>
          </div>
          <div>
            <div className="eyebrow mb-1.5">真諦</div>
            <p className="text-[15px] leading-body">{emotion.insight}</p>
          </div>
          <div className="rounded-2xl bg-dai/10 p-4">
            <div className="eyebrow mb-1.5 !text-dai">此刻做得到的小行動</div>
            <p className="text-[15px] leading-body">{emotion.microAction}</p>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              className={`btn-ghost ${fav ? '!text-accent' : ''}`}
              onClick={() => notify(toggleFavorite({ id: favId, text: emotion.verse, source: emotion.verseSource }) ? '已收藏' : '已取消收藏')}
            >
              <Heart size={16} className="icon" fill={fav ? 'currentColor' : 'none'} /> 收藏
            </button>
            <button
              className="btn-ghost"
              onClick={() => {
                onClose();
                go('journal', { view: 'form', emotion: emotion.emotion });
              }}
            >
              <PenLine size={16} className="icon" /> 寫下這次覺察
            </button>
            <button className="btn-primary ml-auto" onClick={onClose}>
              完成
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}

/* ───────── 每週微練習 ───────── */
function WeeklyPractice() {
  const { state, logActivity, notify } = useApp();
  const week = getISOWeek(new Date());
  const p = practices[(week - 1) % practices.length];
  const days = weekDays();
  const today = dayKey();
  const doneToday = !!state.activity[today]?.practice;
  const count = days.filter((d) => state.activity[dayKey(d)]?.practice).length;

  return (
    <section className="card animate-fadeUp" style={{ animationDelay: '120ms' }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="eyebrow">本週微練習 · {p.category}</div>
          <h3 className="mt-1 font-serif text-lg tracking-sutra">{p.title}</h3>
        </div>
        <span className="num rounded-full border hairline px-2.5 py-0.5 text-xs text-mute">{count} / 7</span>
      </div>
      <p className="mt-2 text-sm leading-body text-mute">{p.description}</p>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1.5">
          {days.map((d) => {
            const k = dayKey(d);
            const on = state.activity[k]?.practice;
            return (
              <div key={k} className="flex flex-col items-center gap-1">
                <span className={`h-2 w-2 rounded-full transition-colors duration-600 ${on ? 'bg-dai shadow-[0_0_8px_rgb(var(--dai)/0.8)]' : 'bg-mute/20'} ${k === today ? 'ring-1 ring-gold/60 ring-offset-2 ring-offset-transparent' : ''}`} />
                <span className="text-[10px] text-mute">{weekdayZh(d).slice(2)}</span>
              </div>
            );
          })}
        </div>
        <button
          className={doneToday ? 'btn-ghost !text-dai' : 'btn-primary'}
          onClick={() => {
            logActivity({ practice: !doneToday });
            if (!doneToday) notify('今日微練習已完成，隨喜！', { tone: 'gentle' });
          }}
        >
          <Check size={16} className="icon" /> {doneToday ? '今日已打卡' : '今日打卡'}
        </button>
      </div>
    </section>
  );
}

function FavoritesSheet({ open, onClose }) {
  const { state, toggleFavorite } = useApp();
  return (
    <Sheet open={open} onClose={onClose} eyebrow="我的收藏" title="珍藏的偈語">
      {state.favorites.length === 0 ? (
        <p className="py-8 text-center text-sm text-mute">尚未收藏任何偈語。在每日一偈或經典頁按下收藏即可保存於此。</p>
      ) : (
        <ul className="space-y-3">
          {state.favorites.map((f) => (
            <li key={f.id} className="card !p-4">
              <p className="sutra text-[16px]">{f.text}</p>
              <div className="mt-2 flex items-center justify-between text-xs text-mute">
                <span>{f.source}</span>
                <button onClick={() => toggleFavorite(f)} className="p-1 hover:text-ink" aria-label="移除收藏">
                  <Trash2 size={15} className="icon" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

export default function Home() {
  const { state, go } = useApp();
  const [sos, setSos] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const today = dayKey();
  const hasEntry = isEntryMeaningful(state.entries[today]);
  const readToday = (state.activity[today]?.read || []).length > 0;

  const streak = useMemo(() => {
    let n = 0;
    const d = new Date();
    const active = (k) => isEntryMeaningful(state.entries[k]) || state.activity[k]?.practice || state.activity[k]?.read?.length;
    if (!active(dayKey(d))) d.setDate(d.getDate() - 1);
    while (active(dayKey(d))) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }, [state.entries, state.activity]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`${fmt(new Date(), 'M 月 d 日')} · ${weekdayZh(new Date())}`}
        title="今日修持"
        subtitle={greeting()}
        right={
          <div className="text-right">
            <div className="num font-serif text-3xl text-accent">{streak}</div>
            <div className="text-[11px] text-mute">連續修持天</div>
          </div>
        }
      />

      <DailyVerse onOpenFavorites={() => setFavOpen(true)} />

      <button
        onClick={() => setSos(true)}
        className="glow-behind group relative w-full overflow-hidden rounded-card border border-gold/40 bg-gradient-to-br from-gold/15 via-card/60 to-dai/10 p-5 text-left transition-all duration-600 ease-zen hover:shadow-glow active:scale-[0.99] animate-fadeUp"
        style={{ animationDelay: '60ms' }}
      >
        <div className="flex items-center gap-4">
          <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/50">
            <span className="absolute inset-0 rounded-full bg-gold/20 animate-shimmer" />
            <Wind size={24} className="icon relative text-accent" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-serif text-lg tracking-sutra">當下覺察／情緒急救</div>
            <div className="mt-0.5 text-sm text-mute">三個步驟，十秒呼吸，找回安穩</div>
          </div>
          <ChevronRight size={20} className="icon text-mute transition-transform duration-500 group-hover:translate-x-1" />
        </div>
      </button>

      <WeeklyPractice />

      <section className="grid grid-cols-2 gap-3 animate-fadeUp" style={{ animationDelay: '180ms' }}>
        <button onClick={() => go('journal', { view: 'form' })} className="card !p-4 text-left transition-all duration-500 hover:shadow-glow">
          <PenLine size={20} className="icon text-dot-tan" />
          <div className="mt-3 text-sm">今日日記</div>
          <div className="mt-0.5 text-xs text-mute">{hasEntry ? '已記錄，可再補充' : '尚未記錄'}</div>
        </button>
        <button onClick={() => go('scriptures')} className="card !p-4 text-left transition-all duration-500 hover:shadow-glow">
          <BookOpen size={20} className="icon text-dai" />
          <div className="mt-3 text-sm">經典導讀</div>
          <div className="mt-0.5 text-xs text-mute">{readToday ? '今日已讀經' : '讀一段心經'}</div>
        </button>
      </section>

      <SOSFlow open={sos} onClose={() => setSos(false)} />
      <FavoritesSheet open={favOpen} onClose={() => setFavOpen(false)} />
    </div>
  );
}
