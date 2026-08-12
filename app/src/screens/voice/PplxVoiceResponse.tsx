import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Speech } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import SessionTopBar from '../../components/SessionTopBar';
import ActiveComposer from '../../components/ActiveComposer';
import IconBox from '../../components/IconBox';
import Waveform from '../../components/Waveform';
import NarratedAudio from '../../components/NarratedAudio';
import NarratedText from '../../components/NarratedText';
import AnswerOutline, { type OutlineSection } from '../../components/AnswerOutline';
import SourcesPanel, { type SourceCard } from '../../components/SourcesPanel';
import TextSelectionToolbar from '../../components/TextSelectionToolbar';

type PplxVoiceResponseProps = {
  onNew?: () => void;
  onInterrupt?: () => void;
  sessionName?: string;
  onRenameSession?: (name: string) => void;
};

const VOICE_QUERY_TEXT = 'What is the process to make my passport in india as a first timer.';

const PASSPORT_VOICE_TEXT =
  "Sure, here's how to get your first passport. It's all done through the Passport Seva website, so you won't need to visit anywhere until near the end. " +
  'First, create an account and choose "Apply for Fresh Passport." Fill in your details carefully, small mistakes here cause most delays. ' +
  'Then upload your documents and pay online, twenty-five hundred rupees normally, or five thousand for urgent Tatkal processing. You mostly just need one ID now, like Aadhaar or PAN. ' +
  'Next, book an appointment at your nearest Passport Seva Kendra. Slots fill up fast, so grab one early. ' +
  "On the day, arrive a bit early with your originals. They'll verify your documents, take your photo and fingerprints, and that's usually your only visit. " +
  "Police verification happens after that, and for a first passport it's mostly digital now, so it's quicker than before. " +
  'Once cleared, your passport gets printed and mailed to you, seven to fourteen working days normally, or one to three with Tatkal. ' +
  "And it's valid for ten years if you're an adult, or until eighteen if you're a minor.";

const PASSPORT_AUDIO_SRC = '/audio/voicechat_audio.mp3';

// No recorded clip for this one yet — holding spacebar 3s+ while the passport answer is
// narrating interrupts it and narrates this instead, via the fixed-timer NarratedText.
const TATKAL_QUERY_TEXT = 'How is Tatkal different from normal processing, and when is it worth the extra cost?';
const TATKAL_VOICE_TEXT =
  "Tatkal basically buys you speed. Normal processing takes seven to fourteen working days, Tatkal gets you a passport in one to three. The fee's higher too, five thousand rupees instead of twenty-five hundred. " +
  "The good news is it's simpler than it used to be, you don't need a gazetted officer's recommendation anymore. Just your Aadhaar, PAN, and voter ID, and you're eligible. " +
  "It's worth it if you've got travel booked soon, or you're applying for a visa with a tight deadline. But if you've got a few weeks to spare, normal processing gets you the same passport for less, so there's no real reason to pay extra just for the sake of it.";

const sections: OutlineSection[] = [{ id: 'passport-answer', label: 'Passport Process' }];

const sourceCards: SourceCard[] = [
  {
    source: 'passportindia.gov.in',
    title: 'Passport Seva Portal',
    snippet: 'Official Government of India application portal.',
    category: 'websites',
    verified: true,
  },
  {
    source: 'mea.gov.in',
    title: 'Consular, Passport & Visa Division',
    snippet: 'Ministry of External Affairs official site.',
    category: 'websites',
    verified: true,
  },
  {
    source: 'journals.sagepub.com',
    title: 'Service Experience at Passport Seva Kendra',
    snippet: 'Published in Vikalpa: The Journal for Decision Makers (SAGE).',
    category: 'research',
    verified: true,
  },
];

export default function PplxVoiceResponse({ onNew, onInterrupt, sessionName, onRenameSession }: PplxVoiceResponseProps) {
  // 'narrating' = AI reading the answer aloud, mic muted, hold spacebar to talk (pauses narration).
  // 'listening' = narration finished — mic is live, user can talk anytime, no hold needed.
  const [phase, setPhase] = useState<'narrating' | 'listening'>('narrating');
  const [spaceHeld, setSpaceHeld] = useState(false);
  // 0 = the recorded passport answer is showing, 1 = interrupted by a 3s spacebar hold
  // and now narrating the Tatkal follow-up instead.
  const [stage, setStage] = useState<0 | 1>(0);
  const spaceTimerRef = useRef<number | undefined>(undefined);
  const [sourcesOpen, setSourcesOpen] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState('passport-answer');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [followUpValue, setFollowUpValue] = useState<string | null>(null);
  const [highlightedSourceIndex, setHighlightedSourceIndex] = useState<number | null>(null);
  const highlightTimerRef = useRef<number | undefined>(undefined);

  const handleFollowUp = (text: string) => setFollowUpValue(text);
  const handleCheckSources = () => {
    setSourcesOpen(true);
    window.clearTimeout(highlightTimerRef.current);
    setHighlightedSourceIndex(0);
    highlightTimerRef.current = window.setTimeout(() => setHighlightedSourceIndex(null), 2500);
  };

  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef(new Map<string, HTMLElement>());
  const registerSection = (id: string) => (el: HTMLElement | null) => {
    if (el) sectionRefs.current.set(id, el);
    else sectionRefs.current.delete(id);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      e.preventDefault();
      setSpaceHeld(true);
      window.clearTimeout(spaceTimerRef.current);
      spaceTimerRef.current = window.setTimeout(() => {
        setStage((s) => (s === 0 ? 1 : s));
        setPhase('narrating');
      }, 3000);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      setSpaceHeld(false);
      window.clearTimeout(spaceTimerRef.current);
    };
    // Bound to both window and document (capture phase too) — belt-and-suspenders so the
    // hold still registers no matter which element in the page currently has DOM focus.
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('keyup', onKeyUp, true);
    const onBlur = () => setSpaceHeld(false);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const speaking = phase === 'listening' || spaceHeld;
  // Once interrupted (stage 1), the recorded clip stays stopped for good — it never resumes.
  const narrationPaused = stage === 1 || (phase === 'narrating' && spaceHeld && stage === 0);
  const tatkalPaused = phase === 'narrating' && spaceHeld && stage === 1;

  const scrollToId = (id: string) => {
    const container = scrollRef.current;
    const target = sectionRefs.current.get(id);
    if (!container || !target) return;
    const top = target.offsetTop - container.offsetTop;
    container.scrollTo({ top: Math.max(0, top - 12), behavior: 'smooth' });
    setActiveSectionId(id);
  };

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const max = container.scrollHeight - container.clientHeight;
    setScrollProgress(max > 0 ? container.scrollTop / max : 0);

    let current = sections[0].id;
    for (const section of sections) {
      const el = sectionRefs.current.get(section.id);
      if (!el) continue;
      const top = el.offsetTop - container.offsetTop;
      if (container.scrollTop >= top - 24) current = section.id;
    }
    setActiveSectionId(current);
  };

  return (
    <div className="flex size-full items-center bg-canvas">
      <TextSelectionToolbar containerRef={scrollRef} onFollowUp={handleFollowUp} onCheckSources={handleCheckSources} />
      <Sidebar onNew={onNew} />
      <div className="flex h-full min-w-0 flex-1 flex-col items-start overflow-clip">
        <SessionTopBar sessionName={sessionName} onRenameSession={onRenameSession} tabs={['answer', 'images']} activeTab="answer" />
        <div className="relative flex min-h-0 w-full flex-1 items-stretch gap-[56px] overflow-clip p-[24px]">
          <AnswerOutline
            sections={sections}
            activeId={activeSectionId}
            onSelect={scrollToId}
            scrollProgress={scrollProgress}
          />

          <div className="flex h-full min-w-0 flex-1 max-w-[820px] flex-col items-center gap-[12px] overflow-clip">
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex min-h-0 w-full flex-1 flex-col items-end justify-end gap-[10px] overflow-y-auto pb-[18px]"
            >
              <div className="flex w-full items-center justify-end">
                <div className="flex shrink-0 items-center justify-center rounded-[12px] bg-overlay-subtle px-[12px] py-[10px]">
                  <p className="w-[312px] text-[14px] font-normal text-text-primary">{VOICE_QUERY_TEXT}</p>
                </div>
              </div>

              <div className="flex w-full flex-col items-start gap-[16px]">
                <div className="flex shrink-0 items-center gap-[12px] overflow-clip rounded-nav">
                  <span className="text-[14px] font-medium text-text-muted whitespace-nowrap">Completed 3 steps</span>
                  <IconBox icon={ChevronRight} size={18} className="text-text-muted" />
                </div>

                <div id="passport-answer" ref={registerSection('passport-answer')} className="flex w-full flex-col items-start font-serif not-italic text-text-primary">
                  <p className="w-full text-[17px] font-bold">Getting your first Indian passport</p>
                  <NarratedAudio
                    text={PASSPORT_VOICE_TEXT}
                    src={PASSPORT_AUDIO_SRC}
                    paused={narrationPaused}
                    onComplete={() => setPhase('listening')}
                    className="w-full text-[14px]"
                  />
                </div>
              </div>

              {stage === 1 && (
                <>
                  <div className="flex w-full items-center justify-end">
                    <div className="flex shrink-0 items-center justify-center rounded-[12px] bg-overlay-subtle px-[12px] py-[10px]">
                      <p className="w-[312px] text-[14px] font-normal text-text-primary">{TATKAL_QUERY_TEXT}</p>
                    </div>
                  </div>
                  <div className="flex w-full flex-col items-start font-serif not-italic text-text-primary">
                    <p className="w-full text-[17px] font-bold">Tatkal vs. normal processing</p>
                    <NarratedText
                      text={TATKAL_VOICE_TEXT}
                      paused={tatkalPaused}
                      onComplete={() => setPhase('listening')}
                      className="w-full text-[14px]"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="relative flex h-[88px] w-full shrink-0 items-center justify-center">
              <Waveform speaker={speaking ? 'user' : 'ai'} height={88} />
              <div
                className={`absolute flex shrink-0 items-center gap-[6px] overflow-clip rounded-nav border bg-canvas px-[10px] py-[6px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] transition-colors duration-300 ${
                  speaking ? 'border-[#88cad8]' : 'border-white/10'
                }`}
              >
                <IconBox icon={Speech} size={18} className={speaking ? 'text-[#88cad8]' : 'text-text-primary'} />
                <span className={`text-[14px] font-normal whitespace-nowrap ${speaking ? 'text-[#88cad8]' : 'text-text-primary'}`}>
                  {speaking ? 'You are speaking now' : 'Press and hold "spacebar" to talk'}
                </span>
              </div>
            </div>

            <ActiveComposer
              query={<span className="text-text-muted">Ask anything</span>}
              showMic
              rightIcon="square"
              rightIconDisabled={followUpValue == null && phase === 'narrating'}
              onRightIconClick={phase === 'listening' ? onInterrupt : undefined}
              editableValue={followUpValue ?? undefined}
              onEditableChange={setFollowUpValue}
            />
          </div>

          <SourcesPanel
            cards={sourceCards}
            totalCount={sourceCards.length}
            open={sourcesOpen}
            onOpenChange={setSourcesOpen}
            highlightIndex={highlightedSourceIndex}
          />
        </div>
      </div>
    </div>
  );
}
