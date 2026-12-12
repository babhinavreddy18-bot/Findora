import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getAuthenticatedUser, getStoredUser } from '../../lib/auth';
import { LoadingScreen } from '../ui/LoadingScreen';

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
      <LoadingScreen
        title="Verifying session"
        subtitle="Checking your university authentication..."
      />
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
