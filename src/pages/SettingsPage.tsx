import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Bell,
  Shield,
  Sparkles,
  Building2,
  LogOut,
  Check,
  RotateCcw,
  Type,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../config/app';
import {
  getStoredUser,
  setStoredUser,
  signOutUser,
} from '../lib/auth';
import {
  DEFAULT_SETTINGS,
  FONT_OPTIONS,
  LINE_SPACING_OPTIONS,
  TEXT_SIZE_OPTIONS,
  applyTypographySettings,
  loadSettings,
  saveSettings,
  type UserSettings,
} from '../lib/preferences';
import { dataService } from '../services/dataService';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-white">{label}</p>
        <p className="mt-0.5 text-[11px] text-zinc-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
          checked
            ? 'border-[#C6F432] bg-[#C6F432]'
            : 'border-white/15 bg-white/10'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
            checked
              ? 'translate-x-6 bg-[#0B0B0C]'
              : 'translate-x-1 bg-zinc-400'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const stored = getStoredUser();

  const [fullName, setFullName] = useState(stored?.name ?? 'Campus Member');
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    applyTypographySettings(settings);
  }, [
    settings.fontFamily,
    settings.textSize,
    settings.lineSpacing,
    settings.highContrastText,
  ]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    saveSettings(settings);
    applyTypographySettings(settings);

    if (stored) {
      const updatedUser = {
        ...stored,
        name: fullName.trim() || stored.name,
      };
      setStoredUser(updatedUser);
      await dataService.upsertUserProfile({
        id: updatedUser.id,
        email: updatedUser.email,
        fullName: updatedUser.name,
        universityId: updatedUser.universityId,
        universityName: updatedUser.universityName,
        authProvider:
          updatedUser.provider === 'google'
            ? 'google'
            : updatedUser.provider === 'sso'
              ? 'sso'
              : 'otp',
      });
    }

    setSaving(false);
    pushToast({
      title: 'Settings saved',
      description: 'Account details and platform preferences updated.',
      tone: 'lime',
    });
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    saveSettings(DEFAULT_SETTINGS);
    applyTypographySettings(DEFAULT_SETTINGS);
    pushToast({
      title: 'Preferences reset',
      description: 'Restored default privacy, notification, font, and AI settings.',
      tone: 'info',
    });
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-6">
      {/* Account Details */}
      <Card padding="lg">
        <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#C6F432] text-xl font-bold text-[#0B0B0C] shadow-[0_0_24px_rgba(198,244,50,0.25)]">
              {fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-white">
                  {fullName || 'Account Details'}
                </h2>
                <span className="rounded-md border border-[#C6F432]/30 bg-[#C6F432]/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#C6F432]">
                  {stored?.provider ?? 'password'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-400">
                {stored?.email ?? 'student@iitb.ac.in'}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-300">
                <Building2 className="h-3.5 w-3.5 text-[#C6F432]" />
                {stored?.universityName ?? 'IIT Bombay'} Server
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link to="/auth">
              <Button type="button" variant="secondary" size="sm">
                Switch Account
              </Button>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                void signOutUser().then(() => navigate('/auth'));
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-name"
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-300"
            >
              <User className="h-3.5 w-3.5 text-zinc-500" />
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white focus:border-[#C6F432] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="block text-xs font-medium text-zinc-300"
            >
              Registered Email
            </label>
            <input
              id="settings-email"
              type="email"
              value={stored?.email ?? ''}
              disabled
              className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-white/10 bg-[#0B0B0C]/60 px-3.5 py-2 text-sm text-zinc-400"
            />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Notifications */}
        <Card>
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <Bell className="h-4 w-4 text-[#C6F432]" />
            <h3 className="text-sm font-semibold text-white">Notifications</h3>
          </div>
          <div className="divide-y divide-white/[0.06] pt-1">
            <ToggleRow
              label="AI Match Alerts"
              description="Notify immediately when a matching item is detected."
              checked={settings.aiMatchAlerts}
              onChange={(v) => setSettings((s) => ({ ...s, aiMatchAlerts: v }))}
            />
            <ToggleRow
              label="Verification & Handover Updates"
              description="Updates when staff review or approve your claim."
              checked={settings.claimUpdates}
              onChange={(v) => setSettings((s) => ({ ...s, claimUpdates: v }))}
            />
            <ToggleRow
              label="Daily Campus Digest"
              description="Summary of newly found items at your university."
              checked={settings.campusDigest}
              onChange={(v) => setSettings((s) => ({ ...s, campusDigest: v }))}
            />
          </div>
        </Card>

        {/* Privacy & Security */}
        <Card>
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <Shield className="h-4 w-4 text-[#C6F432]" />
            <h3 className="text-sm font-semibold text-white">
              Privacy &amp; Security
            </h3>
          </div>
          <div className="divide-y divide-white/[0.06] pt-1">
            <ToggleRow
              label="Hide Contact Details Publicly"
              description="Keep email hidden until ownership is verified."
              checked={settings.hideContactPublicly}
              onChange={(v) =>
                setSettings((s) => ({ ...s, hideContactPublicly: v }))
              }
            />
            <ToggleRow
              label="Protect Verification Hints"
              description="Keep serial numbers and private marks restricted to staff."
              checked={settings.protectVerificationHints}
              onChange={(v) =>
                setSettings((s) => ({ ...s, protectVerificationHints: v }))
              }
            />
            <ToggleRow
              label="Enable AI Visual Matching"
              description="Allow Gemini & semantic engine to scan your reports."
              checked={settings.enableAiMatching}
              onChange={(v) =>
                setSettings((s) => ({ ...s, enableAiMatching: v }))
              }
            />
          </div>
        </Card>
      </div>

      {/* Campus & AI Matching Preferences */}
      <Card>
        <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
          <Sparkles className="h-4 w-4 text-[#C6F432]" />
          <h3 className="text-sm font-semibold text-white">
            Campus &amp; AI Matching Preferences
          </h3>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-default-location"
              className="block text-xs font-medium text-zinc-300"
            >
              Default Campus Zone
            </label>
            <select
              id="settings-default-location"
              value={settings.defaultLocation}
              onChange={(e) =>
                setSettings((s) => ({ ...s, defaultLocation: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white focus:border-[#C6F432] focus:outline-none"
            >
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-zinc-300">
              <label htmlFor="settings-threshold">
                Minimum AI Match Threshold
              </label>
              <span className="font-semibold text-[#C6F432]">
                {settings.minMatchConfidence}%
              </span>
            </div>
            <input
              id="settings-threshold"
              type="range"
              min={45}
              max={90}
              step={5}
              value={settings.minMatchConfidence}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  minMatchConfidence: Number(e.target.value),
                }))
              }
              className="mt-3 w-full accent-[#C6F432]"
            />
            <p className="mt-1 text-[11px] text-zinc-500">
              Only highlight candidate matches at or above this confidence score.
            </p>
          </div>
        </div>
      </Card>

      {/* Font & Text Preferences */}
      <Card>
        <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
          <Type className="h-4 w-4 text-[#C6F432]" />
          <h3 className="text-sm font-semibold text-white">
            Font &amp; Text Appearance
          </h3>
        </div>

        <div className="mt-4 space-y-5">
          {/* Font Family */}
          <div>
            <p className="text-xs font-medium text-zinc-300">Font Family</p>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {FONT_OPTIONS.map((font) => {
                const active = settings.fontFamily === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() =>
                      setSettings((s) => ({ ...s, fontFamily: font.id }))
                    }
                    style={{ fontFamily: font.stack }}
                    className={`rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#C6F432] bg-[#C6F432]/12 shadow-[0_0_16px_rgba(198,244,50,0.12)]'
                        : 'border-white/10 bg-[#0B0B0C] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">
                        {font.label}
                      </span>
                      {active && (
                        <span className="h-2 w-2 rounded-full bg-[#C6F432]" />
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {font.sample}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Size & Line Spacing */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-zinc-300">Text Size</p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TEXT_SIZE_OPTIONS.map((opt) => {
                  const active = settings.textSize === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setSettings((s) => ({ ...s, textSize: opt.id }))
                      }
                      className={`rounded-lg border px-2.5 py-2 text-center text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C6F432] bg-[#C6F432] text-[#0B0B0C] font-semibold'
                          : 'border-white/15 bg-[#0B0B0C] text-zinc-300 hover:border-white/30'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-300">Line Spacing</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {LINE_SPACING_OPTIONS.map((opt) => {
                  const active = settings.lineSpacing === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setSettings((s) => ({ ...s, lineSpacing: opt.id }))
                      }
                      className={`rounded-lg border px-2.5 py-2 text-center text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C6F432] bg-[#C6F432] text-[#0B0B0C] font-semibold'
                          : 'border-white/15 bg-[#0B0B0C] text-zinc-300 hover:border-white/30'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* High Contrast Toggle */}
          <div className="border-t border-white/[0.06] pt-2">
            <ToggleRow
              label="High-Contrast Text"
              description="Boost secondary label brightness for sharper readability."
              checked={settings.highContrastText}
              onChange={(v) =>
                setSettings((s) => ({ ...s, highContrastText: v }))
              }
            />
          </div>

          {/* Live Text Preview */}
          <div className="rounded-xl border border-white/10 bg-[#0B0B0C] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#C6F432]">
              Live Typography Preview
            </p>
            <p className="mt-1.5 text-sm font-semibold text-white">
              Findora AI matched your Silver MacBook Pro (96% confidence)
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Located near Main Library 2F Desk. Complete ownership verification
              to unlock your secure campus pickup code.
            </p>
          </div>
        </div>
      </Card>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="secondary" onClick={handleReset}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </Button>

        <Button type="submit" loading={saving}>
          <Check className="h-4 w-4" />
          Save Settings
        </Button>
      </div>
    </form>
  );
}
