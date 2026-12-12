import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  LayoutGrid,
  PlusCircle,
  ShieldCheck,
  Shield,
  Settings,
  HelpCircle,
  X,
  ArrowRight,
} from 'lucide-react';
import { useAppStore } from '../../context/AppContext';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_ROUTES = [
  { to: '/dashboard', label: 'Go to Dashboard', icon: LayoutGrid },
  { to: '/report?type=lost', label: 'Report Lost Item', icon: PlusCircle },
  { to: '/report?type=found', label: 'Report Found Item', icon: PlusCircle },
  { to: '/browse', label: 'Browse Campus Items', icon: Search },
  { to: '/matches', label: 'AI Matching Dashboard', icon: Sparkles },
  { to: '/verify', label: 'Ownership Verification', icon: ShieldCheck },
  { to: '/admin', label: 'Admin Operations Console', icon: Shield },
  { to: '/settings', label: 'Account & Settings', icon: Settings },
  { to: '/help', label: 'Help, FAQ & Campus Desks', icon: HelpCircle },
];

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { items, runMatchingScan } = useAppStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const matchingItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 4);
    return items
      .filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [items, query]);

  const matchingRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_ROUTES;
    return QUICK_ROUTES.filter((r) => r.label.toLowerCase().includes(q));
  }, [query]);

  if (!open) return null;

  const go = (to: string) => {
    onClose();
    setQuery('');
    navigate(to);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#121216] text-white shadow-2xl animate-fade-up">
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3">
          <Search className="h-4 w-4 text-[#C6F432]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items, pages, or run AI scan..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {/* Quick Action: Run AI Scan */}
          <div>
            <button
              type="button"
              onClick={() => {
                onClose();
                void runMatchingScan();
                navigate('/matches');
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[#C6F432]/30 bg-[#C6F432]/10 px-3.5 py-2.5 text-left text-xs font-semibold text-[#C6F432] hover:bg-[#C6F432]/15"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Run AI Matching Scan Now
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Matching Items */}
          {matchingItems.length > 0 && (
            <div>
              <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Campus Items
              </p>
              <ul className="mt-1.5 space-y-1">
                {matchingItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => go(`/browse/${item.id}`)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-white/[0.06]"
                    >
                      <span className="truncate font-medium text-white">
                        {item.name}
                      </span>
                      <span className="ml-2 shrink-0 text-[11px] text-zinc-400">
                        {item.type.toUpperCase()} · {item.location}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Pages */}
          {matchingRoutes.length > 0 && (
            <div>
              <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Navigation
              </p>
              <ul className="mt-1.5 space-y-1">
                {matchingRoutes.map((route) => {
                  const Icon = route.icon;
                  return (
                    <li key={route.to}>
                      <button
                        type="button"
                        onClick={() => go(route.to)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                      >
                        <Icon className="h-3.5 w-3.5 text-zinc-400" />
                        <span>{route.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
