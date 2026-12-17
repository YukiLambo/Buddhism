import { useRef, useState } from 'react';
import { Sun, Moon, Download, Upload, Trash2, Plus, X, Info, Check } from 'lucide-react';
import { useApp } from '../store/AppStore';
import PageHeader from '../components/PageHeader';
import { downloadJSON } from '../lib/share';
import { dayKey } from '../lib/date';

const TEMPLATES = [
  { id: 'mindful', name: '日常正念版', desc: '感恩隨喜、今日覺察、一件善行。不計分，輕鬆持續。', tag: '預設' },
  { id: 'devoted', name: '居士精進版', desc: '加入早晚課／誦經勾選、五戒自省；可選擇開啟功過格計分。' },
  { id: 'custom', name: '完全自訂', desc: '保留基本日記，並加入你自行設定的每日追蹤項目。' },
];

function Row({ title, desc, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <div className="text-[15px]">{title}</div>
        {desc && <div className="mt-0.5 text-xs text-mute">{desc}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-7 w-12 rounded-full transition-colors duration-500 ease-zen ${on ? 'bg-accent' : 'bg-mute/25'}`}>
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-card shadow transition-all duration-500 ease-zen ${on ? 'left-6' : 'left-1'}`} />
    </button>
  );
}

export default function Settings() {
  const { state, updateSettings, importData, resetAll, notify } = useApp();
  const { theme, template, scoring, customItems } = state.settings;
  const [newItem, setNewItem] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef();

  const entryCount = Object.keys(state.entries).length;

  const addItem = (e) => {
    e.preventDefault();
    const label = newItem.trim();
    if (!label) return;
    updateSettings({ customItems: [...customItems, { id: `c${Date.now()}`, label }] });
    setNewItem('');
  };

  const onImport = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      importData(JSON.parse(await f.text()));
      notify('已從備份還原');
    } catch (err) {
      notify('還原失敗：檔案格式不符');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5 pb-6">
      <PageHeader eyebrow="設定" title="安頓你的修行空間" />

      <section className="card">
        <div className="eyebrow mb-3">外觀</div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'light', name: '宣紙晨光', sub: '淺色模式', Icon: Sun, swatch: ['#F6F3EC', '#8C6A4A', '#C5A265'] },
            { id: 'dark', name: '古剎幽光', sub: '深色護眼', Icon: Moon, swatch: ['#141413', '#D4B475', '#5F7E8A'] },
          ].map((t) => (
            <button key={t.id} onClick={() => updateSettings({ theme: t.id })} className={`rounded-2xl border p-4 text-left transition-all duration-500 ${theme === t.id ? 'border-gold/70 shadow-glow' : 'hairline'}`}>
              <div className="flex items-center justify-between">
                <t.Icon size={20} className="icon text-accent" />
                {theme === t.id && <Check size={16} className="icon text-accent" />}
              </div>
              <div className="mt-3 font-serif tracking-sutra">{t.name}</div>
              <div className="text-xs text-mute">{t.sub}</div>
              <div className="mt-3 flex gap-1.5">
                {t.swatch.map((c) => (
                  <span key={c} className="h-4 w-4 rounded-full border hairline" style={{ background: c }} />
                ))}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="eyebrow mb-3">修行階行模板</div>
        <div className="space-y-2.5">
          {TEMPLATES.map((t) => (
            <button key={t.id} onClick={() => updateSettings({ template: t.id })} className={`w-full rounded-2xl border p-4 text-left transition-all duration-500 ${template === t.id ? 'border-gold/70 bg-gold/5' : 'hairline'}`}>
              <div className="flex items-center gap-2">
                <span className={`grid h-4 w-4 place-items-center rounded-full border ${template === t.id ? 'border-accent' : 'border-mute/40'}`}>
                  {template === t.id && <span className="h-2 w-2 rounded-full bg-accent" />}
                </span>
                <span className="font-serif tracking-sutra">{t.name}</span>
                {t.tag && <span className="chip !py-0 text-[10px] text-mute">{t.tag}</span>}
              </div>
              <p className="mt-1.5 pl-6 text-xs leading-relaxed text-mute">{t.desc}</p>
            </button>
          ))}
        </div>

        {template === 'devoted' && (
          <div className="mt-3 border-t hairline">
            <Row title="功過格計分" desc="以正向方式累計功德與覺察次數，不扣分">
              <Toggle on={scoring} onChange={(v) => updateSettings({ scoring: v })} label="功過格計分" />
            </Row>
          </div>
        )}

        {template === 'custom' && (
          <div className="mt-4 border-t hairline pt-4">
            <div className="mb-2 text-sm">自訂每日追蹤項目</div>
            <ul className="space-y-1.5">
              {customItems.map((c) => (
                <li key={c.id} className="flex items-center justify-between rounded-xl border hairline px-3.5 py-2 text-sm">
                  {c.label}
                  <button className="p-1 text-mute hover:text-ink" onClick={() => updateSettings({ customItems: customItems.filter((x) => x.id !== c.id) })} aria-label={`移除 ${c.label}`}>
                    <X size={15} className="icon" />
                  </button>
                </li>
              ))}
            </ul>
            <form onSubmit={addItem} className="mt-3 flex gap-2">
              <input className="field" placeholder="例如：抄經一頁、素食一餐" value={newItem} onChange={(e) => setNewItem(e.target.value)} />
              <button className="btn-primary shrink-0" type="submit">
                <Plus size={16} className="icon" /> 新增
              </button>
            </form>
          </div>
        )}
      </section>

      <section className="card">
        <div className="eyebrow mb-1">資料與備份</div>
        <p className="text-xs leading-relaxed text-mute">
          所有日記與設定僅儲存在此裝置的瀏覽器中（目前共 <span className="num">{entryCount}</span> 天日記）。建議定期匯出備份。
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button className="btn-ghost !py-2.5" onClick={() => { downloadJSON({ app: '墨禪', exportedAt: new Date().toISOString(), ...state }, `墨禪-備份-${dayKey()}.json`); notify('已匯出 JSON 備份'); }}>
            <Download size={16} className="icon" /> 匯出備份
          </button>
          <button className="btn-ghost !py-2.5" onClick={() => fileRef.current?.click()}>
            <Upload size={16} className="icon" /> 從備份還原
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
        </div>
        <div className="mt-2.5">
          {!confirmClear ? (
            <button className="btn-ghost w-full !py-2.5 !text-[#B4553F]" onClick={() => setConfirmClear(true)}>
              <Trash2 size={16} className="icon" /> 清空本地資料
            </button>
          ) : (
            <div className="rounded-2xl border border-[#B4553F]/40 p-4 animate-fadeUp">
              <p className="text-sm">確定要清空所有日記、收藏與設定嗎？此動作無法復原，建議先匯出備份。（「我的典藏」匯入的文件不受影響。）</p>
              <div className="mt-3 flex gap-2">
                <button className="btn-ghost flex-1" onClick={() => setConfirmClear(false)}>取消</button>
                <button className="btn flex-1 bg-[#B4553F] text-white" onClick={() => { resetAll(); setConfirmClear(false); notify('本地資料已清空'); }}>
                  確定清空
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="card text-xs leading-relaxed text-mute">
        <div className="mb-1.5 flex items-center gap-1.5 text-sm text-ink">
          <Info size={15} className="icon" /> 關於墨禪
        </div>
        <p>《心經》採玄奘大師譯本。白話翻譯、核心真諦與佛學心理學短文為導讀性質的現代詮釋，僅供學習與自我覺察參考，不能取代專業心理諮商或醫療。若情緒長期困擾，請尋求專業協助。</p>
        <p className="mt-2">可透過瀏覽器「加入主畫面」安裝為 App，離線亦可使用。</p>
      </section>
    </div>
  );
}
