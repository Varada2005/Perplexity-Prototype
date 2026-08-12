import Sidebar from '../../components/Sidebar';
import SessionTopBar from '../../components/SessionTopBar';
import ActiveComposer from '../../components/ActiveComposer';

type PplxDictationConfirmationProps = {
  onNew?: () => void;
  onSubmit?: () => void;
  sessionName?: string;
  onRenameSession?: (name: string) => void;
};

export default function PplxDictationConfirmation({ onNew, onSubmit, sessionName, onRenameSession }: PplxDictationConfirmationProps) {
  return (
    <div className="flex size-full items-center bg-canvas">
      <Sidebar onNew={onNew} />
      <div className="flex h-full min-w-0 flex-1 flex-col items-start overflow-clip">
        <SessionTopBar sessionName={sessionName} onRenameSession={onRenameSession} />
        <div className="relative flex min-h-0 w-full flex-1 items-end justify-center overflow-clip p-[24px]">
          <ActiveComposer
            query={<span className="text-text-primary">Give me the weather updates for the next 4 days</span>}
            showMic={false}
            rightIcon="send"
            rightIconDisabled={false}
            onRightIconClick={onSubmit}
            showSpinner={false}
          />
        </div>
      </div>
    </div>
  );
}
