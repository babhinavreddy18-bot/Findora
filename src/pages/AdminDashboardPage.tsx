import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, RotateCcw, CheckCircle2, Download } from 'lucide-react';
import { useAppStore } from '../context/AppContext';
import { dataService } from '../services/dataService';
import type { UserProfile } from '../types';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
  ItemStatusBadge,
  ReportTypeBadge,
  VerificationStatusBadge,
} from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorBanner } from '../components/ui/ErrorBanner';

type AdminTab = 'claims' | 'reports' | 'users';

const WEEKLY_DATA = [
  { day: 'Mon', found: 64, reunited: 52 },
  { day: 'Tue', found: 78, reunited: 68 },
  { day: 'Wed', found: 54, reunited: 46 },
  { day: 'Thu', found: 88, reunited: 76 },
  { day: 'Fri', found: 72, reunited: 62 },
  { day: 'Sat', found: 46, reunited: 38 },
  { day: 'Sun', found: 40, reunited: 32 },
];

export function AdminDashboardPage() {
  const {
    items,
    matches,
    verifications,
    loading,
    error,
    refresh,
    resetDemo,
    updateMatchVerificationStatus,
    deleteReport,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('claims');
  const [storedProfiles, setStoredProfiles] = useState<UserProfile[]>([]);
  const [userRoles, setUserRoles] = useState<
    Record<string, 'Member' | 'Staff' | 'Admin'>
  >({});

  useEffect(() => {
    void dataService.loadUserProfiles().then(setStoredProfiles);
  }, []);

  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;
  const recoveredCount = items.filter((i) => i.status === 'recovered').length;
  const recoveryRate =
    items.length > 0 ? Math.round((recoveredCount / items.length) * 100) : 0;

  const pendingClaims = matches.filter(
    (m) =>
      m.verificationStatus === 'pending_admin_review' ||
      m.verificationStatus === 'in_progress' ||
      m.verificationStatus === 'unverified'
  );

  const manualReviewCount = matches.filter(
    (m) => m.verificationStatus === 'pending_admin_review'
  ).length;

  const directoryUsers = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        email: string;
        reports: number;
        authProvider: string;
        defaultRole: 'Member' | 'Staff' | 'Admin';
      }
    >();

    for (const p of storedProfiles) {
      map.set(p.email, {
        name: p.fullName,
        email: p.email,
        reports: 0,
        authProvider: p.authProvider,
        defaultRole: p.role,
      });
    }

    for (const item of items) {
      const existing = map.get(item.reporterEmail);
      const isDesk =
        item.reporterEmail.includes('desk') ||
        item.reporterEmail.includes('security') ||
        item.reporterEmail.includes('facilities') ||
        item.reporterEmail.includes('athletics');
      if (existing) {
        existing.reports += 1;
      } else {
        map.set(item.reporterEmail, {
          name: item.reporterName,
          email: item.reporterEmail,
          reports: 1,
          authProvider: 'campus',
          defaultRole: isDesk ? 'Staff' : 'Member',
        });
      }
    }
    return Array.from(map.values());
  }, [items, storedProfiles]);

  const handleExportCsv = () => {
    const header = ['ID', 'Type', 'Name', 'Category', 'Location', 'Status', 'Reporter', 'DateTime'];
    const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = items.map((i) =>
      [i.id, i.type, i.name, i.category, i.location, i.status, i.reporterName, i.dateTime]
        .map(escape)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `findora-reports-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={refresh} />}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:border-white/20">
          <p className="text-xs font-medium text-zinc-400">Total lost items</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">
            {lostCount}
          </p>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            Active &amp; archived owner reports
          </p>
        </Card>

        <Card className="hover:border-white/20">
          <p className="text-xs font-medium text-zinc-400">Total found items</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">
            {foundCount}
          </p>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            Logged across campus desks
          </p>
        </Card>

        <Card className="border-[#C6F432]/40 bg-gradient-to-b from-[#C6F432]/[0.06] to-[#121216]">
          <p className="text-xs font-medium text-[#C6F432]">
            Successful recoveries
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#C6F432]">
            {recoveredCount}
          </p>
          <p className="mt-1.5 text-[11px] text-zinc-400">
            {recoveryRate}% recovery rate
          </p>
        </Card>

        <Card className="hover:border-white/20">
          <p className="text-xs font-medium text-zinc-400">
            Pending verification
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">
            {pendingClaims.length}
          </p>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            {manualReviewCount} flagged for manual review
          </p>
        </Card>
      </div>

      {/* Weekly Recovery Analytics */}
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Weekly Recovery Analytics
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Found items logged vs. verified handovers (Mon–Sun)
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
              Found Logged
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C6F432]" />
              Reunited
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-7 items-end gap-3 pt-2 sm:gap-6">
          {WEEKLY_DATA.map((d) => (
            <div key={d.day} className="flex flex-col items-center gap-2">
              <div className="flex h-32 items-end gap-1.5">
                <div
                  title={`${d.day} Found: ${d.found}`}
                  className="w-3 rounded-t-full bg-white/15 transition-all hover:bg-white/25 sm:w-3.5"
                  style={{ height: `${d.found}%` }}
                />
                <div
                  title={`${d.day} Reunited: ${d.reunited}`}
                  className="w-3 rounded-t-full bg-[#C6F432] shadow-[0_0_12px_rgba(198,244,50,0.25)] transition-all hover:bg-[#d5fa5c] sm:w-3.5"
                  style={{ height: `${d.reunited}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-zinc-400">
                {d.day}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Pending Claims & Handovers + Tabbed Management */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/[0.08] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-semibold text-white">
            Pending Claims &amp; Handovers
          </h3>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'claims', label: 'Review Claims' },
                { key: 'reports', label: 'Review Reports' },
                { key: 'users', label: 'Manage Users' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.key
                    ? 'bg-[#C6F432] font-semibold text-[#0B0B0C]'
                    : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleExportCsv}
              className="ml-1 inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              title="Export reports as CSV"
            >
              <Download className="h-3 w-3" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => void resetDemo()}
              className="ml-1 inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              title="Reset demo records"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        {/* TAB 1: Review Claims */}
        {activeTab === 'claims' && (
          <>
            {loading ? (
              <div className="space-y-3 p-5">
                <div className="h-14 animate-pulse rounded-lg bg-white/[0.05]" />
                <div className="h-14 animate-pulse rounded-lg bg-white/[0.05]" />
              </div>
            ) : pendingClaims.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<CheckCircle2 className="h-5 w-5" />}
                  title="No pending claims"
                  description="All verification claims have been reviewed."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[11px] font-medium text-zinc-500">
                      <th className="px-5 py-3">Claim</th>
                      <th className="px-5 py-3">Item</th>
                      <th className="px-5 py-3">Claimant</th>
                      <th className="px-5 py-3">AI Score</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {pendingClaims.map((match) => {
                      const lostItem = items.find((i) => i.id === match.lostItemId);
                      const session = verifications.find(
                        (v) => v.matchId === match.id
                      );

  return (
                        <tr key={match.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3.5 text-xs font-mono text-zinc-500">
                            #{match.id.slice(-6).toUpperCase()}
                          </td>
                          <td className="px-5 py-3.5">
                            <Link
                              to={lostItem ? `/browse/${lostItem.id}` : '/matches'}
                              className="text-xs font-semibold text-white hover:text-[#C6F432]"
                            >
                              {lostItem?.name ?? 'Matched Item'}
                            </Link>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-zinc-400">
                            {session?.claimantName ??
                              lostItem?.reporterName ??
                              'Claimant'}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="rounded-md bg-[#C6F432]/15 px-2 py-0.5 text-[11px] font-semibold text-[#C6F432]">
                              {match.confidence}%
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <VerificationStatusBadge
                              status={match.verificationStatus}
                            />
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                className="whitespace-nowrap"
                                onClick={() =>
                                  updateMatchVerificationStatus(
                                    match.id,
                                    'verified',
                                    'Handover approved by administrator.'
                                  )
                                }
                              >
                                Approve Handover
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                  updateMatchVerificationStatus(
                                    match.id,
                                    'rejected',
                                    'Claim rejected by administrator.'
                                  )
                                }
                              >
                                Reject
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* TAB 2: Review Reports */}
        {activeTab === 'reports' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] font-medium text-zinc-500">
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      <Link
                        to={`/browse/${item.id}`}
                        className="text-xs font-semibold text-white hover:text-[#C6F432]"
                      >
                        {item.name}
                      </Link>
                      <p className="text-[11px] text-zinc-500">
                        {item.reporterName}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <ReportTypeBadge type={item.type} />
                    </td>
                    <td className="px-5 py-3 text-xs text-zinc-400">
                      {item.category}
                    </td>
                    <td className="px-5 py-3 text-xs text-zinc-400">
                      {item.location}
                    </td>
                    <td className="px-5 py-3">
                      <ItemStatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteReport(item.id)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: Manage Users */}
        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] font-medium text-zinc-500">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Auth</th>
                  <th className="px-5 py-3">Reports Logged</th>
                  <th className="px-5 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {directoryUsers.map((u) => {
                  const role = userRoles[u.email] ?? u.defaultRole;
  return (
                    <tr key={u.email} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3 text-xs font-semibold text-white">
                        {u.name}
                      </td>
                      <td className="px-5 py-3 text-xs text-zinc-400">
                        {u.email}
                      </td>
                      <td className="px-5 py-3">
                        <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-medium uppercase text-[#C6F432]">
                          {u.authProvider}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-zinc-400">
                        {u.reports}
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={role}
                          onChange={(e) => {
                            const nextRole = e.target.value as
                              | 'Member'
                              | 'Staff'
                              | 'Admin';
                            setUserRoles((prev) => ({
                              ...prev,
                              [u.email]: nextRole,
                            }));
                            void dataService.updateUserRole(u.email, nextRole);
                          }}
                          aria-label={`Role for ${u.name}`}
                          className="rounded-lg border border-white/15 bg-[#0B0B0C] px-2.5 py-1 text-xs text-zinc-200 focus:border-[#C6F432] focus:outline-none"
                        >
                          <option value="Member">Member</option>
                          <option value="Staff">Staff</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
