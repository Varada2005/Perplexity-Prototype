import { useEffect, useRef, useState } from 'react';
import { ArrowLeftToLine, ChevronLeft, Newspaper, Users, Globe, BadgeCheck } from 'lucide-react';
import IconBox from './IconBox';

export type SourceFilterTab = 'research' | 'community' | 'websites';

export type SourceCard = {
  source: string;
  title: string;
  snippet: string;
  category: SourceFilterTab;
  /** shows a small blue verified badge next to the title */
  verified?: boolean;
};

type SourcesPanelProps = {
  cards: SourceCard[];
  /** total shown on the collapsed pill, independent of how many sample cards are listed */
  totalCount?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** index into `cards` (unfiltered) to flash-highlight for a few seconds, then fade */
  highlightIndex?: number | null;
};

const FILTER_TABS: { key: SourceFilterTab; label: string; icon: typeof Newspaper; iconColor: string }[] = [
  { key: 'research', label: 'Research Papers', icon: Newspaper, iconColor: '#E066A8' },
  { key: 'community', label: 'Community posts', icon: Users, iconColor: '#C78304' },
  { key: 'websites', label: 'Websites', icon: Globe, iconColor: '#4F8EF7' },
];

/**
 * Collapsed: a "Sources (N)" pill. Expanded: a full-height panel with filter tabs
 * that actually filter the visible cards — clicking an active tab again clears the filter.
 */
export default function SourcesPanel({ cards, totalCount, open, onOpenChange, highlightIndex = null }: SourcesPanelProps) {
  const [filters, setFilters] = useState<Set<SourceFilterTab>>(new Set());
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const toggleFilter = (tab: SourceFilterTab) => {
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(tab)) next.delete(tab);
      else next.add(tab);
      return next;
    });
  };
  const visible = cards
    .map((card, idx) => ({ card, idx }))
    .filter(({ card }) => (filters.size === 0 || filters.has(card.category)) && (!verifiedOnly || card.verified));
  const count = totalCount ?? cards.length;
  const cardRefs = useRef(new Map<number, HTMLAnchorElement>());

  useEffect(() => {
    if (highlightIndex == null) return;
    cardRefs.current.get(highlightIndex)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [highlightIndex]);

  if (!open) {
    return (
      <div className="flex h-full w-[312px] shrink-0 flex-col items-end">
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          className="flex shrink-0 items-center gap-[10px] rounded-pill border border-white/10 bg-surface px-[10px] py-[8px] hover:bg-white/[0.06]"
        >
          <span className="flex size-[30px] shrink-0 items-center justify-center rounded-pill bg-overlay-subtle">
            <IconBox icon={ArrowLeftToLine} size={15} className="text-text-primary" />
          </span>
          <span className="text-[14px] font-normal text-text-muted whitespace-nowrap">Sources ({count})</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-[331px] shrink-0 flex-col items-start gap-[18px] overflow-y-auto rounded-[12px] border border-white/10 bg-surface p-[12px]">
      <div className="flex w-full flex-col items-start gap-[12px]">
        <div className="flex h-[32px] w-full items-center justify-between rounded-[8px] px-[8px]">
          <div className="flex items-center gap-[8px]">
            <p className="text-[14px] font-medium text-text-muted whitespace-nowrap">Sources</p>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-0 rounded-[6px] hover:bg-white/[0.06]"
            >
              <span className="text-[14px] font-medium text-text-muted">{count}</span>
              <IconBox icon={ChevronLeft} size={18} className="text-text-muted" />
            </button>
          </div>
          <button
            type="button"
            aria-label="Show verified sources only"
            aria-pressed={verifiedOnly}
            onClick={() => setVerifiedOnly((v) => !v)}
            className="flex items-center justify-center rounded-[6px] hover:bg-white/[0.06]"
          >
            <IconBox icon={BadgeCheck} size={18} className={verifiedOnly ? 'text-[#4F8EF7]' : 'text-text-muted'} />
          </button>
        </div>
        <div className="flex w-full flex-wrap items-center gap-[6px]">
          {FILTER_TABS.map((tab) => {
            const isActive = filters.has(tab.key);
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => toggleFilter(tab.key)}
                className={`flex shrink-0 items-center gap-[6px] rounded-[6px] border bg-canvas px-[8px] py-[4px] text-[12px] font-normal whitespace-nowrap ${
                  isActive ? 'border-[#88cad8] text-[#88cad8]' : 'border-white/10 text-white hover:bg-white/[0.06]'
                }`}
              >
                <IconBox icon={tab.icon} size={12} style={{ color: tab.iconColor }} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="w-full px-[8px] text-[13px] font-normal text-text-muted">No sources in this category.</p>
      ) : (
        visible.map(({ card, idx }) => (
          <a
            key={`${card.source}-${idx}`}
            ref={(el) => {
              if (el) cardRefs.current.set(idx, el);
              else cardRefs.current.delete(idx);
            }}
            href="#"
            onClick={(e) => e.preventDefault()}
            className={`flex w-full flex-col items-start gap-[4px] rounded-[8px] p-[4px] transition-colors duration-500 hover:bg-white/[0.04] ${
              idx === highlightIndex ? 'bg-[rgba(63,126,139,0.25)] ring-1 ring-[#3F7E8B]' : ''
            }`}
          >
            <div className="flex items-center gap-[6px]">
              <span className="size-[16px] shrink-0 rounded-full bg-avatar" />
              <span className="text-[12px] font-normal text-text-secondary/65 whitespace-nowrap">{card.source}</span>
              {card.verified && <IconBox icon={BadgeCheck} size={12} className="text-[#4F8EF7]" />}
            </div>
            <p className="w-full text-[14px] font-normal text-text-secondary">{card.title}</p>
            <p className="w-full text-[12px] font-normal text-text-secondary/65">{card.snippet}</p>
          </a>
        ))
      )}
    </div>
  );
}
