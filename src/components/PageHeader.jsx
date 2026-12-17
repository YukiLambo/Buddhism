export default function PageHeader({ eyebrow, title, subtitle, right }) {
  return (
    <header className="flex items-end justify-between gap-4 pb-5 pt-[calc(env(safe-area-inset-top)+28px)]">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow mb-1.5">{eyebrow}</div>}
        <h1 className="font-serif text-[28px] leading-tight tracking-sutra">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-mute">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </header>
  );
}
