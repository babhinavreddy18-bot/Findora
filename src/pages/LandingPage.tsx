import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  PlusCircle,
  ArrowRight,
  Smartphone,
  Wallet,
  KeyRound,
  Headphones,
  CreditCard,
  Watch,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { APP_CONFIG } from '../config/app';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { FindoraLogo } from '../components/ui/FindoraLogo';
import { getStoredUser } from '../lib/auth';

const ORBIT_ITEMS = [
  {
    id: 'phone',
    label: 'Smartphone',
    sub: '97% Match',
    subAccent: true,
    icon: Smartphone,
    position: 'top-3 left-2 sm:left-6',
    depth: 18,
  },
  {
    id: 'wallet',
    label: 'Wallet',
    sub: 'North Quad',
    subAccent: false,
    icon: Wallet,
    position: 'top-4 right-2 sm:right-6',
    depth: 22,
  },
  {
    id: 'keys',
    label: 'Keys',
    sub: 'Union Desk',
    subAccent: false,
    icon: KeyRound,
    position: 'top-1/2 -translate-y-1/2 left-0 sm:left-1',
    depth: 14,
  },
  {
    id: 'headphones',
    label: 'Headphones',
    sub: '94% Match',
    subAccent: true,
    icon: Headphones,
    position: 'top-1/2 -translate-y-1/2 right-0 sm:right-1',
    depth: 24,
  },
  {
    id: 'idcard',
    label: 'ID Card',
    sub: 'Library 2F',
    subAccent: false,
    icon: CreditCard,
    position: 'bottom-4 left-4 sm:left-8',
    depth: 16,
  },
  {
    id: 'watch',
    label: 'Watch',
    sub: '93% Match',
    subAccent: true,
    icon: Watch,
    position: 'bottom-3 right-4 sm:right-8',
    depth: 20,
  },
];

const STATS = [
  { num: 94.2, decimals: 1, suffix: '%', label: 'Visual match accuracy' },
  { num: 18400, decimals: 0, suffix: '+', formatLocale: true, label: 'Items reunited with owners' },
  { num: 3.8, decimals: 1, suffix: ' hrs', label: 'Median time to first match' },
  { num: 120, decimals: 0, suffix: '+', label: 'Universities & venues' },
];

const STEPS = [
  {
    step: 'STEP 01',
    title: 'Log a lost or found report',
    description:
      'Upload a photograph, last-seen building, and private identifying details in under 60 seconds.',
    active: true,
  },
  {
    step: 'STEP 02',
    title: 'Review AI visual matches',
    description:
      'Compare side-by-side photos, confidence scores, and distance from where the item was last seen.',
    active: false,
  },
  {
    step: 'STEP 03',
    title: 'Verify & collect at the desk',
    description:
      'Pass serial or proof checks and verification questions to unlock your campus pickup.',
    active: false,
  },
];

const TESTIMONIALS = [
  {
    quote:
      '"I left my MacBook in the engineering library before a flight. Findora matched the front desk report in 22 minutes and verified my serial number."',
    name: 'Maya Chen',
    role: 'Senior, Computer Science',
    initials: 'MC',
  },
  {
    quote:
      '"We replaced three spreadsheets and a filing cabinet with Findora. Our student union recovery rate jumped from 41% to 88% in one semester."',
    name: 'Alex Rivera',
    role: 'Campus Operations Lead',
    initials: 'AR',
  },
  {
    quote:
      '"During our 14,000-person tech summit, attendees recovered 190+ badges, chargers, and bags before the closing keynote."',
    name: 'Kiran Patel',
    role: 'Director of Venue Guest Services',
    initials: 'KP',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [scanBoost, setScanBoost] = useState(false);
  const [navLoading, setNavLoading] = useState<{
    title: string;
    subtitle: string;
  } | null>(null);

  const navigateWithLoader = (
    to: string,
    title = 'Opening Findora Auth',
    subtitle = 'Preparing your campus sign-in...'
  ) => {
    setNavLoading({ title, subtitle });
    setTimeout(() => {
      navigate(to);
    }, 2000);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 14, y: ny * -14 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      {navLoading && (
        <LoadingScreen title={navLoading.title} subtitle={navLoading.subtitle} />
      )}
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0B0C]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to={getStoredUser() ? '/dashboard' : '/'}
            className="flex items-center gap-2.5"
          >
            <FindoraLogo size={32} className="shadow-[0_0_16px_rgba(198,244,50,0.2)]" />
            <span className="text-base font-bold tracking-tight text-white">
              {APP_CONFIG.name}
            </span>
          </Link>

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-zinc-400 md:flex"
            aria-label="Primary"
          >
            <a href="#matching" className="hover:text-white transition-colors">
              AI Matching
            </a>
            <Link to="/verify" className="hover:text-white transition-colors">
              Verification
            </Link>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How it works
            </a>
            <a href="#campuses" className="hover:text-white transition-colors">
              Campuses
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigateWithLoader('/auth')}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors sm:px-3 sm:text-sm"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() =>
                navigateWithLoader(
                  '/report?type=lost',
                  'Preparing Report Portal',
                  'Checking campus authentication...'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6F432] px-3 py-1.5 text-xs font-semibold text-[#0B0B0C] shadow-[0_0_20px_rgba(198,244,50,0.2)] hover:bg-[#d5fa5c] transition-all sm:px-3.5 sm:py-2 sm:text-sm"
            >
              Report Lost
              <span className="hidden sm:inline">Item</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with Signature Vertical Lime Glow */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#0B0B0C]">
        {/* Vertical Lime Light Beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[520px] max-w-4xl animate-beam-pulse bg-gradient-to-b from-[#C6F432]/20 via-[#C6F432]/8 to-transparent blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          {/* Left Copy */}
          <div className="animate-fade-up lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-300">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432]" />
              Lost. Found. Reunited.
            </div>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.08]">
              Lost Something?
              <br />
              Let&apos;s <span className="italic text-[#C6F432]">Find</span> It.
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-zinc-400">
              AI visual recognition matches lost belongings with found item reports across
              campuses, venues, and public spaces—with verified ownership before handover.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/report?type=lost"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C6F432] px-5 py-2.5 text-sm font-semibold text-[#0B0B0C] shadow-[0_0_24px_rgba(198,244,50,0.25)] hover:bg-[#d5fa5c] transition-all"
              >
                <PlusCircle className="h-4 w-4" />
                Report Lost Item
              </Link>
              <Link
                to="/browse"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/[0.09] transition-colors"
              >
                <Search className="h-4 w-4 text-zinc-400" />
                Explore Found Items
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
              <button
                type="button"
                onClick={() => setScanBoost((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium transition-colors ${
                  scanBoost
                    ? 'border-[#C6F432]/60 bg-[#C6F432]/15 text-[#C6F432]'
                    : 'border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {scanBoost ? 'AI Alignment Active' : 'Preview AI Alignment'}
              </button>
              <span>Move cursor for 3D depth</span>
            </div>
          </div>

          {/* Right 3D Interactive Orbit Scene */}
          <div className="animate-fade-up lg:col-span-7" style={{ animationDelay: '100ms' }}>
            {/* Mobile-first clean sphere + 2-col item chips (< sm) */}
            <div className="flex flex-col items-center gap-5 sm:hidden">
              <div className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full border border-white/15 bg-[#121216]/95 shadow-[0_0_50px_rgba(198,244,50,0.18)]">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-[#C6F432]/25 via-[#C6F432]/10 to-transparent">
                  <div className="h-10 w-10 rounded-full bg-[#C6F432] shadow-[0_0_28px_rgba(198,244,50,0.7)]" />
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0B0C] px-2.5 py-0.5 text-[10px] font-medium text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432] animate-pulse" />
                  AI Scan Active
                </div>
              </div>

              <div className="grid w-full grid-cols-2 gap-2.5">
                {ORBIT_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={`m-${item.id}`}
                      className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#121216]/95 px-3 py-2"
                    >
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
                        <Icon className="h-3.5 w-3.5 text-[#C6F432]" />
                      </div>
                      <div className="min-w-0 leading-tight">
                        <p className="truncate text-xs font-semibold text-white">
                          {item.label}
                        </p>
                        <p
                          className={`truncate text-[10px] font-medium ${
                            item.subAccent ? 'text-[#C6F432]' : 'text-zinc-400'
                          }`}
                        >
                          {item.sub}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tablet & Desktop 3D Orbit Scene (>= sm) */}
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative mx-auto hidden h-[430px] max-w-[580px] items-center justify-center sm:flex"
              style={{ perspective: '1000px' }}
            >
              {/* Tilting 3D plane */}
              <div
                className="relative flex h-full w-full items-center justify-center transition-transform duration-200 ease-out"
                style={{
                  transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Orbit rings */}
                <div
                  className={`pointer-events-none absolute h-64 w-64 rounded-full border transition-all duration-500 sm:h-80 sm:w-80 ${
                    scanBoost
                      ? 'border-[#C6F432]/50 scale-105'
                      : 'border-white/10'
                  }`}
                />
                <div
                  className={`pointer-events-none absolute h-80 w-80 rounded-full border border-dashed transition-all duration-500 sm:h-[390px] sm:w-[390px] ${
                    scanBoost ? 'border-[#C6F432]/35' : 'border-white/10'
                  }`}
                />

                {/* Central AI Scanning Sphere */}
                <div
                  className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full border border-white/15 bg-[#121216]/95 shadow-[0_0_50px_rgba(198,244,50,0.18)] sm:h-44 sm:w-44"
                  style={{ transform: 'translateZ(30px)' }}
                >
                  <div
                    className={`flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-[#C6F432]/25 via-[#C6F432]/10 to-transparent transition-transform duration-500 sm:h-24 sm:w-24 ${
                      scanBoost ? 'scale-110' : 'scale-100'
                    }`}
                  >
                    <div className="h-10 w-10 rounded-full bg-[#C6F432] shadow-[0_0_28px_rgba(198,244,50,0.7)]" />
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0B0C] px-2.5 py-0.5 text-[10px] font-medium text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432] animate-pulse" />
                    AI Scan Active
                  </div>
                </div>

                {/* Floating 3D Item Cards */}
                {ORBIT_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className={`animate-float-slow absolute ${item.position} flex items-center gap-2.5 rounded-xl border bg-[#121216]/95 px-3 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6F432]/60 ${
                        scanBoost && item.subAccent
                          ? 'border-[#C6F432]/70 ring-2 ring-[#C6F432]/20'
                          : 'border-white/15'
                      }`}
                      style={{
                        transform: `translateZ(${item.depth}px)`,
                      }}
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-white">
                        <Icon className="h-4 w-4 text-[#C6F432]" />
                      </div>
                      <div className="leading-tight">
                        <p className="text-xs font-semibold text-white">{item.label}</p>
                        <p
                          className={`text-[10px] font-medium ${
                            item.subAccent ? 'text-[#C6F432]' : 'text-zinc-400'
                          }`}
                        >
                          {item.sub}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 3-Card Angled Glassmorphic Startup Showcase (matching reference) */}
        <div className="relative mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
            {/* Left Tilted Card: Live Reports */}
            <div className="animate-fade-up rounded-2xl border border-white/[0.1] bg-gradient-to-b from-[#17171C]/95 to-[#101013]/95 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_40px_rgba(0,0,0,0.5)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C6F432]/40 md:-rotate-2 md:translate-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-semibold text-white">Live Reports</span>
                <span className="text-[11px] text-zinc-500">Main Campus</span>
              </div>
              <div className="mt-4 space-y-2.5">
                {[
                  { name: 'MacBook Pro 14"', badge: 'Matched', tone: 'lime' },
                  { name: 'Sony WH-1000XM5', badge: 'Ready', tone: 'lime' },
                  { name: 'Cognac Leather Wallet', badge: 'In review', tone: 'muted' },
                  { name: 'Lab Access Keychain', badge: 'Logged', tone: 'muted' },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#0B0B0C]/80 px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 truncate text-zinc-200">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          row.tone === 'lime' ? 'bg-[#C6F432]' : 'bg-zinc-500'
                        }`}
                      />
                      <span className="truncate">{row.name}</span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        row.tone === 'lime'
                          ? 'bg-[#C6F432]/15 text-[#C6F432]'
                          : 'bg-white/[0.06] text-zinc-400'
                      }`}
                    >
                      {row.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Center Elevated Card: Match Score + Lime Sparkline */}
            <div
              className="animate-fade-up relative overflow-hidden rounded-2xl border border-[#C6F432]/40 bg-gradient-to-b from-[#1B1E14]/95 to-[#101013]/95 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(198,244,50,0.18),0_24px_50px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C6F432]/70"
              style={{ animationDelay: '90ms' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">Match score</span>
                <span className="rounded-full border border-[#C6F432]/40 bg-[#C6F432]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#C6F432]">
                  Auto-scan on
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-bold tracking-tight text-white">94</span>
                <span className="text-xs font-medium text-[#C6F432]">
                  % · +12% faster recovery
                </span>
              </div>
              {/* Lime Area Sparkline */}
              <svg
                viewBox="0 0 280 86"
                className="mt-4 h-24 w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="limeSparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C6F432" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#C6F432" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,74 L35,64 L70,68 L105,46 L140,52 L175,32 L210,36 L245,16 L280,10 L280,86 L0,86 Z"
                  fill="url(#limeSparkFill)"
                />
                <path
                  d="M0,74 L35,64 L70,68 L105,46 L140,52 L175,32 L210,36 L245,16 L280,10"
                  fill="none"
                  stroke="#C6F432"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Right Tilted Card: Recovery Timeline */}
            <div
              className="animate-fade-up rounded-2xl border border-white/[0.1] bg-gradient-to-b from-[#17171C]/95 to-[#101013]/95 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_40px_rgba(0,0,0,0.5)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C6F432]/40 md:rotate-2 md:translate-y-2"
              style={{ animationDelay: '160ms' }}
            >
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-semibold text-white">Recovery timeline</span>
                <span className="text-[11px] text-[#C6F432]">3.8h median</span>
              </div>
              <div className="mt-5 space-y-3.5">
                {[
                  { label: 'Intake', left: '4%', width: '34%', active: false },
                  { label: 'AI Scan', left: '22%', width: '48%', active: true },
                  { label: 'Verify', left: '46%', width: '36%', active: true },
                  { label: 'Handover', left: '68%', width: '28%', active: false },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-500">
                      <span>{bar.label}</span>
                    </div>
                    <div className="relative h-2.5 w-full rounded-full bg-white/[0.05]">
                      <div
                        className={`absolute top-0 h-full rounded-full ${
                          bar.active
                            ? 'bg-[#C6F432] shadow-[0_0_12px_rgba(198,244,50,0.4)]'
                            : 'bg-white/25'
                        }`}
                        style={{ left: bar.left, width: bar.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="border-b border-white/[0.08] bg-[#0B0B0C]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-bold tracking-tight text-white">
                <AnimatedCounter
                  value={stat.num}
                  decimals={stat.decimals}
                  suffix={stat.suffix}
                  formatLocale={stat.formatLocale}
                />
              </p>
              <p className="mt-1 text-xs font-medium text-zinc-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Visual & Spatial Matching Section */}
      <section id="matching" className="border-b border-white/[0.08] bg-[#0E0E11] py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C6F432]">
              Visual &amp; Spatial Matching
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Every found item scanned, aligned, and verified.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              As soon as a belonging is logged at a campus desk, {APP_CONFIG.name} aligns
              visual features, colorway, and proximity against active lost reports—without
              exposing private identifiers.
            </p>
            <Link
              to="/matches"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C6F432] hover:underline"
            >
              Explore AI Matching Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Side-by-Side Comparison Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#121216] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.45)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-white">
                    Side-by-Side Comparison
                  </span>
                  <span className="text-zinc-500">#FL-2048 ↔ #FF-1180</span>
                </div>
                <span className="rounded-full bg-[#C6F432]/15 px-2.5 py-1 text-xs font-semibold text-[#C6F432]">
                  98% Match
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0B0B0C]">
                  <img
                    src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80"
                    alt="Owner reference laptop"
                    className="h-44 w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-3">
                    <p className="text-xs font-semibold text-white">
                      Owner Reference Photo
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      Last seen: Green Library · 11:20 AM
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border-2 border-[#C6F432]/70 bg-[#C6F432]/[0.03]">
                  <div className="relative h-44 w-full overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=700&q=80"
                      alt="Found desk intake laptop"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                    {/* AI Laser Scan Sweep */}
                    <div
                      aria-hidden="true"
                      className="animate-scan-sweep pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-[#C6F432]/30 to-transparent"
                    >
                      <div className="h-[2px] w-full bg-[#C6F432] shadow-[0_0_12px_#C6F432]" />
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-semibold text-[#C6F432]">
                      Found Desk Intake Photo
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      Main Library 2F · 1:45 PM
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5 text-xs">
                <div className="flex items-center gap-3 text-zinc-400">
                  <span>
                    Visual similarity: <strong className="text-white">98%</strong>
                  </span>
                  <span>
                    Distance: <strong className="text-white">120m</strong>
                  </span>
                </div>
                <Link
                  to="/verify"
                  className="font-semibold text-[#C6F432] hover:underline"
                >
                  Start Verification
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Card Angled Glassmorphic Startup Showcase (matching reference) */}
        <div className="relative mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
            {/* Left Tilted Card: Live Reports */}
            <div className="animate-fade-up rounded-2xl border border-white/[0.1] bg-gradient-to-b from-[#17171C]/95 to-[#101013]/95 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_40px_rgba(0,0,0,0.5)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C6F432]/40 md:-rotate-2 md:translate-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-semibold text-white">Live Reports</span>
                <span className="text-[11px] text-zinc-500">Main Campus</span>
              </div>
              <div className="mt-4 space-y-2.5">
                {[
                  { name: 'MacBook Pro 14"', badge: 'Matched', tone: 'lime' },
                  { name: 'Sony WH-1000XM5', badge: 'Ready', tone: 'lime' },
                  { name: 'Cognac Leather Wallet', badge: 'In review', tone: 'muted' },
                  { name: 'Lab Access Keychain', badge: 'Logged', tone: 'muted' },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#0B0B0C]/80 px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 truncate text-zinc-200">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          row.tone === 'lime' ? 'bg-[#C6F432]' : 'bg-zinc-500'
                        }`}
                      />
                      <span className="truncate">{row.name}</span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        row.tone === 'lime'
                          ? 'bg-[#C6F432]/15 text-[#C6F432]'
                          : 'bg-white/[0.06] text-zinc-400'
                      }`}
                    >
                      {row.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Center Elevated Card: Match Score + Lime Sparkline */}
            <div
              className="animate-fade-up relative overflow-hidden rounded-2xl border border-[#C6F432]/40 bg-gradient-to-b from-[#1B1E14]/95 to-[#101013]/95 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(198,244,50,0.18),0_24px_50px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C6F432]/70"
              style={{ animationDelay: '90ms' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">Match score</span>
                <span className="rounded-full border border-[#C6F432]/40 bg-[#C6F432]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#C6F432]">
                  Auto-scan on
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-bold tracking-tight text-white">94</span>
                <span className="text-xs font-medium text-[#C6F432]">
                  % · +12% faster recovery
                </span>
              </div>
              {/* Lime Area Sparkline */}
              <svg
                viewBox="0 0 280 86"
                className="mt-4 h-24 w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="limeSparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C6F432" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#C6F432" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,74 L35,64 L70,68 L105,46 L140,52 L175,32 L210,36 L245,16 L280,10 L280,86 L0,86 Z"
                  fill="url(#limeSparkFill)"
                />
                <path
                  d="M0,74 L35,64 L70,68 L105,46 L140,52 L175,32 L210,36 L245,16 L280,10"
                  fill="none"
                  stroke="#C6F432"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Right Tilted Card: Recovery Timeline */}
            <div
              className="animate-fade-up rounded-2xl border border-white/[0.1] bg-gradient-to-b from-[#17171C]/95 to-[#101013]/95 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_40px_rgba(0,0,0,0.5)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C6F432]/40 md:rotate-2 md:translate-y-2"
              style={{ animationDelay: '160ms' }}
            >
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-semibold text-white">Recovery timeline</span>
                <span className="text-[11px] text-[#C6F432]">3.8h median</span>
              </div>
              <div className="mt-5 space-y-3.5">
                {[
                  { label: 'Intake', left: '4%', width: '34%', active: false },
                  { label: 'AI Scan', left: '22%', width: '48%', active: true },
                  { label: 'Verify', left: '46%', width: '36%', active: true },
                  { label: 'Handover', left: '68%', width: '28%', active: false },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-500">
                      <span>{bar.label}</span>
                    </div>
                    <div className="relative h-2.5 w-full rounded-full bg-white/[0.05]">
                      <div
                        className={`absolute top-0 h-full rounded-full ${
                          bar.active
                            ? 'bg-[#C6F432] shadow-[0_0_12px_rgba(198,244,50,0.4)]'
                            : 'bg-white/25'
                        }`}
                        style={{ left: bar.left, width: bar.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How Recovery Works */}
      <section id="how-it-works" className="border-b border-white/[0.08] bg-[#0B0B0C] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            How recovery works
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Three structured steps from report to desk handover.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className={`border-t-2 pt-5 ${
                  item.active ? 'border-[#C6F432]' : 'border-white/15'
                }`}
              >
                <p
                  className={`text-[11px] font-semibold uppercase tracking-wider ${
                    item.active ? 'text-[#C6F432]' : 'text-zinc-500'
                  }`}
                >
                  {item.step}
                </p>
                <h3 className="mt-2 text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="campuses" className="border-b border-white/[0.08] bg-[#0E0E11] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Trusted by campuses and event teams
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#121216] p-6 transition-colors hover:border-[#C6F432]/40"
              >
                <p className="text-sm leading-relaxed text-zinc-300">{t.quote}</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C6F432]/15 text-xs font-semibold text-[#C6F432]">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">{t.name}</p>
                    <p className="text-[11px] text-zinc-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B0B0C] text-zinc-400">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="flex items-center gap-2 text-white">
              <FindoraLogo size={24} />
              <span className="text-sm font-bold">{APP_CONFIG.name}</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-500">
              Lost. Found. Reunited. AI-powered lost and found for campuses and venues.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-white">Platform</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/report?type=lost" className="hover:text-[#C6F432] transition-colors">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/report?type=found" className="hover:text-[#C6F432] transition-colors">
                  Report Found Item
                </Link>
              </li>
              <li>
                <Link to="/browse" className="hover:text-[#C6F432] transition-colors">
                  Browse Found Items
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-white">Intelligence</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/matches" className="hover:text-[#C6F432] transition-colors">
                  AI Matching Engine
                </Link>
              </li>
              <li>
                <Link to="/verify" className="hover:text-[#C6F432] transition-colors">
                  Ownership Verification
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#C6F432] transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-white">Security</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#C6F432]" />
                Private Identifiers Protected
              </li>
              <li>FERPA Ready</li>
              <li>© {new Date().getFullYear()} {APP_CONFIG.name}</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
