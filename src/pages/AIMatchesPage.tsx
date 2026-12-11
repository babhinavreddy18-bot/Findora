import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Clock,
  Tag,
} from 'lucide-react';
import { useAppStore } from '../context/AppContext';
import { isGeminiConfigured } from '../services/geminiMatching';
import type { MatchVerificationStatus } from '../types';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ItemImage } from '../components/ui/ItemImage';
import { VerificationStatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorBanner } from '../components/ui/ErrorBanner';

function formatStatusText(status: MatchVerificationStatus): string {
  switch (status) {
    case 'unverified':
      return 'Unverified';
    case 'in_progress':
      return 'In Progress';
    case 'pending_admin_review':
      return 'Pending Review';
    case 'verified':
      return 'Verified';
    case 'rejected':
      return 'Rejected';
  }
}

export function AIMatchesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get('focus');
  const navigate = useNavigate();

  const {
    items,
    matches,
    loading,
    error,
    refresh,
    startVerificationForMatch,
    updateMatchVerificationStatus,
    runMatchingScan,
  } = useAppStore();

  const [statusFilter, setStatusFilter] = useState<'all' | MatchVerificationStatus>(
    'all'
  );
  const [selectedMatchId, setSelectedMatchId] = useState<string>(focusId || '');
  const [scanning, setScanning] = useState(false);
  const [scanSummary, setScanSummary] = useState<string | null>(null);

  const filteredMatches = useMemo(() => {
    const list =
      statusFilter === 'all'
        ? matches.filter((m) => m.verificationStatus !== 'rejected')
        : matches.filter((m) => m.verificationStatus === statusFilter);

    return [...list].sort((a, b) => b.confidence - a.confidence);
  }, [matches, statusFilter]);

  useEffect(() => {
    if (focusId && filteredMatches.some((m) => m.id === focusId)) {
      setSelectedMatchId(focusId);
    } else if (
      filteredMatches.length > 0 &&
      !filteredMatches.some((m) => m.id === selectedMatchId)
    ) {
      setSelectedMatchId(filteredMatches[0].id);
    }
  }, [focusId, filteredMatches, selectedMatchId]);

  const activeMatch = useMemo(
    () =>
      filteredMatches.find((m) => m.id === selectedMatchId) ?? filteredMatches[0],
    [filteredMatches, selectedMatchId]
  );

  const lostItem = items.find((i) => i.id === activeMatch?.lostItemId);
  const foundItem = items.find((i) => i.id === activeMatch?.foundItemId);

  const handleSelectMatch = (id: string) => {
    setSelectedMatchId(id);
    setSearchParams({ focus: id });
  };

  const handleStartOrContinue = (matchId: string) => {
    const session = startVerificationForMatch(matchId);
    navigate(`/verify?session=${session.id}`);
  };

  const handleDismissMatch = (matchId: string) => {
    updateMatchVerificationStatus(
      matchId,
      'rejected',
      'Marked as "Not my item" by claimant.'
    );
  };

  const handleRunScan = async () => {
    setScanning(true);
    setScanSummary(null);
    try {
      const res = await runMatchingScan();
      const engineLabel = res.mode === 'gemini' ? 'Gemini AI' : 'Local Heuristic';
      setScanSummary(
        res.newMatchesCount > 0
          ? `${engineLabel} scan found ${res.newMatchesCount} new candidate match${res.newMatchesCount > 1 ? 'es' : ''}.`
          : `${engineLabel} scan complete — no new candidate pairs found.`
      );
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && <ErrorBanner message={error} onRetry={refresh} />}

      {/* Top Explanation Banner */}
      <Card padding="sm" className="px-5 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs leading-relaxed text-zinc-400">
              <strong className="font-semibold text-white">AI Match Confidence</strong>{' '}
              measures category, location, timestamp, and description similarity.{' '}
              <strong className="font-semibold text-white">Verification Status</strong>{' '}
              tracks proof of ownership before pickup.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                Engine: {isGeminiConfigured ? 'Gemini AI' : 'Local Heuristic'}
              </span>
              {activeMatch && (
                <>
                  <span className="rounded-md bg-[#C6F432]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#C6F432]">
                    {activeMatch.confidence}% AI Match
                  </span>
                  <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                    Verification: {formatStatusText(activeMatch.verificationStatus)}
                  </span>
                </>
              )}
            </div>
          </div>

          <Button
            size="sm"
            loading={scanning}
            onClick={() => void handleRunScan()}
            className="shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {scanning ? 'Scanning...' : 'Run AI Matching'}
          </Button>
        </div>

        {scanSummary && (
          <p className="mt-3 rounded-lg border border-[#C6F432]/30 bg-[#C6F432]/10 px-3 py-2 text-xs font-medium text-[#C6F432]">
            {scanSummary}
          </p>
        )}
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-xl bg-white/[0.05]" />
            ))}
          </div>
          <div className="h-[460px] animate-pulse rounded-xl bg-white/[0.05] lg:col-span-8" />
        </div>
      ) : filteredMatches.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-5 w-5" />}
          title="No candidate matches in this view"
          description="Submit new lost or found reports or switch filters to review other pairs."
          action={
            statusFilter !== 'all' ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setStatusFilter('all')}
              >
                Show All Matches
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Potential Matches List */}
          <div className="space-y-3 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Potential Matches ({filteredMatches.length})
              </h2>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | MatchVerificationStatus)
                }
                aria-label="Filter matches by verification status"
                className="rounded-lg border border-white/15 bg-[#0B0B0C] px-2.5 py-1 text-xs text-zinc-200 focus:border-[#C6F432] focus:outline-none"
              >
                <option value="all">All Active</option>
                <option value="unverified">Unverified</option>
                <option value="in_progress">In Progress</option>
                <option value="pending_admin_review">Pending Review</option>
                <option value="verified">Verified</option>
              </select>
            </div>

            <div className="space-y-3">
              {filteredMatches.map((match) => {
                const lost = items.find((i) => i.id === match.lostItemId);
                const found = items.find((i) => i.id === match.foundItemId);
                const isSelected = activeMatch?.id === match.id;

                return (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() => handleSelectMatch(match.id)}
                    className={`w-full rounded-xl border bg-[#121216] p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-2 border-[#C6F432] shadow-[0_0_20px_rgba(198,244,50,0.12)]'
                        : 'border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[#C6F432]/15 px-2 py-0.5 text-[10px] font-semibold text-[#C6F432]">
                        {match.confidence}% AI Match
                      </span>
                      <VerificationStatusBadge status={match.verificationStatus} />
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <ItemImage
                        src={found?.imageUrl || lost?.imageUrl || ''}
                        alt={lost?.name ?? 'Matched item'}
                        className="h-12 w-12 shrink-0 rounded-lg border border-white/10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {lost?.name ?? 'Matched Item'}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                          {found?.location ?? 'Campus Desk'} ·{' '}
                          {found
                            ? new Date(found.dateTime).toLocaleDateString()
                            : ''}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Side-by-Side Comparison */}
          {activeMatch && (
            <div className="lg:col-span-8">
              <Card padding="lg" className="rounded-2xl space-y-5">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-bold tracking-tight text-white">
                        {lostItem?.name ?? 'Matched Item'}
                      </h3>
                      <span className="rounded-md bg-[#C6F432]/15 px-2.5 py-0.5 text-xs font-semibold text-[#C6F432]">
                        {activeMatch.confidence}% AI Match
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      Lost Report #{activeMatch.lostItemId.slice(-6)} vs. Found Item #
                      {activeMatch.foundItemId.slice(-6)}
                    </p>
                  </div>

                  <span className="inline-flex w-fit items-center rounded-lg border border-white/10 bg-[#0B0B0C] px-3 py-1 text-xs font-medium text-zinc-300">
                    Verification: {formatStatusText(activeMatch.verificationStatus)}
                  </span>
                </div>

                {/* Side-by-Side Photo Comparison */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Link
                    to={lostItem ? `/browse/${lostItem.id}` : '/browse'}
                    className="group overflow-hidden rounded-xl border border-white/10 bg-[#0B0B0C] transition-colors hover:border-white/25"
                  >
                    <p className="px-3.5 pt-3 text-xs font-semibold text-zinc-300">
                      Your Lost Item Photo
                    </p>
                    <div className="p-3">
                      <ItemImage
                        src={lostItem?.imageUrl ?? ''}
                        alt={lostItem?.name ?? 'Lost item'}
                        className="h-44 w-full rounded-lg border border-white/10"
                      />
                      <p className="mt-2.5 text-[11px] text-zinc-400">
                        Reported{' '}
                        {lostItem
                          ? new Date(lostItem.dateTime).toLocaleString()
                          : ''}
                      </p>
                    </div>
                  </Link>

                  <Link
                    to={foundItem ? `/browse/${foundItem.id}` : '/browse'}
                    className="group overflow-hidden rounded-xl border-2 border-[#C6F432]/60 bg-[#C6F432]/[0.03] transition-colors hover:border-[#C6F432]"
                  >
                    <p className="px-3.5 pt-3 text-xs font-semibold text-[#C6F432]">
                      Found Item Photo
                    </p>
                    <div className="p-3">
                      <div className="relative overflow-hidden rounded-lg border border-white/10">
                        <ItemImage
                          src={foundItem?.imageUrl ?? ''}
                          alt={foundItem?.name ?? 'Found item'}
                          className="h-44 w-full"
                        />
                        <div
                          aria-hidden="true"
                          className="animate-scan-sweep pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-[#C6F432]/25 to-transparent"
                        >
                          <div className="h-[2px] w-full bg-[#C6F432] shadow-[0_0_10px_#C6F432]" />
                        </div>
                      </div>
                      <p className="mt-2.5 text-[11px] text-zinc-400">
                        Logged{' '}
                        {foundItem
                          ? `${new Date(foundItem.dateTime).toLocaleDateString()} · ${foundItem.location}`
                          : ''}
                      </p>
                    </div>
                  </Link>
                </div>

                {/* Why AI flagged this match */}
                <div className="rounded-xl border border-white/10 bg-[#0B0B0C] p-4">
                  <h4 className="text-xs font-semibold text-white">
                    Why AI flagged this match
                  </h4>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {activeMatch.reasons.map((reason, idx) => {
                      const Icon =
                        idx === 0
                          ? Tag
                          : idx === 1
                            ? MapPin
                            : idx === 2
                              ? Clock
                              : CheckCircle2;
                      return (
                        <div
                          key={idx}
                          className="flex items-start gap-2 text-xs text-zinc-300"
                        >
                          <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6F432]" />
                          <span>{reason}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                  {activeMatch.verificationStatus !== 'verified' ? (
                    <button
                      type="button"
                      onClick={() => handleDismissMatch(activeMatch.id)}
                      className="text-xs font-medium text-zinc-400 hover:text-rose-400 transition-colors"
                    >
                      Not my item
                    </button>
                  ) : (
                    <span />
                  )}

                  {activeMatch.verificationStatus === 'verified' ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6F432]">
                      <CheckCircle2 className="h-4 w-4" />
                      Ownership Verified
                    </span>
                  ) : activeMatch.verificationStatus === 'pending_admin_review' ? (
                    <div className="flex items-center gap-2.5">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleStartOrContinue(activeMatch.id)}
                      >
                        View Transcript
                      </Button>
                      <Link to="/admin">
                        <Button size="sm">Review in Admin</Button>
                      </Link>
                    </div>
                  ) : (
                    <Button onClick={() => handleStartOrContinue(activeMatch.id)}>
                      <ShieldCheck className="h-4 w-4" />
                      {activeMatch.verificationStatus === 'in_progress'
                        ? 'Continue Ownership Verification'
                        : 'Start Ownership Verification'}
                    </Button>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
