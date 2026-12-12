import { MapPin } from 'lucide-react';
import { Card } from '../ui/Card';
import type { ReportedItem } from '../../types';

export function CampusHotspots({ items }: { items: ReportedItem[] }) {
  const counts = new Map<string, { lost: number; found: number }>();

  for (const item of items) {
    const entry = counts.get(item.location) ?? { lost: 0, found: 0 };
    if (item.type === 'lost') entry.lost += 1;
    else entry.found += 1;
    counts.set(item.location, entry);
  }

  const zones = Array.from(counts.entries())
    .map(([location, c]) => ({
      location,
      lost: c.lost,
      found: c.found,
      total: c.lost + c.found,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 4);

  const maxTotal = Math.max(1, ...zones.map((z) => z.total));

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#C6F432]" />
          <h3 className="text-sm font-semibold text-white">Campus Hotspots</h3>
        </div>
        <span className="text-[11px] text-zinc-400">Lost vs Found</span>
      </div>

      {zones.length === 0 ? (
        <p className="mt-3 text-xs text-zinc-500">No zone activity yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {zones.map((z) => {
            const pct = Math.round((z.total / maxTotal) * 100);
            return (
              <div key={z.location} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-zinc-200">
                    {z.location}
                  </span>
                  <span className="shrink-0 text-[11px] text-zinc-400">
                    {z.lost}L · {z.found}F
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#C6F432]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
