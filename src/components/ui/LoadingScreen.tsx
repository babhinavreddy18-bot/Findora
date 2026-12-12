import { Compass } from 'lucide-react';
import { APP_CONFIG } from '../../config/app';

interface LoadingScreenProps {
  title?: string;
  subtitle?: string;
}

export function LoadingScreen({
  title = `Loading ${APP_CONFIG.name}`,
  subtitle = 'Preparing your campus workspace...',
}: LoadingScreenProps) {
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

        {/* Smooth Indeterminate Lime Progress Bar */}
        <div className="mt-5 h-1 w-48 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 rounded-full bg-[#C6F432] shadow-[0_0_12px_#C6F432] animate-[pulse_1.1s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
}
