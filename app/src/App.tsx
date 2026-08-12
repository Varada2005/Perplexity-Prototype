import { useEffect, useRef, useState } from 'react';
import PplxHome from './screens/voice/PplxHome';
import PplxDictation from './screens/voice/PplxDictation';
import PplxDictationConfirmation from './screens/voice/PplxDictationConfirmation';
import PplxVoice from './screens/voice/PplxVoice';
import PplxVoiceSearching from './screens/voice/PplxVoiceSearching';
import PplxVoiceResponse from './screens/voice/PplxVoiceResponse';
import PplxVoiceFollowup from './screens/voice/PplxVoiceFollowup';
import PplxHomepageSearchmode from './screens/homepage/PplxHomepageSearchmode';
import AnswerScreenShell from './screens/websearch/AnswerScreenShell';
import type { AttachMode } from './components/Composer';

type Step =
  | 'home'
  | 'searchmode'
  | 'dictation'
  | 'dictationConfirmation'
  | 'answer'
  | 'voice'
  | 'voiceSearching'
  | 'voiceResponse'
  | 'voiceFollowup';

const AUTO_ADVANCE_MS = 1700;
const SEARCHING_DURATION_MS = 3000;
const LISTENING_DURATION_MS = 3000;

export default function App() {
  const [step, setStep] = useState<Step>('home');
  const [homeValue, setHomeValue] = useState('');
  const [attachModes, setAttachModes] = useState<AttachMode[]>([]);
  const [sessionName, setSessionName] = useState('Session Name');
  const timerRef = useRef<number | undefined>(undefined);

  const toggleAttachMode = (mode: AttachMode) => {
    setAttachModes((prev) => (prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]));
  };

  const held =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('holdSearching') === '1';

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  useEffect(() => {
    window.clearTimeout(timerRef.current);
    if (held) return;
    if (step === 'dictation') {
      timerRef.current = window.setTimeout(() => setStep('dictationConfirmation'), AUTO_ADVANCE_MS);
    } else if (step === 'dictationConfirmation') {
      timerRef.current = window.setTimeout(() => setStep('answer'), AUTO_ADVANCE_MS);
    } else if (step === 'voiceSearching') {
      timerRef.current = window.setTimeout(() => setStep('voiceResponse'), SEARCHING_DURATION_MS);
    } else if (step === 'voice') {
      // Listening screen holds for 3 seconds, then jumps straight to the response —
      // skips the searching screen entirely rather than chaining through it.
      timerRef.current = window.setTimeout(() => setStep('voiceResponse'), LISTENING_DURATION_MS);
    }
    return () => window.clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, held]);

  const reset = () => {
    window.clearTimeout(timerRef.current);
    setHomeValue('');
    setAttachModes([]);
    setSessionName('Session Name');
    setStep('home');
  };

  switch (step) {
    case 'home':
      return (
        <PplxHome
          value={homeValue}
          onChange={setHomeValue}
          onVoiceClick={() => setStep('voice')}
          onMicClick={() => setStep('dictation')}
          onSubmit={() => setStep('answer')}
          onPlusClick={() => setStep('searchmode')}
          attachModes={attachModes}
          onRemoveAttachMode={toggleAttachMode}
          onNew={reset}
        />
      );

    case 'searchmode':
      return (
        <PplxHomepageSearchmode
          value={homeValue}
          onChange={setHomeValue}
          onVoiceClick={() => setStep('voice')}
          onMicClick={() => setStep('dictation')}
          onSubmit={() => setStep('answer')}
          onClose={() => setStep('home')}
          onAttachAction={() => setStep('home')}
          attachModes={attachModes}
          onToggleMode={toggleAttachMode}
          onNew={reset}
        />
      );

    case 'dictation':
      return (
        <PplxDictation
          onNew={reset}
          held={held}
          onContinue={() => setStep('dictationConfirmation')}
          sessionName={sessionName}
          onRenameSession={setSessionName}
        />
      );

    case 'dictationConfirmation':
      return (
        <PplxDictationConfirmation
          onNew={reset}
          onSubmit={() => setStep('answer')}
          sessionName={sessionName}
          onRenameSession={setSessionName}
        />
      );

    case 'answer':
      return <AnswerScreenShell onNew={reset} sessionName={sessionName} onRenameSession={setSessionName} />;

    case 'voice':
      return (
        <PplxVoice
          onNew={reset}
          onStop={() => setStep('voiceSearching')}
          sessionName={sessionName}
          onRenameSession={setSessionName}
        />
      );

    case 'voiceSearching':
      return (
        <PplxVoiceSearching
          onNew={reset}
          held={held}
          onContinue={() => setStep('voiceResponse')}
          sessionName={sessionName}
          onRenameSession={setSessionName}
        />
      );

    case 'voiceResponse':
      return (
        <PplxVoiceResponse
          onNew={reset}
          onInterrupt={() => setStep('voiceFollowup')}
          sessionName={sessionName}
          onRenameSession={setSessionName}
        />
      );

    case 'voiceFollowup':
      return <PplxVoiceFollowup onNew={reset} sessionName={sessionName} onRenameSession={setSessionName} />;

    default:
      return null;
  }
}
