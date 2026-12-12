import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Sparkles,
  ShieldCheck,
  QrCode,
  HelpCircle,
  X,
  ArrowRight,
  ArrowLeft,
  Play,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

const GUIDE_STEPS = [
  {
    num: '01',
    title: 'Report Item',
    summary: 'Log a lost or found item with a photo and campus location.',
    detail:
      'Use "Report Lost" or "Report Found" in the menu. On mobile, you can snap a direct camera photo. Add a private detail (like a sticker or serial) that only you know.',
    to: '/report?type=lost',
    cta: 'Try Report Form',
    icon: PlusCircle,
  },
  {
    num: '02',
    title: 'AI Matching',
    summary: 'Findora pairs lost and found reports using AI & location.',
    detail:
      'Our AI compares item photos, category, brand, color, campus zone, and timestamps to surface likely matches with a confidence percentage.',
    to: '/matches',
    cta: 'Open AI Matching',
    icon: Sparkles,
  },
  {
    num: '03',
    title: 'Verify Ownership',
    summary: 'Answer private questions to prove the item is yours.',
    detail:
      'To stop fake claims, claimants answer 2–3 hidden proof questions. Campus staff review the answers against the finder’s private desk note.',
    to: '/verify',
    cta: 'Open Verification',
    icon: ShieldCheck,
  },
  {
    num: '04',
    title: 'QR Desk Pickup',
    summary: 'Get your scannable FND-XXXX pass for safe handover.',
    detail:
      'Once approved, Findora generates a verified QR Pickup Pass. Show it at the campus Lost & Found desk to collect your belonging.',
    to: '/help',
    cta: 'See Desk Locations',
    icon: QrCode,
  },
] as const;

export function QuickStartGuide({
  onDismiss,
}: {
  onDismiss: () => void;
}) {
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const activeTourStep = tourIndex !== null ? GUIDE_STEPS[tourIndex] : null;

  return (
    <>
      <Card className="border-[#C6F432]/30 bg-gradient-to-b from-[#171A12]/95 to-[#101013]/95">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C6F432]/15 text-[#C6F432]">
              <HelpCircle className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                How Findora Works (4 Simple Steps)
              </h3>
              <p className="text-[11px] text-zinc-400">
                New here? Follow these steps from reporting to desk pickup.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setTourIndex(0)}
            >
              <Play className="h-3 w-3 text-[#C6F432]" />
              30s Tour
            </Button>
            <Link to="/help">
              <Button type="button" size="sm" variant="ghost">
                FAQ &amp; Desks
              </Button>
            </Link>
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/10 hover:text-white"
              aria-label="Hide quick guide"
              title="Hide quick guide"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GUIDE_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <Link
                key={step.num}
                to={step.to}
                className="group rounded-xl border border-white/[0.08] bg-[#0B0B0C]/80 p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#C6F432]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-[#C6F432]">
                    STEP {step.num}
                  </span>
                  <Icon className="h-4 w-4 text-zinc-400 group-hover:text-[#C6F432]" />
                </div>
                <p className="mt-2 text-xs font-semibold text-white">
                  {step.title}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                  {step.summary}
                </p>
              </Link>
            );
          })}
        </div>
      </Card>

      {/* Interactive 30-Second Guided Tour Modal */}
      {activeTourStep && tourIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tour-step-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#C6F432]/40 bg-[#121216] p-6 text-white shadow-2xl animate-fade-up">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#C6F432]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C6F432]">
                Step {tourIndex + 1} of {GUIDE_STEPS.length}
              </span>
              <button
                type="button"
                onClick={() => setTourIndex(null)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                aria-label="Close tour"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3
              id="tour-step-title"
              className="mt-4 text-lg font-bold tracking-tight text-white"
            >
              {activeTourStep.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {activeTourStep.detail}
            </p>

            {/* Step dots */}
            <div className="mt-5 flex items-center gap-1.5">
              {GUIDE_STEPS.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setTourIndex(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === tourIndex
                      ? 'w-8 bg-[#C6F432]'
                      : 'w-2 bg-white/15 hover:bg-white/30'
                  }`}
                  aria-label={`Go to step ${idx + 1}`}
                />
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={tourIndex === 0}
                onClick={() => setTourIndex((i) => Math.max(0, (i ?? 0) - 1))}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </Button>

              <div className="flex items-center gap-2">
                <Link
                  to={activeTourStep.to}
                  onClick={() => setTourIndex(null)}
                >
                  <Button type="button" size="sm" variant="ghost">
                    {activeTourStep.cta}
                  </Button>
                </Link>

                {tourIndex < GUIDE_STEPS.length - 1 ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setTourIndex((i) => (i ?? 0) + 1)}
                  >
                    Next
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setTourIndex(null)}
                  >
                    Finish Tour
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
