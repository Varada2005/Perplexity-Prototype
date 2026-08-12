import Sidebar from '../../components/Sidebar';
import SessionTopBar from '../../components/SessionTopBar';
import ActiveComposer from '../../components/ActiveComposer';
import ParticleSphere from '../../components/ParticleSphere';
import { useMicLevel } from '../../hooks/useMicLevel';

type PplxVoiceProps = {
  onNew?: () => void;
  onStop?: () => void;
  sessionName?: string;
  onRenameSession?: (name: string) => void;
};

export default function PplxVoice({ onNew, onStop, sessionName, onRenameSession }: PplxVoiceProps) {
  const { level } = useMicLevel(true);

  return (
    <div className="flex size-full items-center bg-canvas">
      <Sidebar onNew={onNew} />
      <div className="flex h-full min-w-0 flex-1 flex-col items-start overflow-clip">
        <SessionTopBar sessionName={sessionName} onRenameSession={onRenameSession} />
        <div className="flex min-h-0 w-full flex-1 items-end justify-center overflow-clip p-[24px]">
          <div className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-[12px] overflow-clip">
            <p className="bg-gradient-to-r from-white/0 via-white via-50% to-white/0 bg-clip-text text-[32px] font-medium leading-normal text-transparent whitespace-nowrap">
              Listening
            </p>
            <div className="flex size-[224px] shrink-0 items-center justify-center overflow-hidden rounded-full">
              <ParticleSphere size={224} colorMix={Math.min(1, level * 1.4)} amplitude={level} />
            </div>
            <ActiveComposer
              query={<span className="text-text-muted">Speak now</span>}
              showMic
              rightIcon="square"
              rightIconDisabled={false}
              onRightIconClick={onStop}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
