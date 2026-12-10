import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, PlusCircle, PackageCheck } from 'lucide-react';
import { useAppStore } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ItemImage } from '../components/ui/ItemImage';
import { DashboardSkeleton } from '../components/ui/Skeleton';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { EmptyState } from '../components/ui/EmptyState';
import { APP_CONFIG } from '../config/app';
import { getStoredUser } from '../lib/auth';

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    items,
    matches,
    verifications,
    activities,
    loading,
    error,
    refresh,
    startVerificationForMatch,
  } = useAppStore();

  const user = getStoredUser();
  const firstName = user?.name.split(' ')[0] || 'Maya';

  if (loading) {
    return <DashboardSkeleton />;
  }

  const activeLost = items.filter(
    (i) => i.type === 'lost' && i.status !== 'recovered'
  );
  const potentialMatches = matches.filter(
    (m) => m.verificationStatus !== 'verified' && m.verificationStatus !== 'rejected'
  );
  const maxConfidence = potentialMatches.reduce(
    (max, m) => (m.confidence > max ? m.confidence : max),
    0
  );
  const inProgressVerifications = verifications.filter(
    (v) => v.status === 'in_progress' || v.status === 'pending_admin_review'
  );
  const recoveredItems = items.filter((i) => i.status === 'recovered');

  const topMatches = [...potentialMatches]
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 2);

  const reportedItems = [...items]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const recentNotifications = activities.slice(0, 3);
  const leadMatch = topMatches[0] ?? matches[0];
  const leadLostItem = items.find((i) => i.id === leadMatch?.lostItemId);

  const handleStartVerification = (matchId: string) => {
    const session = startVerificationForMatch(matchId);
    navigate(`/verify?session=${session.id}`);
  };

  const statusPill = (status: string) => {
    if (status === 'matched') {
      return (
        <span className="rounded-md border border-[#C6F432]/30 bg-[#C6F432]/15 px-2.5 py-1 text-[11px] font-semibold text-[#C6F432]">
          Match Found
        </span>
      );
    }
    if (status === 'verification_pending') {
      return (
        <span className="rounded-md border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
          Pending Review
        </span>
      );
    }
    if (status === 'recovered') {
      return (
        <span className="rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
          Reunited
        </span>
      );
    }
    return (
      <span className="rounded-md border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
        Open
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={refresh} />}

      {/* Welcome Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {user?.universityName ?? APP_CONFIG.institution} Server · {potentialMatches.length} AI match
            {potentialMatches.length === 1 ? ' is' : 'es are'} ready for your review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/report?type=lost">
            <Button variant="primary" size="md">
              <PlusCircle className="h-4 w-4" />
              Report Lost Item
            </Button>
          </Link>
          <Link to="/report?type=found">
            <Button variant="secondary" size="md">
              <PackageCheck className="h-4 w-4 text-zinc-400" />
              Report Found Item
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:border-white/20">
          <p className="text-xs font-medium text-zinc-400">Active lost reports</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">
            {activeLost.length}
          </p>
          <p className="mt-1.5 text-[11px] text-zinc-500 line-clamp-1">
            {activeLost
              .slice(0, 2)
              .map((i) => i.name.split(' ')[0])
              .join(' & ') || 'No active lost reports'}
          </p>
        </Card>

        <Card className="border-[#C6F432]/40 bg-gradient-to-b from-[#C6F432]/[0.06] to-[#121216]">
          <p className="text-xs font-medium text-[#C6F432]">Potential AI matches</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">
            {potentialMatches.length}
          </p>
          <p className="mt-1.5 text-[11px] text-zinc-400">
            {maxConfidence > 0
              ? `Up to ${maxConfidence}% confidence`
              : 'No matches yet'}
          </p>
        </Card>

        <Card className="hover:border-white/20">
          <p className="text-xs font-medium text-zinc-400">Verification in progress</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">
            {inProgressVerifications.length}
          </p>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            Awaiting desk confirmation
          </p>
        </Card>

        <Card className="hover:border-white/20">
          <p className="text-xs font-medium text-zinc-400">Items recovered</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#C6F432]">
            {recoveredItems.length}
          </p>
          <p className="mt-1.5 text-[11px] text-zinc-500 line-clamp-1">
            {recoveredItems[0]?.name ?? 'None recovered yet'}
          </p>
        </Card>
      </div>

      {/* Main 12-col Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 columns */}
        <div className="space-y-6 lg:col-span-8">
          {/* Top Potential AI Matches */}
          <Card>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#C6F432]" />
                <h3 className="text-sm font-semibold text-white">
                  Top Potential AI Matches
                </h3>
              </div>
              <Link
                to="/matches"
                className="text-xs font-medium text-[#C6F432] hover:underline"
              >
                View all matches
              </Link>
            </div>

            {topMatches.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={<Sparkles className="h-5 w-5" />}
                  title="No pending AI matches"
                  description="Candidate matches appear here automatically when lost and found reports overlap."
                />
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {topMatches.map((match, idx) => {
                  const lostItem = items.find((i) => i.id === match.lostItemId);
                  const foundItem = items.find((i) => i.id === match.foundItemId);
                  return (
                    <div
                      key={match.id}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B0B0C] p-4 transition-all hover:border-[#C6F432]/40"
                    >
                      <div className="flex gap-3.5">
                        <ItemImage
                          src={foundItem?.imageUrl || lostItem?.imageUrl || ''}
                          alt={lostItem?.name ?? 'Matched item'}
                          className="h-16 w-16 shrink-0 rounded-lg border border-white/10"
                        />
                        <div className="min-w-0">
                          <span className="inline-block rounded-md bg-[#C6F432]/15 px-2 py-0.5 text-[10px] font-semibold text-[#C6F432]">
                            {match.confidence}% AI Match
                          </span>
                          <p className="mt-1 text-sm font-semibold text-white line-clamp-2">
                            {lostItem?.name ?? 'Matched Item'}
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-400 line-clamp-1">
                            {foundItem?.location ?? 'Campus Desk'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
                        <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
                          {match.verificationStatus === 'unverified'
                            ? 'Unverified'
                            : match.verificationStatus.replace(/_/g, ' ')}
                        </span>

                        {idx === 0 ? (
                          <button
                            type="button"
                            onClick={() => handleStartVerification(match.id)}
                            className="text-xs font-semibold text-[#C6F432] hover:underline"
                          >
                            Start Verification
                          </button>
                        ) : (
                          <Link
                            to={`/matches?focus=${match.id}`}
                            className="text-xs font-semibold text-[#C6F432] hover:underline"
                          >
                            Compare Photos
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Your Reported Items */}
          <Card padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <h3 className="text-sm font-semibold text-white">
                Your Reported Items
              </h3>
              <Link
                to="/report"
                className="text-xs font-medium text-[#C6F432] hover:underline"
              >
                + New report
              </Link>
            </div>

            {reportedItems.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<PlusCircle className="h-5 w-5" />}
                  title="No reported items"
                  description="Log a lost or found item to track it here."
                />
              </div>
            ) : (
              <ul className="divide-y divide-white/[0.06]">
                {reportedItems.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/browse/${item.id}`}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-white/[0.03]"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <ItemImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-11 w-11 shrink-0 rounded-lg border border-white/10"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {item.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-zinc-400">
                            {item.location} · {new Date(item.dateTime).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0">{statusPill(item.status)}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Right 4 columns */}
        <div className="space-y-6 lg:col-span-4">
          {/* Recent Notifications */}
          <Card id="notifications">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Recent Notifications
              </h3>
              <Link
                to="/matches"
                className="text-xs font-medium text-[#C6F432] hover:underline"
              >
                See all
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {recentNotifications.length === 0 ? (
                <p className="text-xs text-zinc-500">No recent notifications.</p>
              ) : (
                recentNotifications.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-lg border border-white/[0.08] bg-[#0B0B0C] p-3"
                  >
                    <div className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6F432]" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white">
                          {act.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-400 line-clamp-2">
                          {act.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Recovery Progress Timeline */}
          <Card>
            <h3 className="text-sm font-semibold text-white">
              Recovery Progress
            </h3>

            <ol className="mt-4 space-y-4 border-l-2 border-white/10 pl-4">
              <li>
                <p className="text-xs font-semibold text-white">
                  Report Logged {leadLostItem ? `(${leadLostItem.name.slice(0, 18)})` : ''}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  {leadLostItem
                    ? new Date(leadLostItem.createdAt).toLocaleString()
                    : 'Waiting for first report'}
                </p>
              </li>

              <li>
                <p className="text-xs font-semibold text-[#C6F432]">
                  AI Visual Match ({leadMatch ? `${leadMatch.confidence}%` : '--'})
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  {leadMatch
                    ? new Date(leadMatch.createdAt).toLocaleString()
                    : 'Pending candidate match'}
                </p>
              </li>

              <li>
                <p className="text-xs font-semibold text-white">
                  Ownership Verification
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  {leadMatch?.verificationStatus === 'verified'
                    ? 'Verified & ready for pickup'
                    : 'Next step — complete proof'}
                </p>
              </li>
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
