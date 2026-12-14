import { useEffect, useRef } from 'react';
import { LyricSceneId } from '../types/music';

interface AtmosphericBackgroundProps {
  scene: LyricSceneId;
  isPlaying: boolean;
  getAnalyser: () => AnalyserNode | null;
}

const SKY_PALETTES: Record<
  LyricSceneId,
  { top: string; mid: string; low: string; horizon: string; glow1: string; glow2: string; spark: string }
> = {
  intro: {
    top: '#0B1026',
    mid: '#1E1B4B',
    low: '#3B1F47',
    horizon: '#6D2E46',
    glow1: 'rgba(129, 140, 248, 0.28)',
    glow2: 'rgba(245, 158, 11, 0.22)',
    spark: '253, 224, 148',
  },
  eyes: {
    top: '#09152E',
    mid: '#162A54',
    low: '#263B6B',
    horizon: '#4B3B6B',
    glow1: 'rgba(56, 189, 248, 0.26)',
    glow2: 'rgba(192, 132, 252, 0.24)',
    spark: '186, 230, 253',
  },
  sound: {
    top: '#120E2E',
    mid: '#2E1B4E',
    low: '#6B244E',
    horizon: '#B44B46',
    glow1: 'rgba(251, 146, 60, 0.28)',
    glow2: 'rgba(168, 85, 247, 0.24)',
    spark: '251, 191, 108',
  },
  smoke: {
    top: '#130D24',
    mid: '#2B193D',
    low: '#522546',
    horizon: '#883C3E',
    glow1: 'rgba(192, 132, 252, 0.26)',
    glow2: 'rgba(249, 115, 22, 0.24)',
    spark: '253, 186, 116',
  },
  heart: {
    top: '#1B0D1E',
    mid: '#42162E',
    low: '#7D223C',
    horizon: '#C24D42',
    glow1: 'rgba(244, 63, 94, 0.30)',
    glow2: 'rgba(251, 146, 60, 0.26)',
    spark: '253, 164, 175',
  },
  bus: {
    top: '#14112E',
    mid: '#341D48',
    low: '#83304A',
    horizon: '#D96B43',
    glow1: 'rgba(245, 158, 11, 0.32)',
    glow2: 'rgba(236, 72, 153, 0.22)',
    spark: '254, 215, 130',
  },
  orbit: {
    top: '#151232',
    mid: '#3B2252',
    low: '#8F394D',
    horizon: '#E07A47',
    glow1: 'rgba(251, 191, 36, 0.30)',
    glow2: 'rgba(139, 92, 246, 0.24)',
    spark: '254, 240, 138',
  },
  outro: {
    top: '#0E1226',
    mid: '#261D40',
    low: '#562943',
    horizon: '#944B45',
    glow1: 'rgba(245, 158, 11, 0.22)',
    glow2: 'rgba(167, 139, 250, 0.18)',
    spark: '253, 224, 178',
  },
};

export function AtmosphericBackground({
  scene,
  isPlaying,
  getAnalyser,
}: AtmosphericBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef(SKY_PALETTES[scene]);
  paletteRef.current = SKY_PALETTES[scene];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const freqData = new Uint8Array(64);

    const stars = Array.from({ length: 85 }, (_, i) => ({
      x: ((i * 223 + 41) % 1000) / 1000,
      y: ((i * 331 + 17) % 640) / 1000,
      r: 0.7 + (i % 4) * 0.45,
      phase: i * 1.15,
    }));

    const fireflies = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 197 + 73) % 1000) / 1000,
      y: 0.25 + ((i * 271) % 720) / 1000,
      r: 1.5 + (i % 4) * 0.9,
      vx: ((i % 5) - 2) * 0.00018,
      vy: -(0.00016 + (i % 4) * 0.0001),
      phase: i * 0.85,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let time = 0;
    let smoothBass = 0;
    let smoothMids = 0;
    let smoothHighs = 0;

    const render = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const pal = paletteRef.current;

      let rawBass = 0;
      let rawMids = 0;
      let rawHighs = 0;
      const analyser = getAnalyser();
      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(freqData);
        rawBass = (freqData[0] + freqData[1] + freqData[2] + freqData[3]) / (4 * 255);
        let midSum = 0;
        for (let i = 4; i < 16; i++) midSum += freqData[i];
        rawMids = midSum / (12 * 255);
        let highSum = 0;
        for (let i = 16; i < 36; i++) highSum += freqData[i];
        rawHighs = highSum / (20 * 255);
      }

      smoothBass = smoothBass * 0.8 + rawBass * 0.2;
      smoothMids = smoothMids * 0.82 + rawMids * 0.18;
      smoothHighs = smoothHighs * 0.78 + rawHighs * 0.22;

      time += isPlaying ? 0.009 + smoothBass * 0.004 : 0.003;

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, pal.top);
      grad.addColorStop(0.38, pal.mid);
      grad.addColorStop(0.75, pal.low);
      grad.addColorStop(1, pal.horizon);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const wave1X = w * (0.25 + 0.12 * Math.sin(time * 0.4));
      const wave1Y = h * (0.32 + 0.06 * Math.cos(time * 0.35));
      const g1 = ctx.createRadialGradient(
        wave1X,
        wave1Y,
        0,
        wave1X,
        wave1Y,
        w * (0.48 + smoothBass * 0.14)
      );
      g1.addColorStop(0, pal.glow1);
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const wave2X = w * (0.75 + 0.1 * Math.cos(time * 0.3));
      const wave2Y = h * (0.72 + 0.06 * Math.sin(time * 0.45));
      const g2 = ctx.createRadialGradient(
        wave2X,
        wave2Y,
        0,
        wave2X,
        wave2Y,
        w * (0.52 + smoothMids * 0.16)
      );
      g2.addColorStop(0, pal.glow2);
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // Subtle music-reactive horizon wash
      if (smoothBass > 0.01 || smoothMids > 0.01) {
        const horizonGlow = ctx.createLinearGradient(0, h * 0.65, 0, h);
        horizonGlow.addColorStop(0, 'rgba(0,0,0,0)');
        horizonGlow.addColorStop(
          1,
          `rgba(${pal.spark}, ${(0.05 + smoothBass * 0.12).toFixed(3)})`
        );
        ctx.fillStyle = horizonGlow;
        ctx.fillRect(0, h * 0.65, w, h * 0.35);
      }

      for (const s of stars) {
        const alpha =
          (0.2 + smoothHighs * 0.25) +
          (0.45 + smoothHighs * 0.2) * (0.5 + 0.5 * Math.sin(time * 1.6 + s.phase));
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r * (1 + smoothHighs * 0.35), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 250, 252, ${Math.min(0.95, alpha).toFixed(3)})`;
        ctx.fill();
      }

      for (const f of fireflies) {
        if (!prefersReducedMotion) {
          f.y += f.vy * (isPlaying ? 0.8 + smoothBass * 1.1 : 0.35);
          f.x += f.vx * 0.65 + Math.sin(time + f.phase) * 0.0001;
          if (f.y < -0.05) f.y = 1.04;
          if (f.x < -0.04) f.x = 1.04;
          if (f.x > 1.04) f.x = -0.04;
        }
        const fx = f.x * w;
        const fy = f.y * h;
        const glowR = f.r * (3.6 + smoothBass * 3.2 + smoothMids * 1.4);
        const alpha = Math.min(
          0.95,
          0.35 + smoothMids * 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * 2.1 + f.phase))
        );

        const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, glowR);
        fg.addColorStop(0, `rgba(${pal.spark}, ${alpha.toFixed(2)})`);
        fg.addColorStop(1, `rgba(${pal.spark}, 0)`);
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fx, fy, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, [getAnalyser, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
