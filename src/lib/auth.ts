import { isSupabaseEnabled, supabase } from './supabase';
import { dataService } from '../services/dataService';
import {
  getUniversityById,
} from '../config/universities';

export interface AuthUser {
  id?: string;
  name: string;
  email: string;
  universityId: string;
  universityName: string;
  provider: 'google' | 'password' | 'sso';
}

const DEMO_USER_KEY = 'findora_demo_user';
const REGISTERED_ACCOUNTS_KEY = 'findora_registered_accounts';

interface RegisteredAccount {
  name: string;
  email: string;
  password: string;
  universityId: string;
  universityName: string;
}

function getRegisteredAccounts(): RegisteredAccount[] {
  try {
    const raw = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as RegisteredAccount[]) : [];
  } catch {
    return [];
  }
}

function saveRegisteredAccount(acct: RegisteredAccount): void {
  try {
    const list = getRegisteredAccounts();
    const idx = list.findIndex(
      (a) => a.email.toLowerCase() === acct.email.toLowerCase()
    );
    if (idx >= 0) {
      list[idx] = acct;
    } else {
      list.push(acct);
    }
    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      id?: string;
      name?: string;
      contact?: string;
      email?: string;
      universityId?: string;
      universityName?: string;
      provider?: AuthUser['provider'];
    };
    const uni = getUniversityById(parsed.universityId);
    return {
      id: parsed.id,
      name: parsed.name || 'Campus Member',
      email: parsed.email || parsed.contact || `student@${uni.domains[0]}`,
      universityId: uni.id,
      universityName: parsed.universityName || uni.shortName,
      provider: parsed.provider || 'password',
    };
  } catch {
    return null;
  }
}

export function setStoredUser(user: AuthUser): void {
  try {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredUser(): void {
  try {
    localStorage.removeItem(DEMO_USER_KEY);
  } catch {
    // Ignore
  }
}

export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase.auth.getUser();
    if (!error && data.user) {
      const stored = getStoredUser();
      const uni = getUniversityById(
        (data.user.user_metadata?.university_id as string | undefined) ||
          stored?.universityId
      );
      const user: AuthUser = {
        id: data.user.id,
        name:
          (data.user.user_metadata?.full_name as string | undefined) ||
          data.user.email?.split('@')[0] ||
          'User',
        email: data.user.email || '',
        universityId: uni.id,
        universityName: uni.shortName,
        provider:
          data.user.app_metadata?.provider === 'google' ? 'google' : 'password',
      };
      setStoredUser(user);
      void dataService.upsertUserProfile({
        id: user.id,
        email: user.email,
        fullName: user.name,
        universityId: user.universityId,
        universityName: user.universityName,
        authProvider: user.provider === 'google' ? 'google' : 'otp',
      });
      return user;
    }
  }

  return getStoredUser();
}

export async function signOutUser(): Promise<void> {
  clearStoredUser();
  if (isSupabaseEnabled && supabase) {
    await supabase.auth.signOut();
  }
}

export async function signInSimple(
  email: string,
  password: string,
  universityId: string
): Promise<{ user?: AuthUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const uni = getUniversityById(universityId);

  const registered = getRegisteredAccounts().find(
    (a) => a.email.toLowerCase() === cleanEmail
  );

  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (!error && data.user) {
      const userUniId =
        (data.user.user_metadata?.university_id as string | undefined) || uni.id;
      if (userUniId !== uni.id) {
        const userUni = getUniversityById(userUniId);
        return {
          error: `This account belongs to ${userUni.shortName}. Please switch to the ${userUni.shortName} server to sign in.`,
        };
      }
      const user: AuthUser = {
        id: data.user.id,
        name:
          (data.user.user_metadata?.full_name as string | undefined) ||
          cleanEmail.split('@')[0] ||
          'User',
        email: data.user.email || cleanEmail,
        universityId: uni.id,
        universityName: uni.shortName,
        provider: 'password',
      };
      setStoredUser(user);
      await dataService.upsertUserProfile({
        id: user.id,
        email: user.email,
        fullName: user.name,
        universityId: uni.id,
        universityName: uni.shortName,
        authProvider: 'otp',
      });
      return { user };
    }

    if (error && !error.message.toLowerCase().includes('email not confirmed')) {
      if (!registered) {
        return {
          error: 'No account found for this email. Please create an account first.',
        };
      }
    }
  }

  if (!registered) {
    return {
      error: 'No account found for this email. Please create an account first.',
    };
  }
  if (registered.universityId !== uni.id) {
    return {
      error: `This account belongs to ${registered.universityName}. Please select ${registered.universityName} to sign in.`,
    };
  }
  if (registered.password !== password) {
    return { error: 'Incorrect password. Please try again.' };
  }

  const user: AuthUser = {
    name: registered.name,
    email: registered.email,
    universityId: uni.id,
    universityName: uni.shortName,
    provider: 'password',
  };
  setStoredUser(user);
  await dataService.upsertUserProfile({
    email: user.email,
    fullName: user.name,
    universityId: uni.id,
    universityName: uni.shortName,
    authProvider: 'otp',
  });
  return { user };
}

export async function signUpSimple(
  fullName: string,
  email: string,
  password: string,
  universityId: string
): Promise<{ user?: AuthUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const uni = getUniversityById(universityId);
  const cleanName = fullName.trim() || cleanEmail.split('@')[0] || 'Student';

  let userId: string | undefined;

  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          university_id: uni.id,
          university_name: uni.shortName,
        },
      },
    });
    const msg = error?.message.toLowerCase() ?? '';
    const isIgnorable =
      !error ||
      msg.includes('already registered') ||
      msg.includes('rate limit') ||
      msg.includes('email');

    if (!isIgnorable && error) {
      return { error: error.message };
    }
    userId = data.user?.id;
  }

  saveRegisteredAccount({
    name: cleanName,
    email: cleanEmail,
    password,
    universityId: uni.id,
    universityName: uni.shortName,
  });

  const user: AuthUser = {
    id: userId,
    name: cleanName,
    email: cleanEmail,
    universityId: uni.id,
    universityName: uni.shortName,
    provider: 'password',
  };
  setStoredUser(user);
  await dataService.upsertUserProfile({
    id: userId,
    email: cleanEmail,
    fullName: cleanName,
    universityId: uni.id,
    universityName: uni.shortName,
    authProvider: 'otp',
  });
  return { user };
}

export function completeDemoGoogleSignIn(
  name: string,
  email: string,
  universityId: string
): AuthUser {
  const uni = getUniversityById(universityId);
  const user: AuthUser = {
    name: name.trim() || email.split('@')[0] || 'Student',
    email: email.trim(),
    universityId: uni.id,
    universityName: uni.shortName,
    provider: 'google',
  };
  setStoredUser(user);
  void dataService.upsertUserProfile({
    email: user.email,
    fullName: user.name,
    universityId: uni.id,
    universityName: uni.shortName,
    authProvider: 'google',
  });
  return user;
}
