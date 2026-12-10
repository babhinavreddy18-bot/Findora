import React, { useState } from 'react';
import { X, UserPlus } from 'lucide-react';
import {
  completeDemoGoogleSignIn,
  type AuthUser,
} from '../../lib/auth';
import {
  getUniversityById,
} from '../../config/universities';
import { APP_CONFIG } from '../../config/app';

interface GoogleSignInButtonProps {
  universityId?: string;
  redirectPath?: string;
  label?: string;
  onSuccess?: (user: AuthUser) => void;
  onError?: (message: string) => void;
  className?: string;
}

export function GoogleSignInButton({
  universityId = 'iitb',
  label = 'Continue with Google',
  onSuccess,
  className = '',
}: GoogleSignInButtonProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [customEmail, setCustomEmail] = useState('');
  const [pickerError, setPickerError] = useState<string | null>(null);

  const uni = getUniversityById(universityId);
  const primaryDomain = uni.domains[0];

  const universityAccounts = [
    { name: 'Aarav Sharma', email: `aarav.sharma@${primaryDomain}` },
    { name: 'Ananya Reddy', email: `ananya.reddy@${primaryDomain}` },
  ];

  const handleChooseAccount = (name: string, email: string) => {
    const user = completeDemoGoogleSignIn(name, email, uni.id);
    setPickerOpen(false);
    onSuccess?.(user);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customEmail.trim().toLowerCase();
    if (!trimmed.includes('@') || !trimmed.includes('.')) {
      setPickerError('Enter a valid Google email address.');
      return;
    }
    const derivedName = trimmed.split('@')[0].replace(/[._]/g, ' ');
    handleChooseAccount(derivedName, trimmed);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setPickerError(null);
          setPickerOpen(true);
        }}
        className={`flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.09] ${className}`}
      >
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>{label}</span>
      </button>

      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-account-chooser-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#121216] p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3
                  id="google-account-chooser-title"
                  className="text-base font-semibold text-white"
                >
                  Choose {uni.shortName} account
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  to continue to {APP_CONFIG.name} ({uni.shortName} Server)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                aria-label="Close account chooser"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="mt-4 divide-y divide-white/10 rounded-xl border border-white/10">
              {universityAccounts.map((acct) => (
                <li key={acct.email}>
                  <button
                    type="button"
                    onClick={() => handleChooseAccount(acct.name, acct.email)}
                    className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white/[0.06]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C6F432]/15 text-xs font-semibold text-[#C6F432]">
                      {acct.name.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {acct.name}
                      </p>
                      <p className="truncate text-[11px] text-zinc-400">
                        {acct.email}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>

            <form onSubmit={handleCustomSubmit} className="mt-4 space-y-2 border-t border-white/10 pt-4">
              <label
                htmlFor="custom-google-email"
                className="flex items-center gap-1.5 text-xs font-medium text-zinc-300"
              >
                <UserPlus className="h-3.5 w-3.5 text-zinc-400" />
                Use another Google account
              </label>
              {pickerError && (
                <p className="text-[11px] text-rose-400">{pickerError}</p>
              )}
              <div className="flex gap-2">
                <input
                  id="custom-google-email"
                  type="email"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="flex-1 rounded-lg border border-white/15 bg-[#0B0B0C] px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#C6F432] px-3 py-1.5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#d5fa5c]"
                >
                  Continue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
