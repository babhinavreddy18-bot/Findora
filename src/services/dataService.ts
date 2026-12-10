import {
  DEMO_ACTIVITIES,
  DEMO_ITEMS,
  DEMO_MATCHES,
  DEMO_VERIFICATION_SESSIONS,
} from '../data/demoData';
import { isSupabaseEnabled, supabase } from '../lib/supabase';
import type {
  AIMatch,
  ItemStatus,
  MatchVerificationStatus,
  PlatformActivity,
  ReportedItem,
  UserProfile,
  VerificationSession,
} from '../types';

const STORAGE_KEY = 'findora_store_v1';

export interface AppStoreSnapshot {
  items: ReportedItem[];
  matches: AIMatch[];
  verifications: VerificationSession[];
  activities: PlatformActivity[];
}

function getDefaultSnapshot(): AppStoreSnapshot {
  return {
    items: DEMO_ITEMS,
    matches: DEMO_MATCHES,
    verifications: DEMO_VERIFICATION_SESSIONS,
    activities: DEMO_ACTIVITIES,
  };
}

// --- Row mappers (Supabase snake_case <-> TypeScript camelCase) ---

interface ItemRow {
  id: string;
  type: ReportedItem['type'];
  name: string;
  category: ReportedItem['category'];
  description: string;
  location: string;
  date_time: string;
  image_url: string;
  reporter_name: string;
  reporter_email: string;
  university_id?: string;
  university_name?: string;
  status: ItemStatus;
  verification_hint: string | null;
  created_at: string;
}

interface MatchRow {
  id: string;
  lost_item_id: string;
  found_item_id: string;
  confidence: number;
  reasons: string[];
  verification_status: MatchVerificationStatus;
  engine_mode: AIMatch['engineMode'];
  created_at: string;
}

interface VerificationRow {
  id: string;
  match_id: string;
  claimant_name: string;
  claimant_email: string;
  status: MatchVerificationStatus;
  progress: number;
  questions: VerificationSession['questions'];
  messages: VerificationSession['messages'];
  updated_at: string;
}

function toItem(row: ItemRow): ReportedItem {
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    category: row.category,
    description: row.description,
    location: row.location,
    dateTime: row.date_time,
    imageUrl: row.image_url,
    reporterName: row.reporter_name,
    reporterEmail: row.reporter_email,
    universityId: row.university_id || 'iitb',
    universityName: row.university_name || 'IIT Bombay',
    status: row.status,
    verificationHint: row.verification_hint ?? undefined,
    createdAt: row.created_at,
  };
}

function fromItem(item: ReportedItem): ItemRow {
  return {
    id: item.id,
    type: item.type,
    name: item.name,
    category: item.category,
    description: item.description,
    location: item.location,
    date_time: item.dateTime,
    image_url: item.imageUrl,
    reporter_name: item.reporterName,
    reporter_email: item.reporterEmail,
    university_id: item.universityId,
    university_name: item.universityName,
    status: item.status,
    verification_hint: item.verificationHint ?? null,
    created_at: item.createdAt,
  };
}

function toMatch(row: MatchRow): AIMatch {
  return {
    id: row.id,
    lostItemId: row.lost_item_id,
    foundItemId: row.found_item_id,
    confidence: row.confidence,
    reasons: Array.isArray(row.reasons) ? row.reasons : [],
    verificationStatus: row.verification_status,
    engineMode: row.engine_mode,
    createdAt: row.created_at,
  };
}

function fromMatch(m: AIMatch): MatchRow {
  return {
    id: m.id,
    lost_item_id: m.lostItemId,
    found_item_id: m.foundItemId,
    confidence: m.confidence,
    reasons: m.reasons,
    verification_status: m.verificationStatus,
    engine_mode: m.engineMode,
    created_at: m.createdAt,
  };
}

function toVerification(row: VerificationRow): VerificationSession {
  return {
    id: row.id,
    matchId: row.match_id,
    claimantName: row.claimant_name,
    claimantEmail: row.claimant_email,
    status: row.status,
    progress: row.progress,
    questions: Array.isArray(row.questions) ? row.questions : [],
    messages: Array.isArray(row.messages) ? row.messages : [],
    updatedAt: row.updated_at,
  };
}

function fromVerification(v: VerificationSession): VerificationRow {
  return {
    id: v.id,
    match_id: v.matchId,
    claimant_name: v.claimantName,
    claimant_email: v.claimantEmail,
    status: v.status,
    progress: v.progress,
    questions: v.questions,
    messages: v.messages,
    updated_at: v.updatedAt,
  };
}

async function seedSupabaseIfEmpty(): Promise<AppStoreSnapshot> {
  if (!supabase) return getDefaultSnapshot();
  const seed = getDefaultSnapshot();

  await supabase.from('reported_items').upsert(seed.items.map(fromItem));
  await supabase.from('ai_matches').upsert(seed.matches.map(fromMatch));
  await supabase
    .from('verification_sessions')
    .upsert(seed.verifications.map(fromVerification));
  await supabase.from('platform_activities').upsert(seed.activities);

  return seed;
}

export const dataService = {
  isSupabaseConnected(): boolean {
    return isSupabaseEnabled;
  },

  async loadAll(): Promise<AppStoreSnapshot> {
    if (supabase) {
      const [itemsRes, matchesRes, verRes, actRes] = await Promise.all([
        supabase
          .from('reported_items')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('ai_matches')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('verification_sessions')
          .select('*')
          .order('updated_at', { ascending: false }),
        supabase
          .from('platform_activities')
          .select('*')
          .order('timestamp', { ascending: false })
          .limit(30),
      ]);

      if (itemsRes.error) throw new Error(itemsRes.error.message);
      if (matchesRes.error) throw new Error(matchesRes.error.message);
      if (verRes.error) throw new Error(verRes.error.message);
      if (actRes.error) throw new Error(actRes.error.message);

      if ((itemsRes.data?.length ?? 0) === 0) {
        return seedSupabaseIfEmpty();
      }

      return {
        items: (itemsRes.data as ItemRow[]).map(toItem),
        matches: (matchesRes.data as MatchRow[]).map(toMatch),
        verifications: (verRes.data as VerificationRow[]).map(toVerification),
        activities: actRes.data as PlatformActivity[],
      };
    }

    // Local fallback when Supabase env vars are not configured
    await new Promise((r) => setTimeout(r, 150));
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = getDefaultSnapshot();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      return JSON.parse(raw) as AppStoreSnapshot;
    } catch {
      return getDefaultSnapshot();
    }
  },

  async saveSnapshotLocal(snapshot: AppStoreSnapshot): Promise<void> {
    if (supabase) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors
    }
  },

  async insertReportWithMatches(
    item: ReportedItem,
    newMatches: AIMatch[],
    newActivities: PlatformActivity[]
  ): Promise<void> {
    if (!supabase) return;
    let { error: itemErr } = await supabase
      .from('reported_items')
      .insert(fromItem(item));

    // Fallback if Supabase schema hasn't added university_id/university_name yet
    if (itemErr && itemErr.message.includes('university_')) {
      const { university_id: _u1, university_name: _u2, ...legacyRow } =
        fromItem(item);
      const retry = await supabase.from('reported_items').insert(legacyRow);
      itemErr = retry.error;
    }
    if (itemErr) {
      if (itemErr.message.toLowerCase().includes('permission denied')) {
        console.warn(
          'Supabase permission denied — run supabase/schema.sql in Supabase SQL Editor. Saving locally for now.'
        );
        return;
      }
      throw new Error(itemErr.message);
    }

    if (newMatches.length > 0) {
      const { error: matchErr } = await supabase
        .from('ai_matches')
        .insert(newMatches.map(fromMatch));
      if (matchErr) throw new Error(matchErr.message);
    }

    if (newActivities.length > 0) {
      const { error: actErr } = await supabase
        .from('platform_activities')
        .insert(newActivities);
      if (actErr) throw new Error(actErr.message);
    }
  },

  async insertScannedMatches(
    newMatches: AIMatch[],
    matchedItemIds: string[],
    activity?: PlatformActivity
  ): Promise<void> {
    if (!supabase) return;
    if (newMatches.length > 0) {
      const { error: matchErr } = await supabase
        .from('ai_matches')
        .insert(newMatches.map(fromMatch));
      if (matchErr) throw new Error(matchErr.message);
    }
    if (matchedItemIds.length > 0) {
      await supabase
        .from('reported_items')
        .update({ status: 'matched' })
        .in('id', matchedItemIds);
    }
    if (activity) {
      await supabase.from('platform_activities').insert(activity);
    }
  },

  async insertDirectVerification(
    match: AIMatch,
    session: VerificationSession,
    activity?: PlatformActivity
  ): Promise<void> {
    if (!supabase) return;
    const { error: matchErr } = await supabase
      .from('ai_matches')
      .insert(fromMatch(match));
    if (matchErr) throw new Error(matchErr.message);

    const { error: verErr } = await supabase
      .from('verification_sessions')
      .insert(fromVerification(session));
    if (verErr) throw new Error(verErr.message);

    if (activity) {
      await supabase.from('platform_activities').insert(activity);
    }
  },

  async upsertVerificationSession(
    session: VerificationSession,
    matchStatus: MatchVerificationStatus,
    activity?: PlatformActivity
  ): Promise<void> {
    if (!supabase) return;
    const { error: verErr } = await supabase
      .from('verification_sessions')
      .upsert(fromVerification(session));
    if (verErr) throw new Error(verErr.message);

    const { error: matchErr } = await supabase
      .from('ai_matches')
      .update({ verification_status: matchStatus })
      .eq('id', session.matchId);
    if (matchErr) throw new Error(matchErr.message);

    if (activity) {
      await supabase.from('platform_activities').insert(activity);
    }
  },

  async updateMatchAndItemsStatus(
    matchId: string,
    status: MatchVerificationStatus,
    itemIds: string[],
    itemStatus: ItemStatus,
    updatedSession?: VerificationSession,
    activity?: PlatformActivity
  ): Promise<void> {
    if (!supabase) return;
    const { error: matchErr } = await supabase
      .from('ai_matches')
      .update({ verification_status: status })
      .eq('id', matchId);
    if (matchErr) throw new Error(matchErr.message);

    if (itemIds.length > 0) {
      const { error: itemErr } = await supabase
        .from('reported_items')
        .update({ status: itemStatus })
        .in('id', itemIds);
      if (itemErr) {
      if (itemErr.message.toLowerCase().includes('permission denied')) {
        console.warn(
          'Supabase permission denied — run supabase/schema.sql in Supabase SQL Editor. Saving locally for now.'
        );
        return;
      }
      throw new Error(itemErr.message);
    }
    }

    if (updatedSession) {
      await supabase
        .from('verification_sessions')
        .upsert(fromVerification(updatedSession));
    }

    if (activity) {
      await supabase.from('platform_activities').insert(activity);
    }
  },

  async deleteReportById(
    itemId: string,
    activity?: PlatformActivity
  ): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from('reported_items')
      .delete()
      .eq('id', itemId);
    if (error) throw new Error(error.message);

    if (activity) {
      await supabase.from('platform_activities').insert(activity);
    }
  },

  async upsertUserProfile(profile: {
    id?: string;
    email: string;
    fullName: string;
    universityId?: string;
    universityName?: string;
    authProvider: 'google' | 'otp' | 'sso';
  }): Promise<void> {
    const now = new Date().toISOString();
    const record: UserProfile = {
      id: profile.id || `usr-${profile.email.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      email: profile.email,
      fullName: profile.fullName,
      universityId: profile.universityId || 'iitb',
      universityName: profile.universityName || 'IIT Bombay',
      authProvider: profile.authProvider,
      role: 'Member',
      lastSignInAt: now,
      createdAt: now,
    };

    try {
      const raw = localStorage.getItem('findora_user_profiles');
      const existing: UserProfile[] = raw ? (JSON.parse(raw) as UserProfile[]) : [];
      const idx = existing.findIndex((u) => u.email === record.email);
      if (idx >= 0) {
        existing[idx] = {
          ...existing[idx],
          fullName: record.fullName,
          authProvider: record.authProvider,
          lastSignInAt: now,
        };
      } else {
        existing.unshift(record);
      }
      localStorage.setItem('findora_user_profiles', JSON.stringify(existing));
    } catch {
      // Ignore storage errors
    }

    if (!supabase) return;
    await supabase.from('user_profiles').upsert(
      {
        id: record.id,
        email: record.email,
        full_name: record.fullName,
        university_id: record.universityId,
        university_name: record.universityName,
        auth_provider: record.authProvider,
        last_sign_in_at: now,
      },
      { onConflict: 'email' }
    );
  },

  async loadUserProfiles(): Promise<UserProfile[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .order('last_sign_in_at', { ascending: false });
      if (!error && data) {
        return (
          data as Array<{
            id: string;
            email: string;
            full_name: string;
            university_id?: string;
            university_name?: string;
            auth_provider: 'google' | 'otp' | 'sso';
            role: 'Member' | 'Staff' | 'Admin';
            last_sign_in_at: string;
            created_at: string;
          }>
        ).map((r) => ({
          id: r.id,
          email: r.email,
          fullName: r.full_name,
          universityId: r.university_id || 'iitb',
          universityName: r.university_name || 'IIT Bombay',
          authProvider: r.auth_provider,
          role: r.role,
          lastSignInAt: r.last_sign_in_at,
          createdAt: r.created_at,
        }));
      }
    }

    try {
      const raw = localStorage.getItem('findora_user_profiles');
      return raw ? (JSON.parse(raw) as UserProfile[]) : [];
    } catch {
      return [];
    }
  },

  async updateUserRole(email: string, role: 'Member' | 'Staff' | 'Admin'): Promise<void> {
    try {
      const raw = localStorage.getItem('findora_user_profiles');
      if (raw) {
        const list = (JSON.parse(raw) as UserProfile[]).map((u) =>
          u.email === email ? { ...u, role } : u
        );
        localStorage.setItem('findora_user_profiles', JSON.stringify(list));
      }
    } catch {
      // Ignore
    }
    if (!supabase) return;
    await supabase.from('user_profiles').update({ role }).eq('email', email);
  },

  async uploadItemImage(file: File): Promise<string | null> {
    if (!supabase) return null;
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from('item-images')
      .upload(path, file, { upsert: false });
    if (error) return null;

    const { data } = supabase.storage.from('item-images').getPublicUrl(path);
    return data.publicUrl;
  },

  async resetDemoData(): Promise<AppStoreSnapshot> {
    if (supabase) {
      await supabase.from('verification_sessions').delete().neq('id', '');
      await supabase.from('ai_matches').delete().neq('id', '');
      await supabase.from('reported_items').delete().neq('id', '');
      await supabase.from('platform_activities').delete().neq('id', '');
      return seedSupabaseIfEmpty();
    }

    await new Promise((r) => setTimeout(r, 150));
    const initial = getDefaultSnapshot();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    } catch {
      // Ignore
    }
    return initial;
  },
};
