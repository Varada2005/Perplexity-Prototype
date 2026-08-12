import { useEffect, useRef, useState, type CSSProperties } from 'react';

type NarratedTextProps = {
  text: string;
  msPerWord?: number;
  /** halts the reveal in place (does not jump to full) — resumes from where it left off when false again */
  paused?: boolean;
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
};

/** Reveals `text` word by word, low-opacity (not-yet-narrated) to full opacity. */
export default function NarratedText({ text, msPerWord = 200, paused = false, onComplete, className, style }: NarratedTextProps) {
  const words = text.split(' ');
  const [visibleCount, setVisibleCount] = useState(0);
  const visibleCountRef = useRef(0);
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const msPerWordRef = useRef(msPerWord);
  msPerWordRef.current = msPerWord;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const tick = () => {
    const next = visibleCountRef.current + 1;
    visibleCountRef.current = next;
    setVisibleCount(next);
    if (next < wordsRef.current.length) {
      timerRef.current = setTimeout(tick, msPerWordRef.current);
    } else {
      onCompleteRef.current?.();
    }
  };

  // Resets progress only when the narrated text itself changes — never on pause/resume.
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    visibleCountRef.current = 0;
    setVisibleCount(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // Single place that starts/stops the tick loop — runs after the reset effect above
  // (same render, declaration order), and again on its own whenever `paused` flips.
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!paused && visibleCountRef.current < wordsRef.current.length) {
      timerRef.current = setTimeout(tick, msPerWordRef.current);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, text]);

  return (
    <p className={className} style={style}>
      {words.map((word, idx) => (
        <span
          key={idx}
          className="inline-block transition-opacity duration-300 ease-out"
          style={{ opacity: idx < visibleCount ? 1 : 0.21, marginRight: idx < words.length - 1 ? '0.28em' : 0 }}
        >
          {word}
        </span>
      ))}
    </p>
  );
}
