import { useEffect, useState } from 'react';

/**
 * 「墨禪」開場動畫（方案 A：一念微光，總長 3.2 秒）
 * 0.0–0.3s 靜止凝神 → 0.3–1.2s 微光初生 → 0.9–1.9s 墨韻題字
 * → 1.9–2.6s 駐留呼吸 → 2.6–3.2s 化光入頁
 * 每次開啟 App（每個瀏覽器分頁工作階段）播放一次，輕觸可略過。
 */
const KEY = 'mochan.splash';

export default function Splash() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(KEY);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {}
    const t = setTimeout(() => setShow(false), 3250);
    return () => clearTimeout(t);
  }, [show]);

  if (!show) return null;
  return (
    <div className="splash" onClick={() => setShow(false)} aria-hidden="true">
      <div className="splash-aura splash-aura-outer" />
      <div className="splash-aura splash-aura-inner" />
      <div className="splash-text">
        <div className="font-serif text-[44px] leading-none tracking-[0.35em] pl-[0.35em] text-ink">墨禪</div>
        <div className="mx-auto my-4 h-px w-16 bg-gradient-to-r from-transparent via-gold to-transparent" />
        <div className="font-serif text-sm tracking-[0.5em] pl-[0.5em] text-mute">照見當下</div>
      </div>
    </div>
  );
}
