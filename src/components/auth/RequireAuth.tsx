import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getAuthenticatedUser, getStoredUser } from '../../lib/auth';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [status, setStatus] = useState<'checking' | 'authed' | 'unauthed'>(() =>
    getStoredUser() ? 'authed' : 'checking'
  );

  useEffect(() => {
    let active = true;
    if (getStoredUser()) {
      setStatus('authed');
      return;
    }

    void getAuthenticatedUser().then((user) => {
      if (!active) return;
      setStatus(user ? 'authed' : 'unauthed');
    });

    return () => {
      active = false;
    };
  }, [location.pathname, location.search]);

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0B0C] text-xs text-zinc-400">
        Verifying session...
      </div>
    );
  }

  if (status === 'unauthed') {
    const target = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/auth?redirect=${encodeURIComponent(target)}`}
        replace
      />
    );
  }

  return <>{children}</>;
}
