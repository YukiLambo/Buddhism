import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/** 底部滑出卡片（行動裝置）／置中卡片（寬螢幕） */
export default function Sheet({ open, onClose, title, eyebrow, children, footer, tall = false }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <button aria-label="關閉" className="absolute inset-0 bg-[#0d0c0a]/40 backdrop-blur-[2px] animate-fadeIn" onClick={onClose} />
      <div
        className={`relative z-10 w-full max-w-lg animate-sheetUp rounded-t-[28px] sm:rounded-[28px] glass !bg-card/95 shadow-soft flex flex-col ${tall ? 'h-[88dvh]' : 'max-h-[88dvh]'}`}
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-mute/25 sm:hidden" />
        <div className="flex items-start justify-between gap-3 px-6 pt-4 pb-2">
          <div className="min-w-0">
            {eyebrow && <div className="eyebrow mb-1">{eyebrow}</div>}
            {title && <h2 className="font-serif text-xl tracking-sutra">{title}</h2>}
          </div>
          <button onClick={onClose} className="btn-ghost !p-2 shrink-0" aria-label="關閉">
            <X size={18} className="icon" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-6 pt-2">{children}</div>
        {footer && <div className="border-t hairline px-6 py-4 safe-bottom">{footer}</div>}
        {!footer && <div className="safe-bottom" />}
      </div>
    </div>,
    document.body,
  );
}
