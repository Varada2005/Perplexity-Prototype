import { useEffect, useMemo, useRef, useState } from 'react';
import { MessageSquare, Copy, Repeat, ThumbsDown, ThumbsUp, MoreVertical, CornerDownRight, Speech } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import SessionTopBar from '../../components/SessionTopBar';
import ActiveComposer from '../../components/ActiveComposer';
import IconBox from '../../components/IconBox';
import AnswerOutline, { type OutlineSection } from '../../components/AnswerOutline';
import SourcesPanel, { type SourceCard } from '../../components/SourcesPanel';
import TextSelectionToolbar from '../../components/TextSelectionToolbar';
import Waveform from '../../components/Waveform';
import NarratedText from '../../components/NarratedText';
import NarratedAudio from '../../components/NarratedAudio';

type AnswerScreenShellProps = {
  onNew?: () => void;
  sessionName?: string;
  onRenameSession?: (name: string) => void;
};

const followUps = [
  "What documents count as valid address proof if I've recently moved?",
  'How is Tatkal different from normal processing, and when is it worth the extra cost?',
  'What happens if my police verification takes longer than expected?',
  "Can I apply if I don't have Aadhaar?",
  'How do I track my application status after submitting it?',
];

// Order deliberately interleaved across categories (not grouped) — filters still work
// correctly off `category`, this just mirrors a realistic mixed results list.
const sourceCards: SourceCard[] = [
  {
    source: 'passportindia.gov.in',
    title: 'Passport Seva Portal',
    snippet: 'Official Government of India application portal.',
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
  {
    source: 'teamblind.com',
    title: 'Indian passport renewal unable to process',
    snippet: 'Anonymous forum thread on Tatkal document issues.',
    category: 'community',
  },
  {
    source: 'mea.gov.in',
    title: 'Consular, Passport & Visa Division',
    snippet: 'Ministry of External Affairs official site.',
    category: 'websites',
    verified: true,
  },
  {
    source: 'researchgate.net',
    title: 'Passport Seva Project – Taking E-Governance to the Doorstep of Citizens',
    snippet: 'AIMA Journal of Management & Research, 2016.',
    category: 'research',
    verified: true,
  },
  {
    source: 'india.com',
    title: 'How to apply for a passport in India in 2026',
    snippet: 'General how-to guide covering the passport application steps.',
    category: 'websites',
  },
  {
    source: 'tcs.com',
    title: 'Passport Seva case study',
    snippet: 'TCS is the official implementing partner under the government contract, a primary source, though written for their own marketing.',
    category: 'websites',
    verified: true,
  },
  {
    source: 'teamblind.com',
    title: 'Tatkal Indian passport reissue in USA',
    snippet: 'Anonymous forum thread on change-of-appearance affidavits.',
    category: 'community',
  },
  {
    source: 'jetir.org',
    title: 'The Case of Passport Seva Project',
    snippet: 'Academic journal case study on the PPP rollout.',
    category: 'research',
    verified: true,
  },
  {
    source: 'indianeagle.com',
    title: "India's Passport New Rules 2026",
    snippet: 'Travel agency blog.',
    category: 'websites',
  },
  {
    source: 'adityabirlacapital.com',
    title: 'Passport Application Process in India (2026)',
    snippet: 'Financial services company blog.',
    category: 'websites',
  },
  {
    source: 'makemytrip.com/blog',
    title: 'Passport application blog comments',
    snippet: 'Reader Q&A attached to a travel blog post, mixed editorial and unmoderated user comments.',
    category: 'community',
  },
  {
    source: 'bajajfinserv.in',
    title: 'How to Apply for Passport: Step-by-Step Guide',
    snippet: 'Financial services company blog.',
    category: 'websites',
  },
  {
    source: 'stashfin.com',
    title: 'Indian Passport Guide 2026',
    snippet: 'Fintech company blog.',
    category: 'websites',
  },
];

type Section = OutlineSection & { render: () => React.ReactNode };

type SuggestionButton = { text: string; label: string };
type ConversationTurn = {
  id: number;
  query: string;
  response: string;
  suggestions: SuggestionButton[];
  /** when set, this turn's narration is paced by the real audio clip instead of a fixed timer */
  audioSrc?: string;
};

// Labels for the follow-up action button — randomized per suggestion, not always "Suggest".
const SUGGEST_LABELS = ['Suggest', 'Answer', 'Simplify', 'Elaborate'];

// Canned "generated" answers a Suggest click cycles through — round-robin, not random,
// so a moderated test session stays reproducible run to run.
const GENERATED_RESPONSES = [
  "Based on similar cases, this pattern is common when stress and dehydration overlap — try tracking your water intake for a few days alongside how the sensation changes.",
  "A few people with the same symptoms found relief by cutting back on caffeine and adding a humidifier at night. It's worth trying for about a week to see if it helps.",
  'This kind of sensation often clears up on its own within two weeks. If it lingers past that, it\'s worth flagging to a doctor at your next visit.',
  'Some people notice this is tied to posture or screen time — extended periods of neck strain can radiate discomfort toward the throat area.',
];

// Pool of follow-up prompts each generated turn's two Suggest buttons cycle through.
const GENERATED_SUGGESTIONS = [
  'What foods should I avoid if I have silent reflux?',
  'How long does globus sensation usually last?',
  'Could this be related to seasonal allergies?',
  'Should I be worried about thyroid issues?',
  'Does drinking more water actually help with this?',
  'Is this something a general doctor can diagnose, or do I need a specialist?',
];

function CitationBadge({ site, extra }: { site: string; extra?: number }) {
  return (
    <span className="ms-[6px] inline-flex items-center gap-[4px] whitespace-nowrap rounded-[6px] bg-[rgba(214,213,212,0.07)] px-[4px] font-mono text-[9px] not-italic">
      <span className="text-text-secondary">{site}</span>
      {extra ? <span className="text-text-muted">+{extra}</span> : null}
    </span>
  );
}

// Canned "spoken" queries the simulated voice turn cycles through — same idea as
// GENERATED_SUGGESTIONS, just phrased the way someone would say it out loud.
const VOICE_QUERIES = [
  'How does this compare to seasonal allergies?',
  'What can I do to feel better right now?',
  'Is this something serious?',
  'How long will this normally take to go away?',
];

// The first voice turns in this chat replay real scripted content in order — the first
// is audio-synced narration, the second (triggered by the first spacebar interrupt) is
// text-only since there's no recorded clip for it yet. Interrupts past that fall back
// to the generic cycling pool.
const PASSPORT_VOICE_QUERY = 'What is the process to make my passport in india as a first timer.';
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

const TATKAL_VOICE_QUERY = 'How is Tatkal different from normal processing, and when is it worth the extra cost?';
const TATKAL_VOICE_TEXT =
  "Tatkal basically buys you speed. Normal processing takes seven to fourteen working days, Tatkal gets you a passport in one to three. The fee's higher too, five thousand rupees instead of twenty-five hundred. " +
  "The good news is it's simpler than it used to be, you don't need a gazetted officer's recommendation anymore. Just your Aadhaar, PAN, and voter ID, and you're eligible. " +
  "It's worth it if you've got travel booked soon, or you're applying for a visa with a tight deadline. But if you've got a few weeks to spare, normal processing gets you the same passport for less, so there's no real reason to pay extra just for the sake of it.";

// Scripted voice turns played in order — first has real audio, second is text-only
// (no recorded clip yet, so it narrates via the fixed-timer NarratedText instead).
const SCRIPTED_VOICE_TURNS: { query: string; response: string; audioSrc?: string }[] = [
  { query: PASSPORT_VOICE_QUERY, response: PASSPORT_VOICE_TEXT, audioSrc: PASSPORT_AUDIO_SRC },
  { query: TATKAL_VOICE_QUERY, response: TATKAL_VOICE_TEXT },
];

export default function AnswerScreenShell({ onNew, sessionName, onRenameSession }: AnswerScreenShellProps) {
  const [sourcesOpen, setSourcesOpen] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState('step-1');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [followUpValue, setFollowUpValue] = useState('');
  const [composerEditable, setComposerEditable] = useState(false);
  const [highlightedSourceIndex, setHighlightedSourceIndex] = useState<number | null>(null);
  const highlightTimerRef = useRef<number | undefined>(undefined);
  const [pendingQuery, setPendingQuery] = useState<string | null>(null);
  const regenerateTimerRef = useRef<number | undefined>(undefined);
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const responseCursorRef = useRef(0);
  const suggestionCursorRef = useRef(0);
  const turnIdRef = useRef(0);

  // Inline voice mode: 'idle' = normal chat, 'listening' = mic "live" (waveform showing,
  // waiting for a 3s spacebar hold), 'narrating' = the latest voice turn's answer is
  // being read aloud via NarratedText.
  const [voicePhase, setVoicePhase] = useState<'idle' | 'listening' | 'narrating'>('idle');
  const [narratingTurnId, setNarratingTurnId] = useState<number | null>(null);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const voiceCursorRef = useRef(0);
  const voiceTimerRef = useRef<number | undefined>(undefined);
  const spaceTimerRef = useRef<number | undefined>(undefined);
  const scriptedVoiceIndexRef = useRef(0);

  const buildTurn = (query: string): ConversationTurn => {
    const response = GENERATED_RESPONSES[responseCursorRef.current % GENERATED_RESPONSES.length];
    responseCursorRef.current += 1;
    const count = 1 + Math.floor(Math.random() * 3); // 1-3 suggestions, randomized
    const suggestions: SuggestionButton[] = Array.from({ length: count }, () => {
      const text = GENERATED_SUGGESTIONS[suggestionCursorRef.current % GENERATED_SUGGESTIONS.length];
      suggestionCursorRef.current += 1;
      const label = SUGGEST_LABELS[Math.floor(Math.random() * SUGGEST_LABELS.length)];
      return { text, label };
    });
    const id = turnIdRef.current++;
    return { id, query, response, suggestions };
  };

  const handleSuggest = (text: string) => {
    // Brief "submitting" flash in the composer, purely visual feedback...
    setComposerEditable(false);
    setPendingQuery(text);
    window.clearTimeout(regenerateTimerRef.current);
    regenerateTimerRef.current = window.setTimeout(() => setPendingQuery(null), 1600);

    // ...while the real work happens here: send it as a query and append a generated
    // answer, ending with a randomized set of follow-up prompts that feed back into
    // this same handler — each click extends the conversation by one more cycle.
    setTurns((prev) => [...prev, buildTurn(text)]);
  };

  const handleFollowUp = (text: string) => {
    setFollowUpValue(text);
    setComposerEditable(true);
  };

  // Appends a voice-originated turn and narrates its answer aloud — shared by the
  // initial 3s listen and by every subsequent 3s spacebar-hold interrupt.
  const startVoiceTurn = () => {
    if (scriptedVoiceIndexRef.current < SCRIPTED_VOICE_TURNS.length) {
      const scripted = SCRIPTED_VOICE_TURNS[scriptedVoiceIndexRef.current];
      scriptedVoiceIndexRef.current += 1;
      const id = turnIdRef.current++;
      const turn: ConversationTurn = {
        id,
        query: scripted.query,
        response: scripted.response,
        suggestions: [],
        audioSrc: scripted.audioSrc,
      };
      setTurns((prev) => [...prev, turn]);
      setNarratingTurnId(turn.id);
      setVoicePhase('narrating');
      return;
    }
    const query = VOICE_QUERIES[voiceCursorRef.current % VOICE_QUERIES.length];
    voiceCursorRef.current += 1;
    const turn = buildTurn(query);
    setTurns((prev) => [...prev, turn]);
    setNarratingTurnId(turn.id);
    setVoicePhase('narrating');
  };

  // Started by the composer's "voice chat" button — stays in this same chat instead of
  // navigating to the dedicated voice screens: shows the waveform, waits 3s like the
  // real Listening screen, then simulates a spoken query and narrates the generated
  // answer aloud, identical in spirit to the dedicated voice flow.
  const handleVoiceClick = () => {
    setVoicePhase('listening');
    window.clearTimeout(voiceTimerRef.current);
    voiceTimerRef.current = window.setTimeout(startVoiceTurn, 3000);
  };

  const handleNarrationComplete = () => {
    setNarratingTurnId(null);
    setVoicePhase('listening');
  };

  // Hold spacebar for 3s+ while in voice mode (listening or narrating) to interrupt
  // with a new spoken query — same mechanism as the dedicated voice screens' hold-to-talk.
  useEffect(() => {
    if (voicePhase === 'idle') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      e.preventDefault();
      setSpaceHeld(true);
      window.clearTimeout(spaceTimerRef.current);
      spaceTimerRef.current = window.setTimeout(startVoiceTurn, 3000);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      setSpaceHeld(false);
      window.clearTimeout(spaceTimerRef.current);
    };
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voicePhase]);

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

  const sections: Section[] = useMemo(
    () => [
      {
        id: 'step-1',
        label: 'Register and apply online',
        render: () => (
          <div>
            <p className="mb-[8px] font-bold">Step 1: Register and apply online</p>
            <p>
              Create an account on the Passport Seva portal (passportindia.gov.in), then log in and select "Apply
              for Fresh Passport." Fill in your personal, address, and family details carefully, mismatches here
              are one of the most common causes of delay.
              <CitationBadge site="passportindia.gov.in" extra={2} />
            </p>
          </div>
        ),
      },
      {
        id: 'step-2',
        label: 'Upload documents and pay the fee',
        render: () => (
          <div>
            <p className="mb-[8px] font-bold">Step 2: Upload documents and pay the fee</p>
            <p>
              As of the July 2026 fee revision, a standard 36-page passport costs ₹2,500 for normal processing or
              ₹5,000 for Tatkal (urgent) service. Under the newer rules, a single government-issued ID like
              Aadhaar, PAN, or Voter ID can now cover most of your identity and address proof, cutting down the
              paperwork first-timers used to need.
              <CitationBadge site="adityabirlacapital" extra={3} />
            </p>
          </div>
        ),
      },
      {
        id: 'step-3',
        label: 'Book your Passport Seva Kendra appointment',
        render: () => (
          <div>
            <p className="mb-[8px] font-bold">Step 3: Book your Passport Seva Kendra appointment</p>
            <p>
              Choose a nearby PSK or Post Office PSK (POPSK) and a slot. Slots fill up fast around peak travel
              seasons, so book as early as your documents allow.
              <CitationBadge site="india.com" />
            </p>
          </div>
        ),
      },
      {
        id: 'step-4',
        label: 'Visit the centre in person',
        render: () => (
          <div>
            <p className="mb-[8px] font-bold">Step 4: Visit the centre in person</p>
            <p>
              Arrive slightly early with your original documents. You'll go through document verification, photo
              capture, biometrics, and a short interview. This is a one-time visit for most first-time applicants.
              <CitationBadge site="bajajfinserv" extra={1} />
            </p>
          </div>
        ),
      },
      {
        id: 'step-5',
        label: 'Police verification',
        render: () => (
          <div>
            <p className="mb-[8px] font-bold">Step 5: Police verification</p>
            <p>
              For first-time applicants, this usually happens after your PSK visit, since there's no existing
              passport record to cross-check. It's now largely digital through the mPassport Police App, which has
              cut down what used to be the slowest part of the process.
              <CitationBadge site="indianeagle" extra={2} />
            </p>
          </div>
        ),
      },
      {
        id: 'step-6',
        label: 'Processing and delivery',
        render: () => (
          <div>
            <p className="mb-[8px] font-bold">Step 6: Processing and delivery</p>
            <p>
              Under the current system, normal applications typically clear in 7–14 working days, Tatkal in 1–3
              working days. Your passport is printed and dispatched directly to your registered address, and you
              can track it the whole way through the Passport Seva portal or the mPassport Seva app.
              <CitationBadge site="adityabirlacapital" />
            </p>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    if (turns.length === 0) return;
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  }, [turns.length]);

  const scrollToId = (id: string) => {
    const container = scrollRef.current;
    const target = sectionRefs.current.get(id);
    if (!container || !target) return;
    const top = target.offsetTop - container.offsetTop;
    container.scrollTo({ top: Math.max(0, top - 12), behavior: 'smooth' });
    const parentSection = sections.find((s) => s.id === id || s.subItems?.some((sub) => sub.id === id));
    if (parentSection) setActiveSectionId(parentSection.id);
  };

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const max = container.scrollHeight - container.clientHeight;
    setScrollProgress(max > 0 ? container.scrollTop / max : 0);

    let current = sections[0]?.id ?? null;
    for (const section of sections) {
      const el = sectionRefs.current.get(section.id);
      if (!el) continue;
      const top = el.offsetTop - container.offsetTop;
      if (container.scrollTop >= top - 24) current = section.id;
    }
    if (current) setActiveSectionId(current);
  };

  return (
    <div className="flex size-full items-center bg-canvas">
      <TextSelectionToolbar containerRef={scrollRef} onFollowUp={handleFollowUp} onCheckSources={handleCheckSources} />
      <Sidebar onNew={onNew} />
      <div className="flex h-full min-w-0 flex-1 flex-col items-start overflow-clip">
        <SessionTopBar sessionName={sessionName} onRenameSession={onRenameSession} tabs={['answer', 'images']} activeTab="answer" />

        <div className="flex min-h-0 w-full flex-1 items-stretch justify-center gap-[56px] overflow-clip p-[24px]">
          <AnswerOutline
            sections={sections}
            links={[
              { id: 'followups', label: 'Follow-Up Questions' },
              { id: 'resources', label: 'Additional Resources' },
            ]}
            activeId={activeSectionId}
            onSelect={scrollToId}
            scrollProgress={scrollProgress}
          />

          <div className="flex h-full w-full max-w-[820px] flex-1 min-w-0 flex-col items-start gap-[16px]">
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex min-h-0 w-full flex-1 flex-col items-start gap-[36px] overflow-y-auto pb-[18px]"
          >
            <div className="flex w-full flex-col items-start gap-[36px]">
              <div className="flex w-full flex-col items-start gap-[12px]">
                <div
                  style={{ fontFamily: '"IBM Plex Serif", Georgia, serif' }}
                  className="flex w-full flex-col gap-[16px] text-[16px] leading-normal text-text-secondary"
                >
                  <p>
                    Getting your first Indian passport is a fully online process managed through the Passport Seva
                    portal. Here's the full path from registration to delivery.
                  </p>
                  {sections.map((section) => (
                    <div key={section.id} id={section.id} ref={registerSection(section.id)}>
                      {section.render()}
                    </div>
                  ))}
                  <p>
                    A first passport is valid for 10 years if you're an adult, or until age 18 if you're a minor.
                  </p>
                </div>

                <div className="flex w-full items-center justify-between" style={{ fontFamily: '"IBM Plex Serif", Georgia, serif' }}>
                  <p className="text-[16px] text-text-secondary">
                    If you tell me your specific situation, first passport as an adult, a minor applicant, or a
                    recent address change, I can put together a personalized document checklist so you're not
                    guessing what to bring.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleSuggest(
                        "If you tell me your specific situation, first passport as an adult, a minor applicant, or a recent address change, I can put together a personalized document checklist so you're not guessing what to bring.",
                      )
                    }
                    className="shrink-0 rounded-nav border border-white/10 bg-canvas px-[10px] py-[6px] text-[14px] font-normal text-white whitespace-nowrap hover:bg-white/[0.06]"
                  >
                    Suggest
                  </button>
                </div>
              </div>

              <div id="resources" ref={registerSection('resources')} className="flex w-full flex-col items-start gap-[24px]">
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-[18px]">
                    <IconBox icon={MessageSquare} size={18} className="text-text-primary" />
                    <IconBox icon={Copy} size={18} className="text-text-primary" />
                    <IconBox icon={Repeat} size={18} className="text-text-primary" />
                    <button
                      type="button"
                      onClick={() => setSourcesOpen(true)}
                      className="flex items-center gap-[6px] rounded-[6px] px-[4px] hover:bg-white/[0.06]"
                    >
                      <span className="text-[12px] font-normal text-text-muted whitespace-nowrap">Sources</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-[18px]">
                    <IconBox icon={ThumbsDown} size={18} className="text-text-primary" />
                    <IconBox icon={ThumbsUp} size={18} className="text-text-primary" />
                    <IconBox icon={MoreVertical} size={18} className="text-text-primary" />
                  </div>
                </div>

                <div id="followups" ref={registerSection('followups')} className="flex w-full flex-col items-start gap-[24px]">
                  <p className="text-[14px] font-medium text-white whitespace-nowrap">Follow-Ups</p>
                  <div className="flex w-full flex-col items-start gap-[10px]">
                    {followUps.map((q, i) => (
                      <div key={q} className="flex w-full flex-col items-start gap-[10px]">
                        <button
                          type="button"
                          onClick={() => handleSuggest(q)}
                          className="flex w-full items-center gap-[10px] text-start hover:opacity-80"
                        >
                          <IconBox icon={CornerDownRight} size={18} className="text-text-primary" />
                          <span className="text-[14px] font-medium text-white">{q}</span>
                        </button>
                        {i < followUps.length - 1 && <div className="h-px w-full bg-white/10" />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {turns.map((turn) => (
                <div key={turn.id} className="flex w-full flex-col items-start gap-[24px]">
                  <div className="flex w-full items-center justify-end">
                    <div className="flex shrink-0 items-center justify-center rounded-[12px] bg-overlay-subtle px-[12px] py-[10px]">
                      <p className="max-w-[420px] text-[14px] font-normal text-text-primary">{turn.query}</p>
                    </div>
                  </div>

                  {turn.id === narratingTurnId && turn.audioSrc ? (
                    <NarratedAudio
                      text={turn.response}
                      src={turn.audioSrc}
                      paused={voicePhase === 'narrating' && spaceHeld}
                      onComplete={handleNarrationComplete}
                      style={{ fontFamily: '"IBM Plex Serif", Georgia, serif' }}
                      className="w-full text-[16px] leading-normal text-text-secondary"
                    />
                  ) : turn.id === narratingTurnId ? (
                    <NarratedText
                      text={turn.response}
                      paused={voicePhase === 'narrating' && spaceHeld}
                      onComplete={handleNarrationComplete}
                      style={{ fontFamily: '"IBM Plex Serif", Georgia, serif' }}
                      className="w-full text-[16px] leading-normal text-text-secondary"
                    />
                  ) : (
                    <p
                      style={{ fontFamily: '"IBM Plex Serif", Georgia, serif' }}
                      className="w-full text-[16px] leading-normal text-text-secondary"
                    >
                      {turn.response}
                    </p>
                  )}

                  <div className="flex w-full flex-col items-start gap-[12px]">
                    {turn.suggestions.map((suggestion, idx) => (
                      <div
                        key={`${suggestion.text}-${idx}`}
                        className="flex w-full items-center justify-between"
                        style={{ fontFamily: '"IBM Plex Serif", Georgia, serif' }}
                      >
                        <p className="text-[16px] text-text-secondary">{suggestion.text}</p>
                        <button
                          type="button"
                          onClick={() => handleSuggest(suggestion.text)}
                          className="shrink-0 rounded-nav border border-white/10 bg-canvas px-[10px] py-[6px] text-[14px] font-normal text-white whitespace-nowrap hover:bg-white/[0.06]"
                        >
                          {suggestion.label}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {voicePhase !== 'idle' && (
            <div className="relative flex h-[88px] w-full shrink-0 items-center justify-center">
              <Waveform speaker={spaceHeld ? 'user' : 'ai'} height={88} />
              <div
                className={`absolute flex shrink-0 items-center gap-[6px] overflow-clip rounded-nav border bg-canvas px-[10px] py-[6px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] transition-colors duration-300 ${
                  spaceHeld ? 'border-[#88cad8]' : 'border-white/10'
                }`}
              >
                <IconBox icon={Speech} size={18} className={spaceHeld ? 'text-[#88cad8]' : 'text-text-primary'} />
                <span className={`text-[14px] font-normal whitespace-nowrap ${spaceHeld ? 'text-[#88cad8]' : 'text-text-primary'}`}>
                  {spaceHeld ? 'You are speaking now' : 'Press and hold "spacebar" to talk'}
                </span>
              </div>
            </div>
          )}

          <ActiveComposer
            query={<span className="text-text-muted">{pendingQuery ?? 'Ask anything'}</span>}
            showMic
            rightIcon="send"
            rightIconDisabled={!composerEditable}
            showSpinner={!composerEditable}
            editableValue={composerEditable ? followUpValue : undefined}
            onEditableChange={setFollowUpValue}
            onVoiceClick={handleVoiceClick}
            voiceActive={voicePhase !== 'idle'}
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
