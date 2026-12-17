import { Sparkles } from 'lucide-react';
import { useApp } from '../store/AppStore';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  const gentle = toast.tone === 'gentle';
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center px-4 pt-[calc(env(safe-area-inset-top)+16px)]">
      <div
        key={toast.id}
        className={`glass glow-behind animate-fadeUp rounded-2xl px-5 py-3 text-sm shadow-soft ${gentle ? 'font-serif tracking-sutra text-[15px]' : ''}`}
        role="status"
      >
        <span className="flex items-center gap-2">
          {gentle && <Sparkles size={16} className="icon text-gold" />}
          {toast.message}
        </span>
      </div>
    </div>
  );
}
