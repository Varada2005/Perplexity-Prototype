import { useEffect, useRef, useState, type CSSProperties } from 'react';

type NarratedAudioProps = {
  text: string;
  /** URL to the mp3/mp4 to play alongside the reveal — e.g. "/audio/voicechat_audio.mp3" */
  src: string;
  /** halts both playback and the reveal in place — resumes from where it left off when false again */
  paused?: boolean;
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
};

/**
 * Like NarratedText, but paced by a real audio clip instead of a fixed per-word timer:
 * words reveal evenly across the clip's actual duration (via `timeupdate`), and pausing
 * the reveal pauses the audio itself so voice and text always stay in lockstep.
 */
export default function NarratedAudio({ text, src, paused = false, onComplete, className, style }: NarratedAudioProps) {
  const words = text.split(' ');
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const audio = new Audio(src);
    audioRef.current = audio;
    setVisibleCount(0);

    const onTimeUpdate = () => {
      if (!audio.duration || Number.isNaN(audio.duration)) return;
      const ratio = Math.min(1, audio.currentTime / audio.duration);
      setVisibleCount(Math.min(wordsRef.current.length, Math.ceil(ratio * wordsRef.current.length)));
    };
    const onEnded = () => {
      setVisibleCount(wordsRef.current.length);
      onCompleteRef.current?.();
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.play().catch(() => {});

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (paused) audio.pause();
    else audio.play().catch(() => {});
  }, [paused]);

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
