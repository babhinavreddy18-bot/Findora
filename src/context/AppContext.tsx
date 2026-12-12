import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { dataService } from '../services/dataService';
import { computePotentialMatches } from '../services/matchingEngine';
import { runAIMatchScan } from '../services/geminiMatching';
import { getAuthenticatedUser, getStoredUser } from '../lib/auth';
import { getUniversityById } from '../config/universities';
import { evaluateVerificationAnswers } from '../lib/aiVerification';
import { supabase } from '../lib/supabase';
import { useToast } from './ToastContext';
import type {
  AIMatch,
  ItemStatus,
  MatchVerificationStatus,
  PlatformActivity,
  ReportedItem,
  VerificationSession,
} from '../types';

export interface NewItemInput {
  type: ReportedItem['type'];
  name: string;
  category: ReportedItem['category'];
  description: string;
  location: string;
  dateTime: string;
  imageUrl: string;
  reporterName: string;
  reporterEmail: string;
  verificationHint?: string;
}

interface AppContextValue {
  items: ReportedItem[];
  matches: AIMatch[];
  verifications: VerificationSession[];
  activities: PlatformActivity[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  resetDemo: () => Promise<void>;
  createReport: (input: NewItemInput) => Promise<{
    item: ReportedItem;
    newMatchesCount: number;
  }>;
  startVerificationForMatch: (
    matchId: string,
    claimantName?: string,
    claimantEmail?: string
  ) => VerificationSession;
  startDirectVerificationForItem: (
    itemId: string,
    claimantName?: string,
    claimantEmail?: string
  ) => VerificationSession;
  submitVerificationAnswer: (sessionId: string, questionId: string, answer: string) => void;
  updateMatchVerificationStatus: (
    matchId: string,
    status: MatchVerificationStatus,
    note?: string
  ) => void;
  deleteReport: (itemId: string) => void;
  runMatchingScan: () => Promise<{
    newMatchesCount: number;
    mode: 'gemini' | 'heuristic';
  }>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<ReportedItem[]>([]);
  const [matches, setMatches] = useState<AIMatch[]>([]);
  const [verifications, setVerifications] = useState<VerificationSession[]>([]);
  const [activities, setActivities] = useState<PlatformActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeUser = getStoredUser();
  const activeUni = getUniversityById(activeUser?.universityId);

  const scopedItems = useMemo(
    () => items.filter((i) => i.universityId === activeUni.id),
    [items, activeUni.id]
  );

  const scopedMatches = useMemo(() => {
    const itemIds = new Set(scopedItems.map((i) => i.id));
    return matches.filter(
      (m) => itemIds.has(m.lostItemId) && itemIds.has(m.foundItemId)
    );
  }, [matches, scopedItems]);

  const scopedVerifications = useMemo(() => {
    const matchIds = new Set(scopedMatches.map((m) => m.id));
    return verifications.filter((v) => matchIds.has(v.matchId));
  }, [verifications, scopedMatches]);

  const persistLocal = useCallback(
    (
      nextItems: ReportedItem[],
      nextMatches: AIMatch[],
      nextVerifications: VerificationSession[],
      nextActivities: PlatformActivity[]
    ) => {
      void dataService.saveSnapshotLocal({
        items: nextItems,
        matches: nextMatches,
        verifications: nextVerifications,
        activities: nextActivities,
      });
    },
    []
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snapshot = await dataService.loadAll();
      setItems(snapshot.items);
      setMatches(snapshot.matches);
      setVerifications(snapshot.verifications);
      setActivities(snapshot.activities);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load platform data.');
    } finally {
      setLoading(false);
    }
  }, []);

  const resetDemo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snapshot = await dataService.resetDemoData();
      setItems(snapshot.items);
      setMatches(snapshot.matches);
      setVerifications(snapshot.verifications);
      setActivities(snapshot.activities);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset demo data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    void getAuthenticatedUser();
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        void getAuthenticatedUser();
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [refresh]);

  const createReport = useCallback(
    async (input: NewItemInput) => {
      const authUser = getStoredUser();
      const uni = getUniversityById(authUser?.universityId);

      const newItem: ReportedItem = {
        id: `item-${input.type}-${Date.now()}`,
        ...input,
        universityId: uni.id,
        universityName: uni.shortName,
        status: 'open',
        createdAt: new Date().toISOString(),
      };

      const detectedMatches = computePotentialMatches(newItem, scopedItems, scopedMatches);
      if (detectedMatches.length > 0) {
        newItem.status = 'matched';
      }

      const newActivities: PlatformActivity[] = [
        {
          id: `act-${Date.now()}`,
          action: 'report_created',
          title: `New ${input.type} item reported`,
          description: `${newItem.name} (${newItem.category}) at ${newItem.location}.`,
          timestamp: new Date().toISOString(),
        },
      ];

      if (detectedMatches.length > 0) {
        newActivities.unshift({
          id: `act-match-${Date.now()}`,
          action: 'match_detected',
          title: `${detectedMatches.length} potential match${detectedMatches.length > 1 ? 'es' : ''} found`,
          description: `Heuristic check flagged candidate match(es) for ${newItem.name}.`,
          timestamp: new Date().toISOString(),
        });
      }

      await dataService.insertReportWithMatches(newItem, detectedMatches, newActivities);

      const nextItems = [newItem, ...items];
      const nextMatches = [...detectedMatches, ...matches];
      const nextActivities = [...newActivities, ...activities];

      setItems(nextItems);
      setMatches(nextMatches);
      setActivities(nextActivities);
      persistLocal(nextItems, nextMatches, verifications, nextActivities);

      pushToast({
        title: `${input.type === 'lost' ? 'Lost' : 'Found'} report logged`,
        description:
          detectedMatches.length > 0
            ? `${newItem.name} matched ${detectedMatches.length} existing report(s).`
            : `${newItem.name} added to ${uni.shortName} server.`,
        tone: 'lime',
      });

      return { item: newItem, newMatchesCount: detectedMatches.length };
    },
    [items, scopedItems, matches, scopedMatches, verifications, activities, persistLocal, pushToast]
  );

  const startVerificationForMatch = useCallback(
    (
      matchId: string,
      claimantName?: string,
      claimantEmail?: string
    ): VerificationSession => {
      const existing = verifications.find((v) => v.matchId === matchId);
      if (existing) return existing;

      const authUser = getStoredUser();
      const resolvedName = claimantName || authUser?.name || 'Campus Claimant';
      const resolvedEmail = claimantEmail || authUser?.email || 'student@northgate.edu';

      const match = matches.find((m) => m.id === matchId);
      const lostItem = items.find((i) => i.id === match?.lostItemId);
      const itemName = lostItem?.name ?? 'reported item';

      const newSession: VerificationSession = {
        id: `ver-${Date.now()}`,
        matchId,
        claimantName: resolvedName,
        claimantEmail: resolvedEmail,
        status: 'in_progress',
        progress: 0,
        questions: [
          {
            id: `q-${Date.now()}-1`,
            prompt: `Describe any distinctive mark, sticker, or wear on "${itemName}" not visible in public listings.`,
            answered: false,
          },
          {
            id: `q-${Date.now()}-2`,
            prompt: 'What specific contents, accessories, or identifiers were with the item?',
            answered: false,
          },
          {
            id: `q-${Date.now()}-3`,
            prompt: 'Confirm the approximate time window and exact spot where it was last in your possession.',
            answered: false,
          },
        ],
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'assistant',
            content: `Verification started for "${itemName}". Please answer each ownership question accurately. Claims are only approved after staff review.`,
            timestamp: new Date().toISOString(),
          },
        ],
        updatedAt: new Date().toISOString(),
      };

      const nextVerifications = [newSession, ...verifications];
      const nextMatches = matches.map((m) =>
        m.id === matchId ? { ...m, verificationStatus: 'in_progress' as const } : m
      );

      setVerifications(nextVerifications);
      setMatches(nextMatches);
      persistLocal(items, nextMatches, nextVerifications, activities);
      void dataService
        .upsertVerificationSession(newSession, 'in_progress')
        .catch((err) => setError(err instanceof Error ? err.message : 'Sync failed'));

      return newSession;
    },
    [verifications, matches, items, activities, persistLocal, pushToast]
  );

  const startDirectVerificationForItem = useCallback(
    (
      itemId: string,
      claimantName?: string,
      claimantEmail?: string
    ): VerificationSession => {
      const authUser = getStoredUser();
      const resolvedName = claimantName || authUser?.name || 'Campus Claimant';
      const resolvedEmail = claimantEmail || authUser?.email || 'student@northgate.edu';

      const existingMatch = matches.find(
        (m) => m.lostItemId === itemId || m.foundItemId === itemId
      );
      if (existingMatch) {
        return startVerificationForMatch(
          existingMatch.id,
          resolvedName,
          resolvedEmail
        );
      }

      const targetItem = items.find((i) => i.id === itemId);
      const syntheticMatch: AIMatch = {
        id: `match-direct-${Date.now()}`,
        lostItemId: itemId,
        foundItemId: itemId,
        confidence: 100,
        reasons: ['Direct claimant ownership verification request'],
        verificationStatus: 'in_progress',
        engineMode: 'demo_heuristic',
        createdAt: new Date().toISOString(),
      };

      const itemName = targetItem?.name ?? 'reported item';
      const newSession: VerificationSession = {
        id: `ver-${Date.now()}`,
        matchId: syntheticMatch.id,
        claimantName: resolvedName,
        claimantEmail: resolvedEmail,
        status: 'in_progress',
        progress: 0,
        questions: [
          {
            id: `q-${Date.now()}-1`,
            prompt: `Describe a distinctive mark, serial number, or hidden feature of "${itemName}".`,
            answered: false,
          },
          {
            id: `q-${Date.now()}-2`,
            prompt: 'Confirm where and when you last had this item.',
            answered: false,
          },
        ],
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'assistant',
            content: `Direct verification started for "${itemName}". Answer the ownership questions below to verify the product.`,
            timestamp: new Date().toISOString(),
          },
        ],
        updatedAt: new Date().toISOString(),
      };

      const newActivity: PlatformActivity = {
        id: `act-ver-${Date.now()}`,
        action: 'verification_submitted',
        title: 'Direct ownership verification started',
        description: `${resolvedName} initiated verification for ${itemName}.`,
        timestamp: new Date().toISOString(),
      };

      const nextMatches = [syntheticMatch, ...matches];
      const nextVerifications = [newSession, ...verifications];
      const nextActivities = [newActivity, ...activities];
      setMatches(nextMatches);
      setVerifications(nextVerifications);
      setActivities(nextActivities);
      persistLocal(items, nextMatches, nextVerifications, nextActivities);

      void dataService
        .insertDirectVerification(syntheticMatch, newSession, newActivity)
        .catch((err) => setError(err instanceof Error ? err.message : 'Sync failed'));

      return newSession;
    },
    [matches, items, verifications, activities, startVerificationForMatch, persistLocal]
  );

  const submitVerificationAnswer = useCallback(
    (sessionId: string, questionId: string, answer: string) => {
      const trimmed = answer.trim();
      if (!trimmed) return;

      let targetMatchId = '';
      let completedNow = false;
      let rejectedNow = false;
      let rejectionReason = '';
      let updatedSessionRef: VerificationSession | undefined;

      const nextVerifications = verifications.map((session) => {
        if (session.id !== sessionId) return session;
        targetMatchId = session.matchId;

        const updatedQuestions = session.questions.map((q) =>
          q.id === questionId ? { ...q, answered: true, answer: trimmed } : q
        );
        const answeredCount = updatedQuestions.filter((q) => q.answered).length;
        const progress = Math.round((answeredCount / updatedQuestions.length) * 100);
        const allDone = answeredCount === updatedQuestions.length;
        completedNow = allDone;

        let nextSessionStatus: VerificationSession['status'] = 'in_progress';
        let systemMessageContent = '';

        if (allDone) {
          const match = matches.find((m) => m.id === session.matchId);
          const lostItem = items.find((i) => i.id === match?.lostItemId);
          const foundItem = items.find((i) => i.id === match?.foundItemId);
          const evalResult = evaluateVerificationAnswers(
            updatedQuestions,
            lostItem,
            foundItem
          );

          if (!evalResult || !evalResult.passed) {
            rejectedNow = true;
            rejectionReason =
              evalResult?.summary ||
              'Answers did not match the recorded ownership proof.';
            nextSessionStatus = 'rejected';
            systemMessageContent = `Verification strictly rejected (${evalResult?.score ?? 10}% proof alignment): ${rejectionReason}`;
          } else {
            nextSessionStatus = 'pending_admin_review';
            systemMessageContent = `All ownership questions answered (${evalResult.score}% proof alignment). Status updated to Pending Review.`;
          }
        }

        const newMessages = [
          ...session.messages,
          {
            id: `msg-${Date.now()}-c`,
            sender: 'claimant' as const,
            content: trimmed,
            timestamp: new Date().toISOString(),
          },
          ...(allDone
            ? [
                {
                  id: `msg-${Date.now()}-s`,
                  sender: 'system' as const,
                  content: systemMessageContent,
                  timestamp: new Date().toISOString(),
                },
              ]
            : []),
        ];

        updatedSessionRef = {
          ...session,
          questions: updatedQuestions,
          progress,
          status: nextSessionStatus,
          messages: newMessages,
          updatedAt: new Date().toISOString(),
        };
        return updatedSessionRef;
      });

      const nextStatus: MatchVerificationStatus = rejectedNow
        ? 'rejected'
        : completedNow
          ? 'pending_admin_review'
          : 'in_progress';

      const nextMatches = matches.map((m) =>
        m.id === targetMatchId ? { ...m, verificationStatus: nextStatus } : m
      );

      let newActivity: PlatformActivity | undefined;
      let nextActivities = activities;
      if (rejectedNow) {
        newActivity = {
          id: `act-${Date.now()}`,
          action: 'verification_submitted',
          title: 'Verification strictly rejected',
          description: `Wrong ownership answers rejected for match ${targetMatchId}.`,
          timestamp: new Date().toISOString(),
        };
        nextActivities = [newActivity, ...activities];
        pushToast({
          title: 'Verification rejected',
          description: rejectionReason,
          tone: 'error',
        });
      } else if (completedNow) {
        newActivity = {
          id: `act-${Date.now()}`,
          action: 'verification_submitted',
          title: 'Verification submitted for review',
          description: `Claimant completed all ownership questions for match ${targetMatchId}.`,
          timestamp: new Date().toISOString(),
        };
        nextActivities = [newActivity, ...activities];
      }

      setVerifications(nextVerifications);
      setMatches(nextMatches);
      setActivities(nextActivities);
      persistLocal(items, nextMatches, nextVerifications, nextActivities);

      if (updatedSessionRef) {
        void dataService
          .upsertVerificationSession(updatedSessionRef, nextStatus, newActivity)
          .catch((err) => setError(err instanceof Error ? err.message : 'Sync failed'));
      }
    },
    [verifications, matches, items, activities, persistLocal, pushToast]
  );

  const updateMatchVerificationStatus = useCallback(
    (matchId: string, status: MatchVerificationStatus, note?: string) => {
      const targetMatch = matches.find((m) => m.id === matchId);
      if (!targetMatch) return;

      const nextMatches = matches.map((m) =>
        m.id === matchId ? { ...m, verificationStatus: status } : m
      );

      let updatedSessionRef: VerificationSession | undefined;
      const nextVerifications = verifications.map((v) => {
        if (v.matchId !== matchId) return v;
        updatedSessionRef = {
          ...v,
          status,
          messages: note
            ? [
                ...v.messages,
                {
                  id: `msg-${Date.now()}-admin`,
                  sender: 'system' as const,
                  content: note,
                  timestamp: new Date().toISOString(),
                },
              ]
            : v.messages,
          updatedAt: new Date().toISOString(),
        };
        return updatedSessionRef;
      });

      const targetItemStatus: ItemStatus =
        status === 'verified' ? 'recovered' : 'open';

      const nextItems = items.map((item) => {
        if (
          item.id === targetMatch.lostItemId ||
          item.id === targetMatch.foundItemId
        ) {
          if (status === 'verified' || status === 'rejected') {
            return { ...item, status: targetItemStatus };
          }
        }
        return item;
      });

      const lostItem = items.find((i) => i.id === targetMatch.lostItemId);
      const newActivity: PlatformActivity = {
        id: `act-${Date.now()}`,
        action: status === 'verified' ? 'claim_approved' : 'claim_rejected',
        title:
          status === 'verified'
            ? 'Claim verified & item recovered'
            : 'Claim rejected by administrator',
        description: `${lostItem?.name ?? 'Item'} (${matchId}) marked as ${status.replace(/_/g, ' ')}.`,
        timestamp: new Date().toISOString(),
      };
      const nextActivities = [newActivity, ...activities];

      setMatches(nextMatches);
      setVerifications(nextVerifications);
      setItems(nextItems);
      setActivities(nextActivities);
      persistLocal(nextItems, nextMatches, nextVerifications, nextActivities);

      void dataService
        .updateMatchAndItemsStatus(
          matchId,
          status,
          [targetMatch.lostItemId, targetMatch.foundItemId],
          targetItemStatus,
          updatedSessionRef,
          newActivity
        )
        .catch((err) => setError(err instanceof Error ? err.message : 'Sync failed'));

      if (status === 'verified' || status === 'rejected') {
        pushToast({
          title: status === 'verified' ? 'Product verified' : 'Claim rejected',
          description: `${lostItem?.name ?? 'Item'} marked as ${status}.`,
          tone: status === 'verified' ? 'lime' : 'info',
        });
      }
    },
    [matches, verifications, items, activities, persistLocal, pushToast]
  );

  const deleteReport = useCallback(
    (itemId: string) => {
      const target = items.find((i) => i.id === itemId);
      const nextItems = items.filter((i) => i.id !== itemId);
      const nextMatches = matches.filter(
        (m) => m.lostItemId !== itemId && m.foundItemId !== itemId
      );
      const newActivity: PlatformActivity | undefined = target
        ? {
            id: `act-${Date.now()}`,
            action: 'claim_rejected',
            title: 'Report removed by administrator',
            description: `Removed ${target.type} report: ${target.name}.`,
            timestamp: new Date().toISOString(),
          }
        : undefined;
      const nextActivities = newActivity ? [newActivity, ...activities] : activities;

      setItems(nextItems);
      setMatches(nextMatches);
      setActivities(nextActivities);
      persistLocal(nextItems, nextMatches, verifications, nextActivities);

      void dataService
        .deleteReportById(itemId, newActivity)
        .catch((err) => setError(err instanceof Error ? err.message : 'Delete failed'));
    },
    [items, matches, verifications, activities, persistLocal]
  );

  const runMatchingScan = useCallback(async () => {
    const { newMatches, mode } = await runAIMatchScan(scopedItems, scopedMatches);
    if (newMatches.length === 0) {
      return { newMatchesCount: 0, mode };
    }

    const matchedIds = Array.from(
      new Set(newMatches.flatMap((m) => [m.lostItemId, m.foundItemId]))
    );

    const nextItems = items.map((item) =>
      matchedIds.includes(item.id) && item.status === 'open'
        ? { ...item, status: 'matched' as const }
        : item
    );
    const nextMatches = [...newMatches, ...matches];
    const newActivity: PlatformActivity = {
      id: `act-scan-${Date.now()}`,
      action: 'match_detected',
      title: `AI scan found ${newMatches.length} new match${newMatches.length > 1 ? 'es' : ''}`,
      description: `Engine: ${mode === 'gemini' ? 'Gemini AI' : 'Local Heuristic'} across open reports.`,
      timestamp: new Date().toISOString(),
    };
    const nextActivities = [newActivity, ...activities];

    setItems(nextItems);
    setMatches(nextMatches);
    setActivities(nextActivities);
    persistLocal(nextItems, nextMatches, verifications, nextActivities);

    await dataService.insertScannedMatches(newMatches, matchedIds, newActivity);
    pushToast({
      title: `AI Scan found ${newMatches.length} new match${newMatches.length > 1 ? 'es' : ''}`,
      description: `Scanned via ${mode === 'gemini' ? 'Gemini AI' : 'Semantic Engine'}.`,
      tone: 'lime',
    });
    return { newMatchesCount: newMatches.length, mode };
  }, [items, scopedItems, matches, scopedMatches, verifications, activities, persistLocal, pushToast]);

  return (
    <AppContext.Provider
      value={{
        items: scopedItems,
        matches: scopedMatches,
        verifications: scopedVerifications,
        activities,
        loading,
        error,
        refresh,
        resetDemo,
        createReport,
        startVerificationForMatch,
        startDirectVerificationForItem,
        submitVerificationAnswer,
        updateMatchVerificationStatus,
        deleteReport,
        runMatchingScan,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppProvider');
  }
  return ctx;
}
