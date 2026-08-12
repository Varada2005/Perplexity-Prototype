import { useState } from 'react';

export type OutlineSection = {
  id: string;
  label: string;
  subItems?: { id: string; label: string }[];
};

export type OutlineLink = { id: string; label: string };

type AnswerOutlineProps = {
  sections: OutlineSection[];
  /** extra jump targets shown below the section list, e.g. "Follow-Up Questions" */
  links?: OutlineLink[];
  activeId: string | null;
  onSelect: (id: string) => void;
  /** 0..1 — how far through the answer the reader has scrolled, drives the position bars */
  scrollProgress?: number;
};

const BAR_COUNT = 6;

/**
 * The thread-outline rail on the left of an answer view: a stack of position bars
 * that, on hover, expands into a real navigable list of the answer's sections.
 * Clicking a section (or a link like "Follow-Up Questions") jumps the reader there.
 */
export default function AnswerOutline({ sections, links = [], activeId, onSelect, scrollProgress = 0 }: AnswerOutlineProps) {
  const [hovering, setHovering] = useState(false);
  const activeBar = Math.min(BAR_COUNT - 1, Math.floor(scrollProgress * BAR_COUNT));

  return (
    <div className="relative flex h-full max-w-[80px] flex-1 flex-col items-start">
      <div
        className="relative flex h-[74px] w-[60px] cursor-pointer items-start"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        {/* Bars keep their real 35px width; the listening box above is wider (60px) so
            it physically overlaps where the popup starts (left-48) — otherwise the
            cursor crosses a dead gap between the bars and the popup, mouseleave fires
            mid-crossing, and the popup unmounts before the pointer ever reaches it. */}
        <div className="flex h-full w-[35px] shrink-0 flex-col items-start justify-between">
          {Array.from({ length: BAR_COUNT }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Jump to section ${i + 1}`}
              onClick={() => {
                const sectionIndex = Math.min(sections.length - 1, Math.floor((i / BAR_COUNT) * sections.length));
                const target = sections[sectionIndex];
                if (target) onSelect(target.id);
              }}
              className="flex h-[12px] w-full shrink-0 cursor-pointer items-center rounded-[20px] bg-transparent p-0"
            >
              <span className={`block h-[2px] w-full rounded-[20px] transition-colors ${i === activeBar ? 'bg-white' : 'bg-white/20'}`} />
            </button>
          ))}
        </div>

      {hovering && (
        <div className="absolute left-[48px] top-0 z-10 flex w-[220px] flex-col items-start gap-[6px] overflow-clip rounded-[12px] border border-white/10 bg-surface p-[10px]">
          {sections.map((section) => {
            const isActive = section.id === activeId;
            return (
              <div key={section.id} className="flex w-full flex-col items-start gap-[6px]">
                <button
                  type="button"
                  onClick={() => onSelect(section.id)}
                  className={`w-full rounded-[8px] px-[12px] py-[6px] text-start text-[13px] font-medium transition-colors ${
                    isActive ? 'bg-[rgba(63,126,139,0.2)] text-white' : 'text-text-muted hover:text-white'
                  }`}
                >
                  {section.label}
                </button>
                {isActive && section.subItems && section.subItems.length > 0 && (
                  <div className="flex w-full items-center px-[8px]">
                    <div className="flex w-full flex-col items-start gap-[8px] border-l border-white/10 px-[10px]">
                      {section.subItems.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => onSelect(sub.id)}
                          className="w-full text-start text-[12px] text-text-muted hover:text-white"
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {links.length > 0 && (
            <div className="flex w-full flex-col items-start gap-[4px] border-t border-white/10 pt-[6px]">
              {links.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onSelect(link.id)}
                  className="w-full rounded-[8px] px-[12px] py-[4px] text-start text-[12px] text-text-muted hover:text-white"
                >
                  {link.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
