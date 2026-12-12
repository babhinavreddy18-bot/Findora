import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  LayoutGrid,
  PlusCircle,
  Search,
  Sparkles,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { Sidebar } from './Sidebar';
import { CommandPalette } from '../ui/CommandPalette';
import { APP_CONFIG } from '../../config/app';
import { getStoredUser } from '../../lib/auth';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/report': 'Report an Item',
  '/browse': 'Browse Found Items',
  '/matches': 'AI Matching Dashboard',
  '/verify': 'Ownership Verification',
  '/admin': 'Admin Operations Console',
  '/settings': 'Account & Settings',
  '/help': 'Help & Campus Desks',
};

const MOBILE_NAV = [
  { to: '/dashboard', label: 'Home', icon: LayoutGrid },
  { to: '/report?type=lost', label: 'Report', icon: PlusCircle },
  { to: '/browse', label: 'Browse', icon: Search },
  { to: '/matches', label: 'Matches', icon: Sparkles },
  { to: '/verify', label: 'Verify', icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const user = getStoredUser() ?? {
    name: 'Maya Chen',
    email: 'maya.chen@stanford.edu',
  };

  const currentTitle =
    location.pathname === '/report'
      ? location.search.includes('type=found')
        ? 'Report Found Item'
        : 'Report Lost Item'
      : PAGE_TITLES[location.pathname] ??
        (location.pathname.startsWith('/browse/') ? 'Item Details' : APP_CONFIG.name);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0B0B0C] text-white">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#0B0B0C]/90 px-4 backdrop-blur-md sm:h-16 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-sm font-semibold tracking-tight text-white sm:text-base">
              {currentTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              aria-label="Open quick search"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Quick search</span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="rounded-lg border border-white/15 bg-white/[0.04] p-2 text-zinc-300 hover:bg-white/[0.08] hover:text-white sm:hidden"
              aria-label="Open quick search"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              to="/help"
              className="rounded-lg border border-white/15 bg-white/[0.04] p-2 text-zinc-300 hover:bg-white/[0.08] hover:text-[#C6F432]"
              aria-label="Help & Guide"
              title="Help & Campus Desks"
            >
              <HelpCircle className="h-4 w-4" />
            </Link>

            <Link
              to="/dashboard#notifications"
              className="relative rounded-lg border border-white/15 bg-white/[0.04] p-2 text-zinc-300 hover:bg-white/[0.08] hover:text-white"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#C6F432]" />
            </Link>

            <Link
              to="/settings"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C6F432] text-xs font-bold text-[#0B0B0C] hover:bg-[#d5fa5c]"
              title={`Account & Settings — ${user.name}`}
            >
              {user.name.charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        {/* Main workspace (extra bottom padding on mobile for bottom nav) */}
        <main className="mx-auto max-w-7xl animate-fade-up px-4 pb-24 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-white/[0.1] bg-[#0B0B0C]/95 backdrop-blur-md lg:hidden"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const basePath = item.to.split('?')[0];
          const isActive =
            basePath === '/dashboard'
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(basePath);

          return (
            <NavLink
              key={item.label}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
                isActive ? 'text-[#C6F432]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
