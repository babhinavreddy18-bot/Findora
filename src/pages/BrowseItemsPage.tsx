import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Calendar, Filter, Package } from 'lucide-react';
import { ITEM_CATEGORIES } from '../config/app';
import { useAppStore } from '../context/AppContext';
import type { ItemReportType } from '../types';
import { Card } from '../components/ui/Card';
import { ItemImage } from '../components/ui/ItemImage';
import { ItemStatusBadge, ReportTypeBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Button } from '../components/ui/Button';

export function BrowseItemsPage() {
  const { items, loading, error, refresh } = useAppStore();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ItemReportType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter)
        return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, query, typeFilter, categoryFilter]);

  const clearFilters = () => {
    setQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={refresh} />}

      {/* Search & Filters */}
      <Card className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by item name, description, or location..."
              className="w-full rounded-lg border border-white/15 bg-[#0B0B0C] py-2 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
              aria-label="Search reported items"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-zinc-500" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-zinc-200 focus:border-[#C6F432] focus:outline-none"
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3">
          <div className="flex items-center gap-1.5" role="group" aria-label="Filter by report type">
            {(['all', 'lost', 'found'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  typeFilter === t
                    ? 'bg-[#C6F432] text-[#0B0B0C]'
                    : 'bg-white/[0.05] text-zinc-400 hover:bg-white/[0.1] hover:text-white'
                }`}
              >
                {t === 'all' ? 'All Items' : `${t} Only`}
              </button>
            ))}
          </div>

          <p className="text-xs text-zinc-400">
            Showing <span className="font-semibold text-white">{filteredItems.length}</span>{' '}
            of {items.length} items
          </p>
        </div>
      </Card>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-xl bg-white/[0.05]" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={<Package className="h-5 w-5" />}
          title="No matching items found"
          description="Try adjusting your search keywords, category, or lost/found filter."
          action={
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <Link key={item.id} to={`/browse/${item.id}`} className="group block">
              <Card
                padding="none"
                className="flex h-full flex-col overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-[#C6F432]/50"
              >
                <div className="relative h-44 w-full overflow-hidden bg-[#18181D]">
                  <ItemImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <ReportTypeBadge type={item.type} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#C6F432]">
                      {item.category}
                    </span>
                    <ItemStatusBadge status={item.status} />
                  </div>

                  <h3 className="mt-1.5 text-sm font-semibold text-white line-clamp-1 group-hover:text-[#C6F432]">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-zinc-400 line-clamp-2">
                    {item.description}
                  </p>

                  <div className="mt-auto space-y-1.5 border-t border-white/[0.08] pt-3 text-xs text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                      <span className="truncate">{item.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                      <span>{new Date(item.dateTime).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
