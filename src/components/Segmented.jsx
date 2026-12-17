export default function Segmented({ options, value, onChange, className = '' }) {
  return (
    <div className={`glass flex rounded-full p-1 ${className}`} role="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-all duration-500 ease-zen ${active ? 'bg-accent text-bg shadow-glow' : 'text-mute hover:text-ink'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
