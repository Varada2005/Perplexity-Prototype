import Sidebar from '../../components/Sidebar';
import TopBar from '../../components/TopBar';
import Composer, { type AttachMode } from '../../components/Composer';

type PplxHomeProps = {
  value: string;
  onChange: (value: string) => void;
  onVoiceClick: () => void;
  onMicClick?: () => void;
  onSubmit?: (value: string) => void;
  onFocus?: () => void;
  onPlusClick?: () => void;
  attachModes?: AttachMode[];
  onRemoveAttachMode?: (mode: AttachMode) => void;
  onNew?: () => void;
};

export default function PplxHome({
  value,
  onChange,
  onVoiceClick,
  onMicClick,
  onSubmit,
  onFocus,
  onPlusClick,
  attachModes,
  onRemoveAttachMode,
  onNew,
}: PplxHomeProps) {
  return (
    <div className="flex size-full items-center bg-canvas">
      <Sidebar onNew={onNew} />
      <div className="flex h-full min-w-0 flex-1 flex-col items-start overflow-clip">
        <TopBar />
        <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center overflow-clip pb-[72px]">
          <div className="flex w-full max-w-[700px] shrink-0 flex-col items-start justify-center gap-[24px]">
            <div className="flex flex-col items-start gap-[8px] px-[18px]">
              <p className="text-[14px] font-normal text-label-muted whitespace-nowrap">Search</p>
              <p className="text-[24px] font-normal text-text-primary whitespace-nowrap">What do you want to know?</p>
            </div>
            <Composer
              value={value}
              onChange={onChange}
              onVoiceClick={onVoiceClick}
              onMicClick={onMicClick}
              onSubmit={onSubmit}
              onFocus={onFocus}
              onPlusClick={onPlusClick}
              attachModes={attachModes}
              onRemoveAttachMode={onRemoveAttachMode}
            />
          </div>
          <div className="flex w-full items-center justify-center pt-[24px]">
            <button
              type="button"
              className="flex h-[32px] shrink-0 items-center gap-[6px] overflow-clip rounded-pill bg-white/[0.03] px-[14px] hover:bg-white/[0.06]"
            >
              <span className="text-[14px] font-normal text-white whitespace-nowrap">Free plan</span>
              <span className="size-[4px] shrink-0 rounded-full bg-white" />
              <span className="text-[14px] font-normal text-white whitespace-nowrap">Upgrade</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
