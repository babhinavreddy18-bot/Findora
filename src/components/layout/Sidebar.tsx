import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  PlusCircle,
  PackageCheck,
  Search,
  Sparkles,
  ShieldCheck,
  Bell,
  Shield,
  Settings,
  HelpCircle,
  X,
  Compass,
  LogOut,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/app';
import { useAppStore } from '../../context/AppContext';
import { getStoredUser, signOutUser } from '../../lib/auth';
import { isSupabaseEnabled } from '../../lib/supabase';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { matches, activities } = useAppStore();
  const location = useLocation();
  const navigate = useNavigate();
  const user = getStoredUser() ?? {
    name: 'Aarav Mehta',
    email: 'aarav.mehta@iitb.ac.in',
    universityId: 'iitb',
    universityName: 'IIT Bombay',
    provider: 'password' as const,
  };

  const activeMatchesCount = matches.filter(
    (m) => m.verificationStatus !== 'verified' && m.verificationStatus !== 'rejected'
  ).length;
  const unreadNotifsCount = Math.min(activities.length, 4);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid, end: true },
    { to: '/report?type=lost', label: 'Report Lost', icon: PlusCircle },
    { to: '/report?type=found', label: 'Report Found', icon: PackageCheck },
    { to: '/browse', label: 'Browse Found', icon: Search },
    {
      to: '/matches',
      label: 'AI Matching',
      icon: Sparkles,
      badge: activeMatchesCount > 0 ? activeMatchesCount : undefined,
      badgeTone: 'neutral' as const,
    },
    { to: '/verify', label: 'Verification', icon: ShieldCheck },
    {
      to: '/dashboard#notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotifsCount > 0 ? unreadNotifsCount : undefined,
      badgeTone: 'lime' as const,
    },
  ];

  const navContent = (
    <div className="flex h-full flex-col border-r border-white/[0.08] bg-[#0B0B0C] text-white">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5">
        <Link to="/" onClick={onClose} className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C6F432] text-[#0B0B0C] shadow-[0_0_16px_rgba(198,244,50,0.25)]">
            <Compass className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">
            {APP_CONFIG.name}
          </span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) => {
                const isReportRoute = item.to.startsWith('/report');
                const active = isReportRoute
                  ? location.pathname === '/report' &&
                    (item.to.includes('type=found')
                      ? location.search.includes('type=found')
                      : !location.search.includes('type=found'))
                  : isActive && !item.to.includes('#');

                return `group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#C6F432]/12 text-[#C6F432]'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                }`;
              }}
            >
              {({ isActive }) => {
                const isReportRoute = item.to.startsWith('/report');
                const active = isReportRoute
                  ? location.pathname === '/report' &&
                    (item.to.includes('type=found')
                      ? location.search.includes('type=found')
                      : !location.search.includes('type=found'))
                  : isActive && !item.to.includes('#');

                return (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 ${
                          active
                            ? 'text-[#C6F432]'
                            : 'text-zinc-500 group-hover:text-zinc-200'
                        }`}
                      />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${
                          item.badgeTone === 'lime'
                            ? 'bg-[#C6F432] text-[#0B0B0C]'
                            : active
                              ? 'bg-[#C6F432]/20 text-[#C6F432]'
                              : 'bg-white/[0.08] text-zinc-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                );
              }}
            </NavLink>
          );
        })}

        <div className="my-3 border-t border-white/[0.08] pt-3 space-y-1">
          <NavLink
            to="/admin"
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#C6F432]/12 text-[#C6F432]'
                  : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Shield
                  className={`h-4 w-4 ${
                    isActive
                      ? 'text-[#C6F432]'
                      : 'text-zinc-500 group-hover:text-zinc-200'
                  }`}
                />
                Admin Console
              </>
            )}
          </NavLink>

          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#C6F432]/12 text-[#C6F432]'
                  : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Settings
                  className={`h-4 w-4 ${
                    isActive
                      ? 'text-[#C6F432]'
                      : 'text-zinc-500 group-hover:text-zinc-200'
                  }`}
                />
                Settings
              </>
            )}
          </NavLink>

          <NavLink
            to="/help"
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#C6F432]/12 text-[#C6F432]'
                  : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <HelpCircle
                  className={`h-4 w-4 ${
                    isActive
                      ? 'text-[#C6F432]'
                      : 'text-zinc-500 group-hover:text-zinc-200'
                  }`}
                />
                Help &amp; Desks
              </>
            )}
          </NavLink>
        </div>
      </nav>

      {/* User profile & DB status footer */}
      <div className="border-t border-white/[0.08] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between px-1.5 text-[11px] text-zinc-500">
          <span className="truncate">{user.universityName} Server</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-zinc-300">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isSupabaseEnabled ? 'bg-[#C6F432]' : 'bg-amber-400'
              }`}
            />
            {isSupabaseEnabled ? 'Supabase' : 'Local Demo'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/settings"
            onClick={onClose}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-white/[0.05]"
            title="Account & Settings"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C6F432] text-xs font-bold text-[#0B0B0C]">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-zinc-400">{user.email}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => {
              void signOutUser().then(() => {
                onClose();
                navigate('/auth');
              });
            }}
            className="rounded-lg p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60">
        {navContent}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-60 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
