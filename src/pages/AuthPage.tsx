import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Compass,
  Mail,
  Lock,
  ArrowRight,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  User,
  Building2,
} from 'lucide-react';
import { APP_CONFIG } from '../config/app';
import {
  getUniversityById,
  INDIAN_UNIVERSITIES,
} from '../config/universities';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { setStoredUser, signInSimple, signUpSimple } from '../lib/auth';
import { dataService } from '../services/dataService';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTab = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const redirectTo = searchParams.get('redirect') || '/dashboard';

  const [tab, setTab] = useState<'signin' | 'signup'>(initialTab);
  const [universityId, setUniversityId] = useState<string>(
    INDIAN_UNIVERSITIES[0].id
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [enteringWorkspace, setEnteringWorkspace] = useState(false);

  const selectedUni = getUniversityById(universityId);

  const completeAuthNavigation = () => {
    setEnteringWorkspace(true);
    setTimeout(() => {
      navigate(redirectTo);
    }, 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (tab === 'signup' && fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!email.trim().includes('@') || !email.trim().includes('.')) {
      setError('Please enter a valid university email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const res =
      tab === 'signin'
        ? await signInSimple(email, password, universityId)
        : await signUpSimple(fullName, email, password, universityId);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    completeAuthNavigation();
  };

  const handleSso = async () => {
    setError(null);
    setSubmitting(true);
    const ssoEmail = `student@${selectedUni.domains[0]}`;
    setStoredUser({
      name: `${selectedUni.shortName} Student`,
      email: ssoEmail,
      universityId: selectedUni.id,
      universityName: selectedUni.shortName,
      provider: 'sso',
    });
    await dataService.upsertUserProfile({
      email: ssoEmail,
      fullName: `${selectedUni.shortName} Student`,
      universityId: selectedUni.id,
      universityName: selectedUni.shortName,
      authProvider: 'sso',
    });
    setSubmitting(false);
    completeAuthNavigation();
  };

  if (enteringWorkspace) {
    return (
      <LoadingScreen
        title={`Entering ${selectedUni.shortName} Server`}
        subtitle="Loading your campus dashboard, items, and AI matches..."
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#0B0B0C] text-white">
      {/* Left Midnight Black Brand Panel */}
      <aside className="relative flex flex-col justify-between overflow-hidden border-b border-white/[0.08] bg-[#0B0B0C] px-6 py-6 text-white lg:w-[42%] lg:border-b-0 lg:border-r lg:px-12 lg:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#C6F432]/12 blur-3xl"
        />

        <div className="relative">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C6F432] text-[#0B0B0C]">
              <Compass className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">
              {APP_CONFIG.name}
            </span>
          </Link>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:mt-12 lg:text-4xl">
            Lost. Found. <span className="italic text-[#C6F432]">Reunited.</span>
          </h1>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm lg:mt-4">
            Certified Indian university servers. Only verified students of the same
            university can sign in, report, and claim campus items.
          </p>
        </div>

        <div className="relative mt-8 hidden space-y-5 border-t border-white/[0.08] pt-8 lg:block">
          <div className="flex items-start gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C6F432]/12 text-[#C6F432]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Isolated University Servers
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">
                IITs, NITs, IIITs, BITS &amp; UGC-certified campuses across India
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C6F432]/12 text-[#C6F432]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Official Domain Verification
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">
                Only students with official .ac.in / .edu.in / .edu IDs can join
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Auth Card Panel */}
      <main className="flex flex-1 items-center justify-center bg-[#0E0E11] px-4 py-8 sm:px-8 sm:py-12">
        <div className="animate-fade-up w-full max-w-[440px] rounded-2xl border border-white/10 bg-[#121216] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] sm:p-8">
          {/* Segmented Tab */}
          <div className="grid grid-cols-2 rounded-lg border border-white/[0.06] bg-[#0B0B0C] p-1">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className={`rounded-md py-2 text-xs font-semibold transition-all ${
                tab === 'signin'
                  ? 'bg-[#C6F432] text-[#0B0B0C]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setError(null);
              }}
              className={`rounded-md py-2 text-xs font-semibold transition-all ${
                tab === 'signup'
                  ? 'bg-[#C6F432] text-[#0B0B0C]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Create account
            </button>
          </div>

          <div className="mt-5">
            <h2 className="text-xl font-bold tracking-tight text-white">
              {tab === 'signin' ? 'University Sign in' : 'Join your campus server'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              {tab === 'signin'
                ? 'Select your university server and sign in with your registered email.'
                : 'Select your certified Indian university and create your student account.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Certified Indian University Selector */}
            <div>
              <label
                htmlFor="auth-university"
                className="block text-xs font-medium text-zinc-300"
              >
                Certified Indian University
              </label>
              <div className="relative mt-1.5">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6F432]" />
                <select
                  id="auth-university"
                  value={universityId}
                  onChange={(e) => {
                    setUniversityId(e.target.value);
                    setError(null);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#0B0B0C] py-2.5 pl-9 pr-3 text-sm text-white focus:border-[#C6F432] focus:outline-none"
                >
                  {INDIAN_UNIVERSITIES.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.shortName} — {u.city}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                {selectedUni.accreditation}
              </p>
            </div>

            {tab === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Full name
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    id="auth-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full rounded-lg border border-white/15 bg-[#0B0B0C] py-2.5 pl-9 pr-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-zinc-300"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0B0C] py-2.5 pl-9 pr-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-zinc-300"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0B0C] py-2.5 pl-9 pr-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#C6F432] py-2.5 text-sm font-semibold text-[#0B0B0C] shadow-[0_0_20px_rgba(198,244,50,0.2)] hover:bg-[#d5fa5c] disabled:opacity-60 transition-colors"
            >
              {submitting
                ? 'Please wait...'
                : tab === 'signin'
                  ? `Sign in to ${selectedUni.shortName}`
                  : `Create ${selectedUni.shortName} Account`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Or continue with
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="space-y-2.5">
            <GoogleSignInButton
              universityId={universityId}
              redirectPath={redirectTo}
              onSuccess={() => completeAuthNavigation()}
              onError={(msg) => setError(msg)}
            />
            <button
              type="button"
              onClick={handleSso}
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] py-2.5 text-xs font-semibold text-white hover:bg-white/[0.09] transition-colors"
            >
              <GraduationCap className="h-4 w-4 text-zinc-300" />
              {selectedUni.shortName} Campus SSO
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
