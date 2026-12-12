import { CAMPUS_LOCATIONS } from '../config/app';

export type TextSizeOption = 'compact' | 'default' | 'large' | 'xl';
export type LineSpacingOption = 'compact' | 'normal' | 'relaxed';

export interface UserSettings {
  aiMatchAlerts: boolean;
  claimUpdates: boolean;
  campusDigest: boolean;
  hideContactPublicly: boolean;
  protectVerificationHints: boolean;
  enableAiMatching: boolean;
  defaultLocation: string;
  minMatchConfidence: number;
  textSize: TextSizeOption;
  lineSpacing: LineSpacingOption;
  highContrastText: boolean;
}

export const SETTINGS_KEY = 'findora_user_settings';

export const TEXT_SIZE_OPTIONS: Array<{
  id: TextSizeOption;
  label: string;
  px: string;
}> = [
  { id: 'compact', label: 'Compact', px: '14px' },
  { id: 'default', label: 'Default', px: '16px' },
  { id: 'large', label: 'Large', px: '17.5px' },
  { id: 'xl', label: 'Extra Large', px: '19px' },
];

export const LINE_SPACING_OPTIONS: Array<{
  id: LineSpacingOption;
  label: string;
  value: string;
}> = [
  { id: 'compact', label: 'Compact', value: '1.35' },
  { id: 'normal', label: 'Normal', value: '1.5' },
  { id: 'relaxed', label: 'Relaxed', value: '1.7' },
];

export const DEFAULT_SETTINGS: UserSettings = {
  aiMatchAlerts: true,
  claimUpdates: true,
  campusDigest: false,
  hideContactPublicly: true,
  protectVerificationHints: true,
  enableAiMatching: true,
  defaultLocation: CAMPUS_LOCATIONS[0],
  minMatchConfidence: 55,
  textSize: 'default',
  lineSpacing: 'normal',
  highContrastText: false,
};

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function applyTypographySettings(settings: UserSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  const sizeMeta =
    TEXT_SIZE_OPTIONS.find((s) => s.id === settings.textSize) ??
    TEXT_SIZE_OPTIONS[1];
  const spacingMeta =
    LINE_SPACING_OPTIONS.find((l) => l.id === settings.lineSpacing) ??
    LINE_SPACING_OPTIONS[1];

  root.style.removeProperty('--font-sans');
  root.style.fontSize = sizeMeta.px;
  root.style.setProperty('--app-line-height', spacingMeta.value);
  root.dataset.highContrast = settings.highContrastText ? 'true' : 'false';
}
