import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { APP_CONFIG } from '../../config/app';

interface LoadingScreenProps {
  title?: string;
  subtitle?: string;
  durationMs?: number;
}

export function LoadingScreen({
  title = `Loading ${APP_CONFIG.name}`,
  subtitle = 'Preparing your campus workspace...',
  durationMs = 5000,
}: LoadingScreenProps) {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setProgress(Math.max(8, pct));
      if (elapsed < durationMs) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [durationMs]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0B0C] px-6 text-white"
    >
      {/* Ambient Lime Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#C6F432]/15 blur-3xl animate-beam-pulse"
      />

      <div className="relative flex flex-col items-center text-center animate-fade-up">
        {/* Pulsing Brand Emblem */}
        <div className="relative flex h-20 w-20 items-center justify-center">
          <span className="absolute inset-0 rounded-2xl border border-[#C6F432]/30 animate-ping" />
          <span className="absolute -inset-2 rounded-3xl border border-white/10" />
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C6F432] text-[#0B0B0C] shadow-[0_0_32px_rgba(198,244,50,0.45)]">
            <Compass className="h-7 w-7 animate-spin" style={{ animationDuration: '4s' }} />
          </div>
        </div>

        <p className="mt-6 text-base font-bold tracking-tight text-white">
          {title}
        </p>
        <p className="mt-1 text-xs text-zinc-400">{subtitle}</p>

        {/* Smooth 5-Second Progress Bar */}
        <div className="mt-5 h-1.5 w-52 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[#C6F432] shadow-[0_0_12px_#C6F432] transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 font-mono text-[11px] text-[#C6F432]">{progress}%</p>
      </div>
    </div>
  );
}
