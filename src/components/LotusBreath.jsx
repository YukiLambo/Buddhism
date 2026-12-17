/** 同心圓＋蓮花幾何呼吸動畫（10 秒一輪）。以 key 重新掛載即可重播。 */
export default function LotusBreath({ size = 220 }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      {[1, 0.78, 0.56].map((s, i) => (
        <div
          key={i}
          className="ripple absolute inset-0 rounded-full border"
          style={{ borderColor: 'rgb(var(--gold) / 0.45)', scale: String(s), animationDelay: `${i * 120}ms` }}
        />
      ))}
      <svg viewBox="-100 -100 200 200" className="breathe absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id="lb-core" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(60)">
            <stop offset="0" stopColor="rgb(var(--gold))" stopOpacity="0.55" />
            <stop offset="1" stopColor="rgb(var(--gold))" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="60" fill="url(#lb-core)" />
        {[72, 54, 36].map((r) => (
          <circle key={r} r={r} fill="none" stroke="rgb(var(--gold))" strokeOpacity="0.5" strokeWidth="0.8" />
        ))}
        {petals.map((a) => (
          <path
            key={a}
            d="M0 0 C 14 -22, 14 -50, 0 -70 C -14 -50, -14 -22, 0 0 Z"
            fill="rgb(var(--gold))"
            fillOpacity="0.08"
            stroke="rgb(var(--gold))"
            strokeOpacity="0.75"
            strokeWidth="1"
            transform={`rotate(${a})`}
          />
        ))}
        {petals.map((a) => (
          <path
            key={`i${a}`}
            d="M0 0 C 9 -14, 9 -32, 0 -44 C -9 -32, -9 -14, 0 0 Z"
            fill="none"
            stroke="rgb(var(--gold))"
            strokeOpacity="0.5"
            strokeWidth="0.8"
            transform={`rotate(${a + 22.5})`}
          />
        ))}
        <circle r="5" fill="rgb(var(--gold))" />
      </svg>
    </div>
  );
}
