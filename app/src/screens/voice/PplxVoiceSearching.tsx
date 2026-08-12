import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import SessionTopBar from '../../components/SessionTopBar';
import ActiveComposer from '../../components/ActiveComposer';
import ParticleSphere from '../../components/ParticleSphere';

type PplxVoiceSearchingProps = {
  onNew?: () => void;
  held?: boolean;
  onContinue?: () => void;
  sessionName?: string;
  onRenameSession?: (name: string) => void;
};

const STATUS_WORDS = ['Listening', 'Understanding', 'Finding the latest updates'];
const STEP_MS = 1000;

export default function PplxVoiceSearching({ onNew, held = false, onContinue, sessionName, onRenameSession }: PplxVoiceSearchingProps) {
  const [pulse, setPulse] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    let raf: number;
    let t = 0;
    const loop = () => {
      t += 0.03;
      setPulse(0.5 + Math.sin(t) * 0.35 + Math.sin(t * 2.3) * 0.15);
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    setStatusIndex(0);
    const id = setInterval(() => {
      setStatusIndex((i) => Math.min(i + 1, STATUS_WORDS.length - 1));
    }, STEP_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex size-full items-center bg-canvas">
      <Sidebar onNew={onNew} />
      <div className="flex h-full min-w-0 flex-1 flex-col items-start overflow-clip">
        <SessionTopBar sessionName={sessionName} onRenameSession={onRenameSession} />
        <div className="flex min-h-0 w-full flex-1 items-end justify-center overflow-clip p-[24px]">
          <div className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-[12px] overflow-clip">
            <p className="bg-gradient-to-r from-white/0 via-white via-50% to-white/0 bg-clip-text text-[32px] font-medium leading-normal text-transparent whitespace-nowrap">
              {STATUS_WORDS[statusIndex]}
            </p>
            <div className="flex size-[353px] shrink-0 items-center justify-center overflow-hidden rounded-full">
              <ParticleSphere size={353} colorMix={1} amplitude={pulse} particleCount={520} />
            </div>
            <ActiveComposer
              query={<span className="text-text-muted">Give me the weather updates for the next 4 days</span>}
              showMic
              rightIcon="square"
              rightIconDisabled={false}
            />
          </div>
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
