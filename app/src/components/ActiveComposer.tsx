import type { ReactNode } from 'react';
import { Plus, Search, ChevronDown, Monitor, Mic, ArrowUp, Square, AudioLines } from 'lucide-react';
import IconBox from './IconBox';

type ActiveComposerProps = {
  query: ReactNode;
  showMic?: boolean;
  rightIcon?: 'send' | 'square';
  rightIconDisabled?: boolean;
  onRightIconClick?: () => void;
  showSpinner?: boolean;
  /** When set, renders a real editable input instead of the static `query` display. */
  editableValue?: string;
  onEditableChange?: (value: string) => void;
  placeholder?: string;
  /** Shows a "start voice chat" button that switches this existing chat into the voice flow. */
  onVoiceClick?: () => void;
  /** Dulls and disables the voice button — this chat is already in an active voice turn. */
  voiceActive?: boolean;
};

// Illustrative Basic-plan usage level (0-100) — the ring next to the query line fills up
// as it's consumed, it isn't a loading spinner.
const USAGE_PERCENT = 40;

/**
 * Post-query composer variant: elevated 2px-highlighted border, a query/status
 * line above the row, and a right-hand action button that can show either a
 * send arrow (dictation submit) or a stop square (voice recording control).
 * Not in CONVENTIONS' shared list — built per its guidance to make a small
 * variant instead of editing the idle `Composer` for highlighted post-query states.
 */
export default function ActiveComposer({
  query,
  showMic = false,
  rightIcon = 'send',
  rightIconDisabled = false,
  onRightIconClick,
  showSpinner = true,
  editableValue,
  onEditableChange,
  placeholder = 'Ask anything',
  onVoiceClick,
  voiceActive = false,
}: ActiveComposerProps) {
  const isEditable = editableValue !== undefined;
  return (
    <div className="flex w-full max-w-[700px] shrink-0 flex-col items-start gap-[31px] overflow-clip rounded-composer border-b-2 border-l-2 border-t-2 border-white/10 bg-surface px-[16px] pb-[12px] pt-[16px]">
      <div className="flex w-full items-center justify-between">
        {isEditable ? (
          <input
            value={editableValue}
            onChange={(e) => onEditableChange?.(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-transparent text-[16px] font-normal text-text-primary placeholder:text-text-muted outline-none"
          />
        ) : (
          <div className="text-[16px] font-normal whitespace-nowrap">{query}</div>
        )}
        {showSpinner && (
          <div
            aria-label="Usage limit"
            className="relative flex size-[24px] shrink-0 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(#3F7E8B ${USAGE_PERCENT * 3.6}deg, rgba(255,255,255,0.14) 0deg)`,
            }}
          >
            <div className="size-[16px] rounded-full bg-surface" />
          </div>
        )}
      </div>
      <div className="flex w-full items-center justify-between overflow-clip">
        <div className="flex shrink-0 items-center gap-[8px] overflow-clip">
          <IconBox icon={Plus} size={24} className="text-text-primary" />
          <div className="flex h-[36px] shrink-0 items-center gap-[4px] rounded-pill bg-overlay-subtle">
            <div className="flex h-full shrink-0 items-center gap-[6px] overflow-clip rounded-pill border border-[#2f302f] bg-canvas px-[12px] py-[8px]">
              <IconBox icon={Search} size={18} className="text-text-primary" />
              <span className="text-[14px] font-normal text-text-primary whitespace-nowrap">Search</span>
              <IconBox icon={ChevronDown} size={24} className="text-text-primary" />
            </div>
            <div className="flex h-full shrink-0 items-center gap-[6px] overflow-clip rounded-pill px-[12px] py-[8px]">
              <IconBox icon={Monitor} size={18} className="text-text-primary" />
              <span className="text-[14px] font-normal text-text-primary whitespace-nowrap">Computer</span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-[18px] self-stretch overflow-clip">
          <div className="flex shrink-0 items-center gap-[4px] overflow-clip">
            <span className="text-[14px] font-normal text-text-muted whitespace-nowrap">Model</span>
            <IconBox icon={ChevronDown} size={18} className="text-text-muted" />
          </div>
          {showMic && <IconBox icon={Mic} size={18} className="text-text-primary" />}
          {rightIconDisabled && onVoiceClick ? (
            <button
              type="button"
              aria-label="Start voice chat"
              disabled={voiceActive}
              onClick={voiceActive ? undefined : onVoiceClick}
              className={`flex h-full shrink-0 items-center justify-center rounded-pill bg-text-primary p-[10px] ${
                voiceActive ? 'opacity-50' : ''
              }`}
            >
              <IconBox icon={AudioLines} size={16} className="text-canvas" />
            </button>
          ) : (
            <button
              type="button"
              aria-label={rightIcon === 'square' ? 'Stop' : 'Send'}
              disabled={rightIconDisabled}
              onClick={onRightIconClick}
              className={`flex h-full shrink-0 items-center justify-center rounded-pill bg-text-primary p-[10px] ${
                rightIconDisabled ? 'opacity-50' : ''
              }`}
            >
              <IconBox icon={rightIcon === 'square' ? Square : ArrowUp} size={24} className="text-canvas" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
