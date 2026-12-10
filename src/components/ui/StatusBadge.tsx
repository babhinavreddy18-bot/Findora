import type { ItemReportType, ItemStatus, MatchVerificationStatus } from '../../types';

export function ReportTypeBadge({ type }: { type: ItemReportType }) {
  const styles =
    type === 'lost'
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
      : 'bg-[#C6F432]/15 text-[#C6F432] border-[#C6F432]/30';

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${styles}`}
    >
      {type}
    </span>
  );
}

export function ItemStatusBadge({ status }: { status: ItemStatus }) {
  const map: Record<ItemStatus, { label: string; styles: string }> = {
    open: {
      label: 'Open',
      styles: 'bg-white/[0.06] text-zinc-300 border-white/10',
    },
    matched: {
      label: 'Potential Match',
      styles: 'bg-[#C6F432]/15 text-[#C6F432] border-[#C6F432]/30',
    },
    verification_pending: {
      label: 'Verification Pending',
      styles: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
    recovered: {
      label: 'Recovered',
      styles: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    },
  };

  const config = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${config.styles}`}
    >
      {config.label}
    </span>
  );
}

export function VerificationStatusBadge({
  status,
}: {
  status: MatchVerificationStatus;
}) {
  const map: Record<MatchVerificationStatus, { label: string; styles: string }> = {
    unverified: {
      label: 'Unverified',
      styles: 'bg-white/[0.06] text-zinc-300 border-white/10',
    },
    in_progress: {
      label: 'In Progress',
      styles: 'bg-[#C6F432]/15 text-[#C6F432] border-[#C6F432]/30',
    },
    pending_admin_review: {
      label: 'Pending Review',
      styles: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
    verified: {
      label: 'Verified',
      styles: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    },
    rejected: {
      label: 'Rejected',
      styles: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    },
  };

  const config = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${config.styles}`}
    >
      {config.label}
    </span>
  );
}
