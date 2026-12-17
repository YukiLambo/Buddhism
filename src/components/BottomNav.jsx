import { Flower2, BookOpen, Library, CalendarDays, Settings2 } from 'lucide-react';
import { useApp } from '../store/AppStore';

export const TABS = [
  { id: 'home', label: '修持', Icon: Flower2 },
  { id: 'scriptures', label: '經典', Icon: BookOpen },
  { id: 'knowledge', label: '知識庫', Icon: Library },
  { id: 'journal', label: '日記', Icon: CalendarDays },
  { id: 'settings', label: '設定', Icon: Settings2 },
];

export default function BottomNav() {
  const { nav, go } = useApp();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom)+10px)]">
      <div className="glass flex w-full max-w-md items-center justify-between rounded-[26px] px-2 py-1.5 shadow-soft">
        {TABS.map(({ id, label, Icon }) => {
          const active = nav.tab === id;
          return (
            <button
              key={id}
              onClick={() => go(id)}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] transition-colors duration-500 ease-zen ${active ? 'text-accent' : 'text-mute hover:text-ink'}`}
              aria-current={active ? 'page' : undefined}
            >
              {active && <span className="absolute inset-x-3 -top-1.5 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />}
              <Icon size={21} className="icon" />
              <span className="tracking-wider">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
