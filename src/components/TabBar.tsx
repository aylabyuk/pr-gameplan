type Tab = 'plan' | 'scores' | 'crs' | 'eoi';

const TABS: { id: Tab; label: string }[] = [
  { id: 'plan', label: 'Plan' },
  { id: 'scores', label: 'Scores' },
  { id: 'crs', label: 'CRS' },
  { id: 'eoi', label: 'EOI' },
];

export default function TabBar({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
}) {
  return (
    <div className="flex border-t border-border">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-1 py-2.5 text-[13px] font-semibold tracking-tight relative transition-colors
            ${active === tab.id ? 'text-text' : 'text-text-dim'}
            active:opacity-70`}
        >
          {tab.label}
          {active === tab.id && (
            <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-accent-blue rounded-t" />
          )}
        </button>
      ))}
    </div>
  );
}
