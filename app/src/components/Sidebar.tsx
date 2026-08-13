import { useEffect, useRef, useState } from 'react';
import { Plus, Monitor, Component, Settings, ChevronRight, ArrowUpCircle, Bell, Search, PanelLeft } from 'lucide-react';
import IconBox from './IconBox';
import Logo from './Logo';

export type SidebarNavKey = 'computer' | 'artifacts' | 'customize' | null;

type SidebarProps = {
  active?: SidebarNavKey;
  onNew?: () => void;
  onNav?: (key: SidebarNavKey) => void;
};

const navItems: { key: SidebarNavKey; label: string; icon: typeof Monitor }[] = [
  { key: 'computer', label: 'Computer', icon: Monitor },
  { key: 'artifacts', label: 'Artifacts', icon: Component },
  { key: 'customize', label: 'Customize', icon: Settings },
];

// Mimics recent-search results only — no real search wired up.
const RECENT_SEARCHES = [
  { label: 'Weather forecast', time: '20.58' },
  { label: 'Research Methodologies', time: '21.25' },
  { label: 'IIT Bombay v/s IIT Delhi', time: '21.30' },
  { label: 'Climate Change Impacts', time: '22.10' },
  { label: 'Data Science Trends', time: '22.45' },
  { label: 'Artificial Intelligence in Healthcare', time: '23.00' },
  { label: 'Upcoming Tech Conferences', time: '23.20' },
  { label: 'Advancements in Renewable Energy', time: '23.50' },
  { label: 'Virtual Reality Applications', time: '24.00' },
];

function UniversalSearch({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [onClose]);

  const trimmed = query.trim().toLowerCase();
  const results = trimmed ? RECENT_SEARCHES.filter((item) => item.label.toLowerCase().includes(trimmed)) : RECENT_SEARCHES;

  return (
    <div
      ref={ref}
      className="absolute left-[12px] top-[52px] z-30 flex w-[334px] flex-col items-start gap-[18px] overflow-clip rounded-[12px] border border-white/10 bg-surface p-[10px] shadow-[0px_4px_30.4px_0px_rgba(0,0,0,0.25)]"
    >
      <div className="flex w-full items-center justify-between overflow-clip rounded-[8px] border border-white/10 bg-canvas px-[12px] py-[8px]">
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="w-full bg-transparent text-[14px] font-medium text-text-primary placeholder:text-text-muted outline-none"
        />
        <IconBox icon={Search} size={18} className="text-text-primary" />
      </div>
      <div className="flex w-full flex-col items-start gap-[6px]">
        {results.length === 0 ? (
          <p className="w-full px-[12px] py-[8px] text-[13px] font-normal text-text-muted">No matches found.</p>
        ) : (
          results.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              className={`flex w-full items-center justify-between overflow-clip rounded-[8px] px-[12px] py-[8px] opacity-70 transition-opacity duration-150 hover:opacity-100 ${
                idx === 0 && !trimmed ? 'text-white' : 'text-text-muted'
              }`}
            >
              <p className="text-[14px] font-medium whitespace-nowrap">{item.label}</p>
              <p className="text-[10px] font-normal whitespace-nowrap">{item.time}</p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default function Sidebar({ active = null, onNew, onNav }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  if (collapsed) {
    return (
      <div className="flex h-full w-[64px] shrink-0 flex-col items-center justify-between overflow-clip border-r border-white/10 bg-surface">
        <div className="flex w-full flex-1 flex-col items-center gap-[18px] p-[12px]">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            className="flex size-[36px] shrink-0 items-center justify-center rounded-nav hover:bg-white/[0.06]"
          >
            <IconBox icon={PanelLeft} size={18} className="text-text-primary" />
          </button>

          <div className="flex flex-col items-center gap-[4px]">
            <button
              type="button"
              onClick={onNew}
              aria-label="New"
              className="flex size-[36px] shrink-0 items-center justify-center rounded-nav bg-overlay-subtle hover:bg-white/[0.06]"
            >
              <IconBox icon={Plus} size={16} className="text-text-primary" />
            </button>
            {navItems.map(({ key, label, icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => onNav?.(key)}
                aria-label={label}
                className={`flex size-[36px] shrink-0 items-center justify-center rounded-nav hover:bg-white/[0.06] ${
                  active === key ? 'bg-overlay-subtle' : ''
                }`}
              >
                <IconBox icon={icon} size={18} className="text-text-primary" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-[8px] p-[12px]">
          <span className="size-[28px] shrink-0 rounded-full bg-avatar" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 flex h-full w-[240px] shrink-0 flex-col items-start justify-between border-r border-white/10 bg-surface">
      {searchOpen && <UniversalSearch onClose={() => setSearchOpen(false)} />}
      <div className="flex w-full flex-1 flex-col items-start gap-[18px] p-[12px]">
        <div className="flex w-full items-center justify-between">
          <button type="button" onClick={onNew} aria-label="Go to homepage" className="flex items-center justify-center hover:opacity-80">
            <Logo size={20} className="text-text-primary" />
          </button>
          <div className="flex items-center gap-[12px]">
            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label="Search"
              className="flex items-center justify-center hover:opacity-80"
            >
              <IconBox icon={Search} size={14} className="text-text-primary" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="flex items-center justify-center hover:opacity-80"
            >
              <IconBox icon={PanelLeft} size={18} className="text-text-primary" />
            </button>
          </div>
        </div>

        <div className="flex w-[216px] flex-col items-start gap-[4px]">
          <button
            type="button"
            onClick={onNew}
            className="flex w-full items-center gap-[10px] rounded-nav bg-overlay-subtle p-[12px] text-left hover:bg-white/[0.06]"
          >
            <span className="inline-flex size-[17px] shrink-0 items-center justify-center rounded-pill bg-overlay-subtle">
              <IconBox icon={Plus} size={12} className="text-text-primary" />
            </span>
            <span className="text-[14px] font-normal text-text-primary">New</span>
          </button>

          {navItems.map(({ key, label, icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => onNav?.(key)}
              className={`flex w-full items-center gap-[10px] rounded-nav p-[12px] text-left hover:bg-white/[0.06] ${
                active === key ? 'bg-overlay-subtle' : ''
              }`}
            >
              <IconBox icon={icon} size={18} className="text-text-primary" />
              <span className="text-[14px] font-normal text-text-primary">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex w-full flex-col items-start gap-[4px]">
          {(['Projects', 'Sessions'] as const).map((label) => (
            <button
              key={label}
              type="button"
              className="flex h-[32px] w-full items-center justify-between rounded-nav p-[8px] text-left hover:bg-white/[0.06]"
            >
              <span className="text-[14px] font-normal text-text-muted">{label}</span>
              <IconBox icon={ChevronRight} size={16} className="text-text-muted" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex w-full flex-col items-start gap-[8px]">
        <div className="flex w-full items-center justify-center">
          <button
            type="button"
            className="flex shrink-0 items-center justify-center gap-[6px] overflow-clip rounded-pill border border-white/10 px-[10px] py-[6px] hover:bg-white/[0.06]"
          >
            <IconBox icon={ArrowUpCircle} size={18} className="text-text-primary" />
            <span className="text-[14px] font-normal text-text-primary whitespace-nowrap">Upgrade plan</span>
          </button>
        </div>
        <div className="flex w-full items-center justify-between border-t border-white/10 p-[12px]">
          <div className="flex items-center gap-[12px]">
            <span className="size-[28px] shrink-0 rounded-full bg-avatar" />
            <div className="flex flex-col items-start gap-[2px]">
              <p className="text-[14px] font-normal text-text-muted whitespace-nowrap">Anmol Umale</p>
              <p className="text-[12px] font-normal text-text-muted whitespace-nowrap">Free plan</p>
            </div>
          </div>
          <IconBox icon={Bell} size={18} className="text-text-primary" />
        </div>
      </div>
    </div>
  );
}
