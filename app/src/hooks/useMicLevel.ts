import { useEffect, useRef, useState } from 'react';

/**
 * Simulated microphone amplitude, 0..1, smoothed — a gentle ambient murmur so the
 * particle sphere reads as "alive" while listening. Deliberately never requests
 * getUserMedia: on the real "Listening" screen that permission prompt interrupts
 * the click-through flow for testers who were never going to speak into it anyway.
 */
export function useMicLevel(enabled: boolean) {
  const [level, setLevel] = useState(0);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!enabled) {
      setLevel(0);
      return;
    }

    let t = 0;
    const loop = () => {
      t += 0.045;
      const wobble = Math.sin(t) * 0.25 + Math.sin(t * 2.3) * 0.15;
      const next = Math.max(0, Math.min(1, 0.35 + wobble + (Math.random() - 0.5) * 0.08));
      setLevel(next);
      rafRef.current = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled]);

  return { level };
}
