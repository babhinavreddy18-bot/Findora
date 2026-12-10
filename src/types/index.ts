import type { ITEM_CATEGORIES } from '../config/app';

export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export type ItemReportType = 'lost' | 'found';

export type ItemStatus =
  | 'open'
  | 'matched'
  | 'verification_pending'
  | 'recovered';

export interface ReportedItem {
  id: string;
  type: ItemReportType;
  name: string;
  category: ItemCategory;
  description: string;
  location: string;
  dateTime: string; // ISO string or readable datetime
  imageUrl: string;
  reporterName: string;
  reporterEmail: string;
  universityId: string;
  universityName: string;
  status: ItemStatus;
  createdAt: string;
  /** Hidden details kept by finder/owner for verification — not shown publicly */
  verificationHint?: string;
}

export type MatchVerificationStatus =
  | 'unverified'
  | 'in_progress'
  | 'pending_admin_review'
  | 'verified'
  | 'rejected';

export interface AIMatch {
  id: string;
  lostItemId: string;
  foundItemId: string;
  confidence: number; // 0-100
  reasons: string[];
  verificationStatus: MatchVerificationStatus;
  engineMode: 'demo_heuristic' | 'gemini_vision';
  createdAt: string;
}

export interface VerificationMessage {
  id: string;
  sender: 'assistant' | 'claimant' | 'system';
  content: string;
  timestamp: string;
}

export interface VerificationQuestion {
  id: string;
  prompt: string;
  answered: boolean;
  answer?: string;
}

export interface VerificationSession {
  id: string;
  matchId: string;
  claimantName: string;
  claimantEmail: string;
  status: MatchVerificationStatus;
  progress: number; // 0-100
  questions: VerificationQuestion[];
  messages: VerificationMessage[];
  updatedAt: string;
}

export interface PlatformActivity {
  id: string;
  action: 'report_created' | 'match_detected' | 'verification_submitted' | 'claim_approved' | 'claim_rejected' | 'item_recovered';
  title: string;
  description: string;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  universityId: string;
  universityName: string;
  authProvider: 'google' | 'otp' | 'sso';
  role: 'Member' | 'Staff' | 'Admin';
  lastSignInAt: string;
  createdAt: string;
}
