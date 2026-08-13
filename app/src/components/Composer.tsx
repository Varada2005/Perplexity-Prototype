import { useState } from 'react';
import { Plus, Search, ChevronDown, Monitor, Mic, AudioLines } from 'lucide-react';
import IconBox from './IconBox';

type Mode = 'search' | 'computer';
export type AttachMode = 'web' | 'research';

const ATTACH_MODE_LABELS: Record<AttachMode, string> = {
  web: 'Web search',
  research: 'Research',
};

type ComposerProps = {
  value?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
  onVoiceClick?: () => void;
  onMicClick?: () => void;
  onSubmit?: (value: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onPlusClick?: () => void;
  plusActive?: boolean;
  /** Uncontrolled by default (defaults to "search"); pass both to control it from a parent. */
  mode?: Mode;
  onModeChange?: (mode: Mode) => void;
  /** Chips shown inline at the start of the input, in insertion order (e.g. "Web search"). */
  attachModes?: AttachMode[];
  onRemoveAttachMode?: (mode: AttachMode) => void;
};

export default function Composer({
  value = '',
  placeholder = 'Ask anything…',
  onChange,
  onVoiceClick,
  onMicClick,
  onSubmit,
  onFocus,
  onBlur,
  onPlusClick,
  plusActive = false,
  mode: controlledMode,
  onModeChange,
  attachModes = [],
  onRemoveAttachMode,
}: ComposerProps) {
  const [micHovered, setMicHovered] = useState(false);
  const [uncontrolledMode, setUncontrolledMode] = useState<Mode>('search');
  const mode = controlledMode ?? uncontrolledMode;
  const setMode = (next: Mode) => {
    setUncontrolledMode(next);
    onModeChange?.(next);
  };
  return (
    <div className="flex w-full max-w-[700px] shrink-0 flex-col items-start gap-[31px] overflow-clip rounded-composer border border-white/10 bg-surface px-[16px] pb-[12px] pt-[16px]">
      <div className="flex w-full flex-wrap items-center gap-[8px]">
        {attachModes.map((mode) => (
          <span
            key={mode}
            className="flex shrink-0 items-center justify-center rounded-pill border-[0.5px] border-[#3f7e8b] bg-[#262a2d] px-[6px] py-[4px] text-[16px] font-normal text-[#3f7e8b] whitespace-nowrap"
          >
            {ATTACH_MODE_LABELS[mode]}
          </span>
        ))}
        <input
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && value.trim()) onSubmit?.(value);
            else if (e.key === 'Backspace' && value === '' && attachModes.length > 0) {
              onRemoveAttachMode?.(attachModes[attachModes.length - 1]);
            }
          }}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={attachModes.length > 0 ? '' : placeholder}
          className="min-w-[120px] flex-1 bg-transparent text-[16px] font-normal text-text-primary placeholder:text-text-muted outline-none"
        />
      </div>
      <div className="flex w-full items-center justify-between">
        <div className="flex shrink-0 items-center gap-[8px] overflow-clip">
          <button
            type="button"
            aria-label="Add attachment"
            onClick={onPlusClick}
            className={`flex size-[24px] shrink-0 items-center justify-center rounded-pill ${plusActive ? 'bg-overlay-subtle' : ''}`}
          >
            <IconBox icon={Plus} size={24} className="text-text-primary" />
          </button>
          <div className="flex h-[36px] shrink-0 items-center gap-[4px] rounded-pill bg-overlay-subtle">
            <button
              type="button"
              aria-pressed={mode === 'search'}
              onClick={() => setMode('search')}
              className={`flex h-full shrink-0 items-center overflow-clip rounded-pill border px-[12px] py-[8px] transition-colors duration-200 ease-in-out ${
                mode === 'search' ? 'border-[#2f302f] bg-canvas' : 'border-transparent'
              }`}
            >
              <IconBox icon={Search} size={18} className="mr-[6px] text-text-primary" />
              <span className="text-[14px] font-normal text-text-primary whitespace-nowrap">Search</span>
              <div
                className={`overflow-hidden transition-all duration-200 ease-in-out ${
                  mode === 'search' ? 'ml-[6px] w-[24px] opacity-100' : 'ml-0 w-0 opacity-0'
                }`}
              >
                <IconBox icon={ChevronDown} size={24} className="text-text-primary" />
              </div>
            </button>
            <button
              type="button"
              aria-pressed={mode === 'computer'}
              onClick={() => setMode('computer')}
              className={`flex h-full shrink-0 items-center overflow-clip rounded-pill border px-[12px] py-[8px] transition-colors duration-200 ease-in-out ${
                mode === 'computer' ? 'border-[#2f302f] bg-canvas' : 'border-transparent'
              }`}
            >
              <IconBox icon={Monitor} size={18} className="mr-[6px] text-text-primary" />
              <span className="text-[14px] font-normal text-text-primary whitespace-nowrap">Computer</span>
              <div
                className={`overflow-hidden transition-all duration-200 ease-in-out ${
                  mode === 'computer' ? 'ml-[6px] w-[24px] opacity-100' : 'ml-0 w-0 opacity-0'
                }`}
              >
                <IconBox icon={ChevronDown} size={24} className="text-text-primary" />
              </div>
            </button>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-[18px] self-stretch">
          <div className="flex shrink-0 items-center gap-[4px] overflow-clip">
            <span className="text-[14px] font-normal text-text-muted whitespace-nowrap">Model</span>
            <IconBox icon={ChevronDown} size={18} className="text-text-muted" />
          </div>
          <div
            className="relative flex shrink-0 items-center justify-center"
            onMouseEnter={() => setMicHovered(true)}
            onMouseLeave={() => setMicHovered(false)}
          >
            {micHovered && (
              <div className="pointer-events-none absolute bottom-full left-1/2 mb-[6px] -translate-x-1/2 whitespace-nowrap rounded-[3px] bg-canvas px-[6px] py-[3px] text-[12px] font-normal text-white">
                Dictation
              </div>
            )}
            <button type="button" aria-label="Dictate" onClick={onMicClick} className="flex shrink-0 items-center justify-center rounded-pill hover:opacity-80">
              <IconBox icon={Mic} size={18} className="text-text-primary" />
            </button>
          </div>
          <button
            type="button"
            aria-label="Start voice chat"
            onClick={onVoiceClick}
            className="flex h-full shrink-0 items-center gap-[10px] rounded-[10px] bg-text-primary px-[10px] py-[10px]"
          >
            <IconBox icon={AudioLines} size={16} className="text-canvas" />
            <span className="text-[14px] font-medium text-canvas whitespace-nowrap">Voice Chat</span>
          </button>
        </div>
      </div>
    </div>
  );
}
