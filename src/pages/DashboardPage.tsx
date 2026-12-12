import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  PlusCircle,
  PackageCheck,
  Search,
  RefreshCw,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { CampusHotspots } from '../components/dashboard/CampusHotspots';
import { QuickStartGuide } from '../components/dashboard/QuickStartGuide';
import { ItemImage } from '../components/ui/ItemImage';
import { DashboardSkeleton } from '../components/ui/Skeleton';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { EmptyState } from '../components/ui/EmptyState';
import { APP_CONFIG } from '../config/app';
import { getStoredUser } from '../lib/auth';

type ItemFilter = 'all' | 'lost' | 'found' | 'matched' | 'recovered';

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
    runMatchingScan,
  } = useAppStore();

  const user = getStoredUser();
  const firstName = user?.name.split(' ')[0] || 'Aarav';

  const [itemFilter, setItemFilter] = useState<ItemFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showGuide, setShowGuide] = useState<boolean>(() => {
    try {
      return localStorage.getItem('findora_guide_hidden') !== '1';
    } catch {
      return true;
    }
  });

  const dismissGuide = () => {
    setShowGuide(false);
    try {
      localStorage.setItem('findora_guide_hidden', '1');
    } catch {
      // Ignore
    }
  };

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
  const recoveryRate =
    items.length > 0 ? Math.round((recoveredItems.length / items.length) * 100) : 0;

  const topMatches = useMemo(
    () =>
      [...potentialMatches]
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 2),
    [potentialMatches]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...items]
      .filter((item) => {
        if (itemFilter === 'lost' && item.type !== 'lost') return false;
        if (itemFilter === 'found' && item.type !== 'found') return false;
        if (itemFilter === 'matched' && item.status !== 'matched') return false;
        if (itemFilter === 'recovered' && item.status !== 'recovered') return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 6);
  }, [items, itemFilter, searchQuery]);

  const activeTimelineItem =
    items.find((i) => i.id === selectedItemId) ??
    items.find((i) => i.id === topMatches[0]?.lostItemId) ??
    items[0];

  const activeTimelineMatch = matches.find(
    (m) =>
      m.lostItemId === activeTimelineItem?.id ||
      m.foundItemId === activeTimelineItem?.id
  );

  const recentNotifications = activities.slice(0, 4);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const handleStartVerification = (matchId: string) => {
    const session = startVerificationForMatch(matchId);
    navigate(`/verify?session=${session.id}`);
  };

  const handleQuickScan = async () => {
    setScanning(true);
    setScanMessage(null);
    try {
      const res = await runMatchingScan();
      setScanMessage(
        res.newMatchesCount > 0
          ? `AI scan found ${res.newMatchesCount} new candidate match${res.newMatchesCount > 1 ? 'es' : ''}.`
          : 'All campus reports scanned — up to date.'
      );
    } finally {
      setScanning(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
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

      {/* Interactive Welcome & Live Pulse Header */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-r from-[#161813] via-[#121216] to-[#121216] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.45)] sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#C6F432]/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C6F432]/30 bg-[#C6F432]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#C6F432]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432] animate-pulse" />
              Live · {user?.universityName ?? APP_CONFIG.institution} Server
            </div>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-white">
              Welcome back, {firstName}
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              {potentialMatches.length} AI match
              {potentialMatches.length === 1 ? ' is' : 'es are'} ready for review ·{' '}
              {inProgressVerifications.length} verification
              {inProgressVerifications.length === 1 ? '' : 's'} active
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              size="md"
              loading={scanning}
              onClick={() => void handleQuickScan()}
            >
              <Sparkles className="h-4 w-4 text-[#C6F432]" />
              {scanning ? 'Scanning...' : 'Run AI Scan'}
            </Button>
            <Link to="/report?type=lost">
              <Button variant="primary" size="md">
                <PlusCircle className="h-4 w-4" />
                Report Lost Item
              </Button>
            </Link>
            <Link to="/report?type=found">
              <Button variant="secondary" size="md">
                <PackageCheck className="h-4 w-4 text-zinc-400" />
                Report Found
              </Button>
            </Link>
          </div>
        </div>

        {scanMessage && (
          <div className="relative mt-4 flex items-center justify-between rounded-lg border border-[#C6F432]/30 bg-[#C6F432]/10 px-3.5 py-2 text-xs font-medium text-[#C6F432]">
            <span>{scanMessage}</span>
            <Link to="/matches" className="underline">
              Inspect matches →
            </Link>
          </div>
        )}
      </div>

      {/* Interactive Quick Start Guide & 30s Tour */}
      {showGuide ? (
        <QuickStartGuide onDismiss={dismissGuide} />
      ) : (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setShowGuide(true);
              try {
                localStorage.removeItem('findora_guide_hidden');
              } catch {
                // Ignore
              }
            }}
            className="text-xs font-medium text-zinc-400 hover:text-[#C6F432]"
          >
            Show 4-Step Quick Guide
          </button>
        </div>
      )}

      {/* 4 Interactive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setItemFilter('lost')}
          className="text-left group"
        >
          <Card
            className={`h-full transition-all group-hover:-translate-y-0.5 ${
              itemFilter === 'lost' ? 'border-[#C6F432]/60' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-400">Active lost reports</p>
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C6F432]" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-white">
              <AnimatedCounter value={activeLost.length} />
            </p>
            <p className="mt-1.5 text-[11px] text-zinc-500 line-clamp-1">
              Click to filter lost items
            </p>
          </Card>
        </button>

        <Link to="/matches" className="group block">
          <Card className="h-full border-[#C6F432]/40 bg-gradient-to-b from-[#C6F432]/[0.08] to-[#121216] transition-all group-hover:-translate-y-0.5 group-hover:border-[#C6F432]/80">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#C6F432]">Potential AI matches</p>
              <Sparkles className="h-3.5 w-3.5 text-[#C6F432]" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <p className="text-2xl font-bold tracking-tight text-white">
                <AnimatedCounter value={potentialMatches.length} />
              </p>
              {maxConfidence > 0 && (
                <span className="text-[11px] font-semibold text-[#C6F432]">
                  Peak {maxConfidence}%
                </span>
              )}
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#C6F432] transition-all duration-500"
                style={{ width: `${Math.max(15, maxConfidence)}%` }}
              />
            </div>
          </Card>
        </Link>

        <Link to="/verify" className="group block">
          <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-[#C6F432]/40">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-400">
                Verification in progress
              </p>
              <ShieldCheck className="h-3.5 w-3.5 text-zinc-500 group-hover:text-[#C6F432]" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-white">
              <AnimatedCounter value={inProgressVerifications.length} />
            </p>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Open verification workspace →
            </p>
          </Card>
        </Link>

        <button
          type="button"
          onClick={() => setItemFilter('recovered')}
          className="text-left group"
        >
          <Card
            className={`h-full transition-all group-hover:-translate-y-0.5 ${
              itemFilter === 'recovered' ? 'border-[#C6F432]/60' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-400">Items recovered</p>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#C6F432]" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <p className="text-2xl font-bold tracking-tight text-[#C6F432]">
                <AnimatedCounter value={recoveredItems.length} />
              </p>
              <span className="text-[11px] text-zinc-400">
                {recoveryRate}% rate
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-zinc-500 line-clamp-1">
              {recoveredItems[0]?.name ?? 'Click to filter recovered'}
            </p>
          </Card>
        </button>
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
                  description="Run an AI Scan above or report a lost/found item to surface candidate pairs."
                />
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {topMatches.map((match) => {
                  const lostItem = items.find((i) => i.id === match.lostItemId);
                  const foundItem = items.find((i) => i.id === match.foundItemId);
                  return (
                    <div
                      key={match.id}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B0B0C] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6F432]/50"
                    >
                      <div className="flex gap-3.5">
                        <ItemImage
                          src={foundItem?.imageUrl || lostItem?.imageUrl || ''}
                          alt={lostItem?.name ?? 'Matched item'}
                          className="h-16 w-16 shrink-0 rounded-lg border border-white/10"
                        />
                        <div className="min-w-0 flex-1">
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

                      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#C6F432]"
                          style={{ width: `${match.confidence}%` }}
                        />
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-3">
                        <Link
                          to={`/matches?focus=${match.id}`}
                          className="text-xs font-medium text-zinc-400 hover:text-white"
                        >
                          Compare Photos
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleStartVerification(match.id)}
                          className="text-xs font-semibold text-[#C6F432] hover:underline"
                        >
                          Start Verification →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Interactive Reported Items with Filter Tabs & Quick Search */}
          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-white/[0.08] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Campus Reported Items
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Click any item to inspect its live recovery timeline
                </p>
              </div>
              <Link
                to="/report"
                className="text-xs font-semibold text-[#C6F432] hover:underline"
              >
                + New report
              </Link>
            </div>

            <div className="flex flex-col gap-3 border-b border-white/[0.06] bg-[#0B0B0C]/60 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'lost', label: 'Lost' },
                    { key: 'found', label: 'Found' },
                    { key: 'matched', label: 'Matched' },
                    { key: 'recovered', label: 'Recovered' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setItemFilter(tab.key)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      itemFilter === tab.key
                        ? 'bg-[#C6F432] text-[#0B0B0C]'
                        : 'bg-white/[0.05] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative sm:w-48">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Quick filter..."
                  className="w-full rounded-lg border border-white/10 bg-[#121216] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                />
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<PlusCircle className="h-5 w-5" />}
                  title="No items in this filter"
                  description="Switch filters or log a new lost or found item."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setItemFilter('all');
                        setSearchQuery('');
                      }}
                    >
                      Reset Filter
                    </Button>
                  }
                />
              </div>
            ) : (
              <ul className="divide-y divide-white/[0.06]">
                {filteredItems.map((item) => {
                  const isSelected = activeTimelineItem?.id === item.id;
                  return (
                    <li
                      key={item.id}
                      onClick={() => setSelectedItemId(item.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#C6F432]/[0.05]'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <ItemImage
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-11 w-11 shrink-0 rounded-lg border border-white/10"
                          />
                          <div className="min-w-0">
                            <Link
                              to={`/browse/${item.id}`}
                              className="block truncate text-sm font-semibold text-white hover:text-[#C6F432]"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 truncate text-xs text-zinc-400">
                              {item.location} ·{' '}
                              {new Date(item.dateTime).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0">{statusPill(item.status)}</div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        {/* Right 4 columns */}
        <div className="space-y-6 lg:col-span-4">
          {/* Interactive Recovery Progress Timeline */}
          <Card className="border-[#C6F432]/25">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Recovery Progress
              </h3>
              <Clock className="h-4 w-4 text-[#C6F432]" />
            </div>
            {activeTimelineItem && (
              <p className="mt-1 truncate text-xs font-medium text-[#C6F432]">
                {activeTimelineItem.name}
              </p>
            )}

            <ol className="mt-4 space-y-4 border-l-2 border-white/15 pl-4">
              <li>
                <p className="text-xs font-semibold text-white">
                  1. Report Logged
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  {activeTimelineItem
                    ? new Date(activeTimelineItem.createdAt).toLocaleString()
                    : 'Waiting for first report'}
                </p>
              </li>

              <li>
                <p
                  className={`text-xs font-semibold ${
                    activeTimelineMatch ? 'text-[#C6F432]' : 'text-zinc-500'
                  }`}
                >
                  2. AI Visual Match (
                  {activeTimelineMatch
                    ? `${activeTimelineMatch.confidence}%`
                    : 'Scanning'}
                  )
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  {activeTimelineMatch
                    ? new Date(activeTimelineMatch.createdAt).toLocaleString()
                    : 'No candidate pair linked yet'}
                </p>
              </li>

              <li>
                <p className="text-xs font-semibold text-white">
                  3. Ownership Verification
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  {activeTimelineMatch?.verificationStatus === 'verified'
                    ? 'Verified & ready for pickup'
                    : activeTimelineMatch
                      ? 'Next step — complete proof'
                      : 'Pending match detection'}
                </p>
              </li>
            </ol>

            {activeTimelineMatch &&
              activeTimelineMatch.verificationStatus !== 'verified' && (
                <Button
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => handleStartVerification(activeTimelineMatch.id)}
                >
                  Verify This Item
                </Button>
              )}
          </Card>

          {/* Campus Hotspots */}
          <CampusHotspots items={items} />

          {/* Live Notifications Feed */}
          <Card id="notifications">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Recent Activity
              </h3>
              <button
                type="button"
                onClick={() => void handleRefresh()}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#C6F432] hover:underline"
              >
                <RefreshCw
                  className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`}
                />
                Sync
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {recentNotifications.length === 0 ? (
                <p className="text-xs text-zinc-500">No recent notifications.</p>
              ) : (
                recentNotifications.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-lg border border-white/[0.08] bg-[#0B0B0C] p-3 transition-colors hover:border-white/20"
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
        </div>
      </div>
    </div>
  );
}
