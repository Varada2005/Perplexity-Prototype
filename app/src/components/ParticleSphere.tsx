import { useEffect, useRef } from 'react';

type ParticleSphereProps = {
  size: number;
  /** 0 = white (idle), 1 = teal accent (processing / actively speaking) */
  colorMix: number;
  /** 0..1 live amplitude — pushes particles outward and brightens them */
  amplitude?: number;
  particleCount?: number;
};

type Particle = {
  theta: number;
  phi: number;
  vTheta: number;
  vPhi: number;
  size: number;
  baseAlpha: number;
};

const WHITE = { r: 243, g: 241, b: 233 };
const TEAL = { r: 63, g: 126, b: 139 };

export default function ParticleSphere({ size, colorMix, amplitude = 0, particleCount = 420 }: ParticleSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorMixRef = useRef(colorMix);
  const amplitudeRef = useRef(amplitude);
  colorMixRef.current = colorMix;
  amplitudeRef.current = amplitude;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const R = size * 0.42;

    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      theta: Math.random() * Math.PI * 2,
      phi: Math.acos(2 * Math.random() - 1),
      vTheta: (Math.random() - 0.5) * 0.006,
      vPhi: (Math.random() - 0.5) * 0.002,
      size: Math.random() * 1.8 + 0.5,
      baseAlpha: Math.random() * 0.55 + 0.35,
    }));

    let rotY = 0;
    let frame = 0;
    let raf: number;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      rotY += 0.003;
      frame++;

      const mix = colorMixRef.current;
      const amp = amplitudeRef.current;
      const r = Math.round(WHITE.r + (TEAL.r - WHITE.r) * mix);
      const g = Math.round(WHITE.g + (TEAL.g - WHITE.g) * mix);
      const b = Math.round(WHITE.b + (TEAL.b - WHITE.b) * mix);

      const projected = particles.map((p) => {
        p.theta += p.vTheta;
        p.phi = Math.max(0.05, Math.min(Math.PI - 0.05, p.phi + p.vPhi));
        const swell = 1 + amp * 0.14;
        const sinPhi = Math.sin(p.phi);
        const x3 = R * swell * sinPhi * Math.cos(p.theta + rotY);
        const y3 = R * swell * sinPhi * Math.sin(p.theta + rotY);
        const z3 = R * swell * Math.cos(p.phi);
        return { p, x3, y3, z3 };
      });
      projected.sort((a, b2) => a.z3 - b2.z3);

      for (const { p, x3, y3, z3 } of projected) {
        const depth = (z3 + R) / (2 * R);
        const sx = cx + x3;
        const sy = cy + y3 * 0.94;
        const pulse = 0.8 + 0.2 * Math.sin(frame * 0.03 + p.theta * 2.5 + p.phi);
        const alpha = Math.min(1, p.baseAlpha * (0.15 + depth * 0.85) * pulse * (1 + amp * 0.5));
        const sz = p.size * (0.35 + depth * 0.65) * (1 + amp * 0.35);

        if (depth > 0.6) {
          ctx.shadowBlur = (6 + depth * 8) * (1 + amp * 0.6);
          ctx.shadowColor = `rgba(${r},${g},${b},${alpha * 0.6})`;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.arc(sx, sy, sz, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, particleCount]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size, display: 'block' }}
      aria-hidden
    />
  );
}
