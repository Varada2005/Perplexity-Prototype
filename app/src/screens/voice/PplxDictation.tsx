import Sidebar from '../../components/Sidebar';
import SessionTopBar from '../../components/SessionTopBar';
import ActiveComposer from '../../components/ActiveComposer';

type PplxDictationProps = {
  onNew?: () => void;
  held?: boolean;
  onContinue?: () => void;
  sessionName?: string;
  onRenameSession?: (name: string) => void;
};

export default function PplxDictation({ onNew, held = false, onContinue, sessionName, onRenameSession }: PplxDictationProps) {
  return (
    <div className="flex size-full items-center bg-canvas">
      <Sidebar onNew={onNew} />
      <div className="flex h-full min-w-0 flex-1 flex-col items-start overflow-clip">
        <SessionTopBar sessionName={sessionName} onRenameSession={onRenameSession} />
        <div className="relative flex min-h-0 w-full flex-1 items-end justify-center gap-[56px] overflow-clip p-[24px]">
          <div className="pointer-events-none absolute bottom-[123px] left-1/2 h-[88px] w-[670px] -translate-x-1/2 rounded-full bg-white/[0.06] blur-2xl" />
          <ActiveComposer
            query={<span className="text-text-muted">Give me the weather updates for the next 4 days</span>}
            showMic={false}
            rightIcon="send"
            rightIconDisabled
          />
        </div>
      </div>
      {held && (
        <button
          type="button"
          onClick={onContinue}
          className="fixed bottom-6 right-6 z-50 rounded-pill bg-text-primary px-[16px] py-[10px] text-[14px] font-normal text-canvas"
        >
          Continue
        </button>
      )}
    </div>
  );
}
