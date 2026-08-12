import { useEffect, useRef } from 'react';

type WaveformProps = {
  /** 'ai' = white (narrating), 'user' = teal accent (speaking) */
  speaker: 'ai' | 'user';
  /** flips the silhouette vertically — matches the followup screen's mirrored waveform */
  flip?: boolean;
  height?: number;
};

function envelope(t: number): number {
  const arch = Math.sin(t * Math.PI);
  const hump = 0.78 + 0.22 * Math.cos(t * Math.PI * 2 - Math.PI);
  const taper = Math.pow(Math.sin(t * Math.PI), 0.35);
  return arch * hump * taper;
}

export default function Waveform({ speaker, flip = false, height = 88 }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const speakerRef = useRef(speaker);
  speakerRef.current = speaker;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = container.clientWidth || 700;
    const H = height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const BAR_W = 3;
    const PITCH = 9;
    const BAR_COUNT = Math.floor(W / PITCH);
    const MIN_H = 4;

    const bars = Array.from({ length: BAR_COUNT }, (_, i) => ({
      current: 0,
      target: 0,
      phase: (i / BAR_COUNT) * Math.PI * 6 + Math.random() * Math.PI * 2,
    }));

    let frame = 0;
    let raf: number;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      frame++;
      const isAI = speakerRef.current === 'ai';
      const TIME = frame * 0.018;

      for (let i = 0; i < BAR_COUNT; i++) {
        const b = bars[i];
        const t = i / (BAR_COUNT - 1);
        const env = envelope(t);
        const ripple = Math.sin(TIME + b.phase) * 0.12 + Math.sin(TIME * 1.7 + b.phase * 0.6) * 0.06;
        const maxH = H * 0.92;
        b.target = Math.max(MIN_H, (env + ripple * env) * maxH);
        b.current += (b.target - b.current) * 0.12;

        const barH = b.current;
        const x = i * PITCH + (PITCH - BAR_W) / 2;
        const y = flip ? 0 : H - barH;

        const grad = ctx.createLinearGradient(0, flip ? 0 : y, 0, flip ? barH : H);
        if (isAI) {
          grad.addColorStop(0, 'rgba(255,255,255,0.92)');
          grad.addColorStop(0.5, 'rgba(200,230,230,0.55)');
          grad.addColorStop(1, 'rgba(17,34,37,0)');
        } else {
          grad.addColorStop(0, '#69A0AC');
          grad.addColorStop(0.55, 'rgba(42,100,112,0.75)');
          grad.addColorStop(1, 'rgba(17,34,37,0)');
        }

        ctx.beginPath();
        const radii: [number, number, number, number] = flip ? [0, 0, 1.5, 1.5] : [1.5, 1.5, 0, 0];
        ctx.roundRect(x, y, BAR_W, barH, radii);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [height, flip]);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <canvas ref={canvasRef} className="absolute inset-0" aria-hidden />
    </div>
  );
}
