import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Upload,
  Camera,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES, APP_CONFIG } from '../../config/app';
import { useAppStore } from '../../context/AppContext';
import { dataService } from '../../services/dataService';
import { compressImageFile } from '../../lib/imageUtils';
import { getStoredUser } from '../../lib/auth';
import type { ItemCategory } from '../../types';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

const STORAGE_LOCATIONS = [
  'Turned in to Student Union Security Desk (Bin #14)',
  'Main Library — 2nd Floor Circulation Desk',
  'Campus Safety & Lost Property Office',
  'Engineering Block B — Reception Desk',
  'Held by Finder — Pending Desk Drop-off',
];

export function ReportFoundForm() {
  const { createReport } = useAppStore();
  const storedUser = getStoredUser();

  const [category, setCategory] = useState<ItemCategory>('Keys & Access Cards');
  const [visibleDetails, setVisibleDetails] = useState('');
  const [foundLocation, setFoundLocation] = useState<string>(CAMPUS_LOCATIONS[0]);
  const [foundDate, setFoundDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [foundTime, setFoundTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
  });
  const [storageLocation, setStorageLocation] = useState(STORAGE_LOCATIONS[0]);
  const [privateNote, setPrivateNote] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    id: string;
    name: string;
    newMatchesCount: number;
  } | null>(null);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    setFormError(null);
    setUploadingPhoto(true);
    try {
      const { file: compressedFile, dataUrl } = await compressImageFile(file);
      const uploadedUrl = await dataService.uploadItemImage(compressedFile);
      setImageUrl(uploadedUrl || dataUrl);
    } catch {
      setFormError('Could not process this photo. Please try taking it again.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (visibleDetails.trim().length < 5) {
      setFormError('Please enter visible item details (at least 5 characters).');
      return;
    }
    if (!foundLocation.trim()) {
      setFormError('Please specify where the item was found.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createReport({
        type: 'found',
        name: visibleDetails.trim(),
        category,
        description: `${visibleDetails.trim()}. Storage: ${storageLocation}.`,
        location: foundLocation.trim(),
        dateTime: `${foundDate}T${foundTime}`,
        imageUrl: imageUrl.trim(),
        reporterName: storedUser?.name ?? 'Campus Finder',
        reporterEmail: storedUser?.email ?? 'desk@northgate.edu',
        verificationHint: privateNote.trim() || undefined,
      });

      setSubmittedResult({
        id: result.item.id,
        name: result.item.name,
        newMatchesCount: result.newMatchesCount,
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to submit found report.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card padding="lg" className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#C6F432]/15 text-[#C6F432]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">
            Found Item Report Submitted
          </h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            <span className="font-medium text-white">{submittedResult.name}</span> has
            been logged and checked against active lost reports.
          </p>

          {submittedResult.newMatchesCount > 0 && (
            <div className="mt-5 rounded-lg border border-[#C6F432]/40 bg-[#C6F432]/10 p-4 text-left">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#C6F432]">
                <Sparkles className="h-4 w-4" />
                {submittedResult.newMatchesCount} Potential Match
                {submittedResult.newMatchesCount > 1 ? 'es' : ''} Detected
              </div>
              <p className="mt-1 text-xs text-zinc-300">
                Candidate lost reports were flagged. Staff will verify ownership before
                handover.
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to={`/browse/${submittedResult.id}`}>
              <Button variant="primary">View Listing</Button>
            </Link>
            {submittedResult.newMatchesCount > 0 && (
              <Link to="/matches">
                <Button variant="secondary">Review AI Matches</Button>
              </Link>
            )}
            <Button
              variant="ghost"
              onClick={() => {
                setVisibleDetails('');
                setPrivateNote('');
                setImageUrl('');
                setSubmittedResult(null);
              }}
            >
              Log Another Found Item
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Privacy Protection Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-[#C6F432]/30 bg-[#C6F432]/[0.06] px-4 py-3 text-xs leading-relaxed text-zinc-300">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F432]" />
        <p>
          <strong className="font-semibold text-white">Privacy protection:</strong>{' '}
          Do not include serial numbers, ID numbers, or wallet contents in public
          descriptions. Sensitive details are hidden and used only to verify the rightful
          owner.
        </p>
      </div>

      {/* Main Card */}
      <Card padding="lg" className="rounded-2xl">
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">
              Log a found belonging
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Once submitted, {APP_CONFIG.name} immediately checks for matching lost
              reports.
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          {/* Photograph Row */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl border border-[#C6F432]/50 bg-[#0B0B0C] sm:w-48">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Found item preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-zinc-500">
                  <Upload className="h-5 w-5 text-[#C6F432]" />
                  <span className="mt-1 text-[11px] font-medium">No photo yet</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-white">Photograph</p>
              <p className="text-xs text-zinc-400">
                Ensure any ID card numbers or key codes are covered before uploading.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {/* Mobile Direct Camera Option (< md) */}
                <label
                  htmlFor="found-camera-capture"
                  className="inline-flex md:hidden cursor-pointer items-center gap-1.5 rounded-lg border border-[#C6F432]/50 bg-[#C6F432]/15 px-3 py-1.5 text-xs font-semibold text-[#C6F432]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  {uploadingPhoto ? 'Uploading...' : 'Take Photo'}
                  <input
                    id="found-camera-capture"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => void handlePhotoChange(e)}
                    className="sr-only"
                  />
                </label>

                {/* Desktop & Mobile Gallery Upload */}
                <label
                  htmlFor="found-photo-upload"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.09]"
                >
                  <Upload className="h-3.5 w-3.5 text-zinc-400" />
                  {uploadingPhoto
                    ? 'Uploading...'
                    : imageUrl
                      ? 'Replace photo'
                      : 'Upload photo'}
                  <input
                    id="found-photo-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoChange(e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Category + Visible Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="found-category"
                className="block text-xs font-medium text-zinc-300"
              >
                Item category
              </label>
              <select
                id="found-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white focus:border-[#C6F432] focus:outline-none"
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="found-visible-details"
                className="block text-xs font-medium text-zinc-300"
              >
                Visible item details
              </label>
              <input
                id="found-visible-details"
                type="text"
                value={visibleDetails}
                onChange={(e) => setVisibleDetails(e.target.value)}
                placeholder="e.g., Brass keys on navy woven university lanyard"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
              />
            </div>
          </div>

          {/* Found Location + Date + Time */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <label
                htmlFor="found-location"
                className="block text-xs font-medium text-zinc-300"
              >
                Found location
              </label>
              <input
                id="found-location"
                type="text"
                list="campus-locations-list"
                value={foundLocation}
                onChange={(e) => setFoundLocation(e.target.value)}
                placeholder="Memorial Union — Outdoor Patio Bench"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
              />
              <datalist id="campus-locations-list">
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="found-date"
                className="block text-xs font-medium text-zinc-300"
              >
                Found date
              </label>
              <input
                id="found-date"
                type="date"
                value={foundDate}
                onChange={(e) => setFoundDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-white focus:border-[#C6F432] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="found-time"
                className="block text-xs font-medium text-zinc-300"
              >
                Found time
              </label>
              <input
                id="found-time"
                type="time"
                value={foundTime}
                onChange={(e) => setFoundTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-white focus:border-[#C6F432] focus:outline-none"
              />
            </div>
          </div>

          {/* Handover or storage location */}
          <div>
            <label
              htmlFor="storage-location"
              className="block text-xs font-medium text-zinc-300"
            >
              Handover or storage location
            </label>
            <select
              id="storage-location"
              value={storageLocation}
              onChange={(e) => setStorageLocation(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white focus:border-[#C6F432] focus:outline-none"
            >
              {STORAGE_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Optional hidden verification note */}
          <div>
            <label
              htmlFor="found-private-note"
              className="block text-xs font-medium text-zinc-300"
            >
              Hidden verification note{' '}
              <span className="font-normal text-zinc-500">
                (Optional — visible only to staff for ownership checks)
              </span>
            </label>
            <input
              id="found-private-note"
              type="text"
              value={privateNote}
              onChange={(e) => setPrivateNote(e.target.value)}
              placeholder="e.g., Key fob serial ends in 482, small scratch on clasp"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-5">
            <Link to="/dashboard">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" loading={submitting}>
              Submit Found Report
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
