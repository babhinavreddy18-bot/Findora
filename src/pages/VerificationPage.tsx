import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  Send,
  CheckCircle2,
  Circle,
  MessageSquare,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useAppStore } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ItemImage } from '../components/ui/ItemImage';
import { VerificationStatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton';
import { PickupQrPass } from '../components/ui/PickupQrPass';
import {
  getAuthenticatedUser,
  getStoredUser,
  signOutUser,
  type AuthUser,
} from '../lib/auth';
import { isSupabaseEnabled, supabase } from '../lib/supabase';
import { getUniversityById } from '../config/universities';
import {
  evaluateVerificationAnswers,
  validateSingleAnswer,
} from '../lib/aiVerification';

export function VerificationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSessionId = searchParams.get('session');

  const {
    items,
    matches,
    verifications,
    submitVerificationAnswer,
    updateMatchVerificationStatus,
  } = useAppStore();

  const [activeSessionId, setActiveSessionId] = useState<string>(
    requestedSessionId || verifications[0]?.id || ''
  );
  const [answerText, setAnswerText] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() =>
    getStoredUser()
  );
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    void getAuthenticatedUser().then((user) => {
      if (user) setCurrentUser(user);
    });

    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const uni = getUniversityById(
          session.user.user_metadata?.university_id as string | undefined
        );
        setCurrentUser({
          id: session.user.id,
          name:
            (session.user.user_metadata?.full_name as string | undefined) ||
            session.user.email?.split('@')[0] ||
            'Google User',
          email: session.user.email || '',
          universityId: uni.id,
          universityName: uni.shortName,
          provider:
            session.user.app_metadata?.provider === 'google' ? 'google' : 'password',
        });
      } else {
        setCurrentUser(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (requestedSessionId) {
      setActiveSessionId(requestedSessionId);
    } else if (!activeSessionId && verifications.length > 0) {
      setActiveSessionId(verifications[0].id);
    }
  }, [requestedSessionId, activeSessionId, verifications]);

  const activeSession = useMemo(
    () =>
      verifications.find((v) => v.id === activeSessionId) ?? verifications[0],
    [verifications, activeSessionId]
  );

  const activeMatch = useMemo(
    () => matches.find((m) => m.id === activeSession?.matchId),
    [matches, activeSession]
  );

  const lostItem = items.find((i) => i.id === activeMatch?.lostItemId);
  const foundItem = items.find((i) => i.id === activeMatch?.foundItemId);
  const nextQuestion = activeSession?.questions.find((q) => !q.answered);
  const proofEval = activeSession
    ? evaluateVerificationAnswers(activeSession.questions, lostItem, foundItem)
    : null;

  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
    setSearchParams({ session: id });
    setSubmitError(null);
    setAnswerText('');
  };

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !nextQuestion) return;

    const validation = validateSingleAnswer(answerText);
    if (!validation.valid) {
      setSubmitError(
        validation.reason ||
          'Please enter a meaningful ownership answer (at least 4 characters).'
      );
      return;
    }

    setSubmitError(null);
    submitVerificationAnswer(
      activeSession.id,
      nextQuestion.id,
      answerText.trim()
    );
    setAnswerText('');
  };

  if (verifications.length === 0) {
    return (
      <EmptyState
        icon={<ShieldCheck className="h-5 w-5" />}
        title="No active verification sessions"
        description="Select a candidate pair from AI Matching to begin ownership verification."
        action={
          <Link to="/matches">
            <Button size="sm">
              <Sparkles className="h-4 w-4" />
              Go to AI Matching
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Explanation Banner */}
      <Card padding="sm" className="px-5 py-4">
        <p className="text-xs leading-relaxed text-zinc-400">
          <strong className="font-semibold text-white">
            Ownership Verification
          </strong>{' '}
          protects items before desk handover. Completing all questions moves
          your claim to{' '}
          <strong className="font-semibold text-white">Pending Review</strong>{' '}
          for staff confirmation.
        </p>
        {activeSession && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#C6F432]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#C6F432]">
              Progress: {activeSession.progress}%
            </span>
            <VerificationStatusBadge status={activeSession.status} />
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Verification Sessions List */}
        <div className="space-y-3 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Verification Claims ({verifications.length})
            </h2>
            <Link
              to="/matches"
              className="text-xs font-medium text-[#C6F432] hover:underline"
            >
              + New from Matches
            </Link>
          </div>

          <div className="space-y-3">
            {verifications.map((session) => {
              const match = matches.find((m) => m.id === session.matchId);
              const lost = items.find((i) => i.id === match?.lostItemId);
              const found = items.find((i) => i.id === match?.foundItemId);
              const isActive = activeSession?.id === session.id;

              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => handleSelectSession(session.id)}
                  className={`w-full rounded-xl border bg-[#121216] p-3.5 text-left transition-all ${
                    isActive
                      ? 'border-2 border-[#C6F432] shadow-[0_0_20px_rgba(198,244,50,0.12)]'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#C6F432]/15 px-2 py-0.5 text-[10px] font-semibold text-[#C6F432]">
                      {match?.confidence ?? '--'}% Match
                    </span>
                    <VerificationStatusBadge status={session.status} />
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <ItemImage
                      src={found?.imageUrl || lost?.imageUrl || ''}
                      alt={lost?.name ?? 'Matched item'}
                      className="h-12 w-12 shrink-0 rounded-lg border border-white/10"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {lost?.name ?? 'Matched Item'}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                        Claimant: {session.claimantName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#C6F432] transition-all"
                        style={{ width: `${session.progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-zinc-300">
                      {session.progress}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Conversational Verification Workspace */}
        {activeSession && (
          <div className="space-y-4 lg:col-span-8">
            {/* Direct Google Login / Claimant Identity Bar */}
            <Card
              padding="sm"
              className="flex flex-col gap-3 rounded-xl sm:flex-row sm:items-center sm:justify-between"
            >
              {currentUser ? (
                <>
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#C6F432] font-bold text-[#0B0B0C]">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="font-semibold text-white">
                        Signed in as {currentUser.name}
                      </p>
                      <p className="text-zinc-400">{currentUser.email}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      void signOutUser().then(() => setCurrentUser(null));
                    }}
                  >
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Verify your claimant account
                    </p>
                    <p className="text-xs text-zinc-400">
                      Log in directly with Google to choose your account and
                      attach your identity to this claim.
                    </p>
                    {authError && (
                      <p className="mt-1 text-xs text-rose-400">{authError}</p>
                    )}
                  </div>
                  <div className="shrink-0 sm:w-56">
                    <GoogleSignInButton
                      redirectPath="/verify"
                      label="Continue with Google"
                      onSuccess={(user) => {
                        setAuthError(null);
                        setCurrentUser(user);
                      }}
                      onError={(msg) => setAuthError(msg)}
                    />
                  </div>
                </>
              )}
            </Card>

            <Card padding="none" className="overflow-hidden rounded-2xl">
              {/* Session Header */}
              <div className="border-b border-white/[0.08] bg-[#121216] px-5 py-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <ItemImage
                      src={foundItem?.imageUrl || lostItem?.imageUrl || ''}
                      alt={lostItem?.name ?? 'Item'}
                      className="h-12 w-12 shrink-0 rounded-lg border border-white/10"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold tracking-tight text-white">
                          {lostItem?.name ?? 'Ownership Verification'}
                        </h3>
                        <VerificationStatusBadge status={activeSession.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Matched with {foundItem?.name ?? 'Found Item'} ·{' '}
                        {activeMatch?.confidence ?? '--'}% confidence
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs font-medium text-zinc-300">
                      Verification Progress: {activeSession.progress}%
                    </p>
                    <div className="mt-1.5 h-1.5 w-36 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#C6F432] transition-all"
                        style={{ width: `${activeSession.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Ownership Questions Checklist */}
              <div className="border-b border-white/[0.08] bg-[#0B0B0C] px-5 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Ownership Questions
                </p>
                <ul className="mt-2.5 space-y-2">
                  {activeSession.questions.map((q, index) => (
                    <li
                      key={q.id}
                      className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs ${
                        q.answered
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-zinc-200'
                          : nextQuestion?.id === q.id
                            ? 'border-[#C6F432]/50 bg-[#121216] text-white'
                            : 'border-white/10 bg-[#121216]/60 text-zinc-500'
                      }`}
                    >
                      {q.answered ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F432]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">
                          Q{index + 1}. {q.prompt}
                        </p>
                        {q.answered && q.answer && (
                          <p className="mt-1 text-zinc-400">
                            <span className="font-medium text-zinc-200">
                              Answer:
                            </span>{' '}
                            {q.answer}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Conversation Transcript */}
              <div className="max-h-72 space-y-3 overflow-y-auto bg-[#121216] p-5">
                {activeSession.messages.map((msg) => {
                  const isClaimant = msg.sender === 'claimant';
                  const isSystem = msg.sender === 'system';

                  if (isSystem) {
                    return (
                      <div
                        key={msg.id}
                        className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
                      >
                        {msg.content}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isClaimant ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm ${
                          isClaimant
                            ? 'bg-[#C6F432] text-[#0B0B0C]'
                            : 'border border-white/10 bg-[#0B0B0C] text-zinc-200'
                        }`}
                      >
                        <div className="mb-1 flex items-center gap-1.5 text-[11px] opacity-75">
                          <MessageSquare className="h-3 w-3" />
                          <span>
                            {isClaimant
                              ? currentUser?.name || activeSession.claimantName
                              : 'Verification Assistant'}
                          </span>
                        </div>
                        <p className="leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Answer Input / Verify Product Decision */}
              <div className="border-t border-white/[0.08] bg-[#0B0B0C] p-4">
                {!currentUser ? (
                  <div className="flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-amber-200">
                        Authentication required to submit verification
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-300">
                        Sign in with Google above or via OTP so your verified
                        claim is stored in {isSupabaseEnabled ? 'Supabase' : 'your session'}.
                      </p>
                    </div>
                    <Link to="/auth">
                      <Button size="sm" variant="secondary">
                        Sign in with Email / OTP
                      </Button>
                    </Link>
                  </div>
                ) : nextQuestion &&
                activeSession.status !== 'verified' &&
                activeSession.status !== 'rejected' ? (
                  <form onSubmit={handleSubmitAnswer} className="space-y-3">
                    <p className="text-xs font-medium text-[#C6F432]">
                      Current Question: {nextQuestion.prompt}
                    </p>
                    {submitError && (
                      <div className="flex items-center gap-1.5 text-xs text-rose-400">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {submitError}
                      </div>
                    )}
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        placeholder="Type your ownership verification answer..."
                        className="flex-1 rounded-lg border border-white/15 bg-[#121216] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                      />
                      <Button type="submit" className="w-full sm:w-auto">
                        <Send className="h-4 w-4" />
                        Submit
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3">
                    {activeSession.status === 'verified' ? (
                      <PickupQrPass
                        code={`FND-${activeSession.matchId.slice(-4).toUpperCase()}`}
                        itemName={lostItem?.name ?? 'Verified Item'}
                        claimantName={
                          currentUser?.name || activeSession.claimantName
                        }
                        location={foundItem?.location}
                      />
                    ) : activeSession.status === 'rejected' ? (
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                        <p className="font-semibold text-rose-300">
                          Verification Rejected
                        </p>
                        <p className="mt-1 text-rose-200/90">
                          {proofEval && !proofEval.passed
                            ? `${proofEval.summary} (Proof alignment: ${proofEval.score}%)`
                            : 'This claim was strictly rejected because the answers did not match the recorded ownership proof.'}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {proofEval && (
                          <div
                            className={`flex flex-col gap-1 rounded-lg border px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between ${
                              proofEval.passed
                                ? 'border-[#C6F432]/30 bg-[#C6F432]/[0.06]'
                                : 'border-rose-500/30 bg-rose-500/10'
                            }`}
                          >
                            <div>
                              <span
                                className={`font-semibold ${
                                  proofEval.passed
                                    ? 'text-[#C6F432]'
                                    : 'text-rose-300'
                                }`}
                              >
                                AI Proof Alignment: {proofEval.score}%
                              </span>
                              <p className="mt-0.5 text-zinc-300">{proofEval.summary}</p>
                            </div>
                          </div>
                        )}
                        {foundItem?.verificationHint && (
                          <div className="rounded-lg border border-white/10 bg-[#121216] px-3.5 py-2.5 text-xs text-zinc-300">
                            <span className="font-semibold text-[#C6F432]">
                              Private Desk Proof:
                            </span>{' '}
                            {foundItem.verificationHint}
                          </div>
                        )}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-xs text-zinc-400">
                            {proofEval && !proofEval.passed
                              ? 'Answers failed ownership proof check. This claim must be rejected.'
                              : 'All questions answered. Verify this product to authorize desk handover.'}
                          </p>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                updateMatchVerificationStatus(
                                  activeSession.matchId,
                                  'rejected',
                                  'Claim rejected during verification.'
                                )
                              }
                            >
                              Reject
                            </Button>
                            {(!proofEval || proofEval.passed) && (
                              <Button
                                size="sm"
                                onClick={() =>
                                  updateMatchVerificationStatus(
                                    activeSession.matchId,
                                    'verified',
                                    'Product verified and approved for pickup.'
                                  )
                                }
                              >
                                <ShieldCheck className="h-4 w-4" />
                                Verify Product
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
