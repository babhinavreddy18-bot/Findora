import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  UploadCloud,
  Camera,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  X,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Calendar,
  Lock,
} from 'lucide-react';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from '../config/app';
import { useAppStore } from '../context/AppContext';
import { dataService } from '../services/dataService';
import { compressImageFile } from '../lib/imageUtils';
import { getStoredUser } from '../lib/auth';
import type { ItemCategory, ItemReportType } from '../types';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ReportFoundForm } from '../components/report/ReportFoundForm';

const STEPS = [
  { num: 1, short: '1. Photo', title: 'Upload Photograph' },
  { num: 2, short: '2. Item Details', title: 'Item Details' },
  { num: 3, short: '3. Location & Time', title: 'Location & Time' },
  { num: 4, short: '4. Features & Submit', title: 'Features & Submit' },
] as const;

export function ReportItemPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlType: ItemReportType =
    searchParams.get('type') === 'found' ? 'found' : 'lost';

  const { createReport } = useAppStore();
  const storedUser = getStoredUser();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [type, setType] = useState<ItemReportType>(urlType);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Electronics');
  const [brandColour, setBrandColour] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<string>(CAMPUS_LOCATIONS[0]);
  const [dateTime, setDateTime] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreviewName, setImagePreviewName] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const [reporterName, setReporterName] = useState(storedUser?.name ?? '');
  const [reporterEmail, setReporterEmail] = useState(storedUser?.email ?? '');
  const [verificationHint, setVerificationHint] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    id: string;
    name: string;
    type: ItemReportType;
    newMatchesCount: number;
  } | null>(null);

  useEffect(() => {
    setType(urlType);
  }, [urlType]);

  const handleTypeSwitch = (nextType: ItemReportType) => {
    setType(nextType);
    setSearchParams({ type: nextType });
  };

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (JPG, PNG, WebP, or HEIC).');
      return;
    }

    setFormError(null);
    setImagePreviewName(file.name);
    setUploadProgress(30);

    try {
      const { file: compressedFile, dataUrl } = await compressImageFile(file);
      setUploadProgress(70);

      const uploadedUrl = await dataService.uploadItemImage(compressedFile);
      setImageUrl(uploadedUrl || dataUrl);
      setUploadProgress(100);
    } catch {
      setFormError('Could not process this photo. Please try taking it again.');
      setUploadProgress(0);
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const goNext = () => {
    setFormError(null);
    if (step === 2) {
      if (!name.trim()) {
        setFormError('Please enter an item name.');
        return;
      }
      if (description.trim().length < 10) {
        setFormError('Please provide a description of at least 10 characters.');
        return;
      }
    }
    if (step === 3) {
      if (!location.trim() || !dateTime) {
        setFormError('Please select both location and date/time.');
        return;
      }
    }
    if (step < 4) {
      setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || description.trim().length < 10) {
      setFormError('Please complete the item name and description in Step 2.');
      setStep(2);
      return;
    }

    const fullDescription = brandColour.trim()
      ? `${brandColour.trim()} — ${description.trim()}`
      : description.trim();

    setSubmitting(true);
    try {
      const result = await createReport({
        type,
        name: name.trim(),
        category,
        description: fullDescription,
        location: location.trim(),
        dateTime,
        imageUrl: imageUrl.trim(),
        reporterName: reporterName.trim() || 'Campus Member',
        reporterEmail: reporterEmail.trim() || 'member@northgate.edu',
        verificationHint: verificationHint.trim() || undefined,
      });

      setSubmittedResult({
        id: result.item.id,
        name: result.item.name,
        type: result.item.type,
        newMatchesCount: result.newMatchesCount,
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to submit report. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setName('');
    setBrandColour('');
    setDescription('');
    setImageUrl('');
    setImagePreviewName('');
    setUploadProgress(0);
    setVerificationHint('');
    setSubmittedResult(null);
    setFormError(null);
  };

  if (urlType === 'found') {
    return <ReportFoundForm />;
  }

  if (submittedResult) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card padding="lg" className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#C6F432]/15 text-[#C6F432]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">
            {submittedResult.type === 'lost' ? 'Lost' : 'Found'} Item Report Submitted
          </h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            <span className="font-medium text-white">{submittedResult.name}</span> has
            been logged to the centralized registry.
          </p>

          {submittedResult.newMatchesCount > 0 ? (
            <div className="mt-5 rounded-lg border border-[#C6F432]/40 bg-[#C6F432]/10 p-4 text-left">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#C6F432]">
                <Sparkles className="h-4 w-4" />
                {submittedResult.newMatchesCount} Potential Match
                {submittedResult.newMatchesCount > 1 ? 'es' : ''} Detected
              </div>
              <p className="mt-1 text-xs text-zinc-300">
                Our matching check found existing reports with overlapping category,
                location, or description keywords. Ownership remains unverified until
                reviewed.
              </p>
            </div>
          ) : (
            <p className="mt-4 text-xs text-zinc-500">
              No immediate matches found yet. Candidate matches will appear in AI Matching
              as new reports arrive.
            </p>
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
            <Button variant="ghost" onClick={resetForm}>
              Submit Another
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const currentStepMeta = STEPS[step - 1];
  const progressPct = step * 25;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Top Stepper Card */}
      <div className="rounded-2xl border border-[#C6F432]/40 bg-[#121216] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#C6F432]">
            Step {step} of 4 · {currentStepMeta.title}
          </p>
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-lg border border-white/10 bg-[#0B0B0C] p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => handleTypeSwitch('lost')}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  type === 'lost'
                    ? 'bg-[#C6F432] text-[#0B0B0C] font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Lost Item
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('found')}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  type === 'found'
                    ? 'bg-[#C6F432] text-[#0B0B0C] font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Found Item
              </button>
            </div>
            <span className="text-xs font-medium text-zinc-400">{progressPct}%</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[#C6F432] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Step Labels */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          {STEPS.map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num <= step) setStep(s.num as 1 | 2 | 3 | 4);
              }}
              className={`text-xs font-medium transition-colors ${
                s.num === step
                  ? 'text-[#C6F432] font-semibold'
                  : s.num < step
                    ? 'text-zinc-300 hover:text-[#C6F432]'
                    : 'text-zinc-600 cursor-default'
              }`}
            >
              {s.short}
            </button>
          ))}
        </div>
      </div>

      {/* Step Content Card */}
      <Card padding="lg" className="rounded-2xl">
        <form onSubmit={handleSubmit} noValidate>
          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          {/* STEP 1: Upload Photograph */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Upload item photograph
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  A photo helps match your {type} item faster against campus inventory.
                </p>
              </div>

              {/* Desktop Upload Zone (>= md) */}
              <label
                htmlFor="wizard-image-upload"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`hidden md:flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors ${
                  isDragging
                    ? 'border-[#C6F432] bg-[#C6F432]/10'
                    : 'border-white/20 bg-[#0B0B0C] hover:border-[#C6F432]/60'
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C6F432]/15 text-[#C6F432]">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <span className="mt-3 text-sm font-semibold text-white">
                  Drop an image here, or browse files
                </span>
                <span className="mt-1 text-xs text-zinc-500">
                  JPG, PNG, or WebP up to 10MB
                </span>
                <input
                  id="wizard-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="sr-only"
                />
              </label>

              {/* Mobile Camera + Direct Photo Upload (< md) */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                <label
                  htmlFor="wizard-camera-capture"
                  className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border border-[#C6F432]/50 bg-[#C6F432]/10 px-4 py-4 text-sm font-semibold text-[#C6F432] transition-colors active:scale-[0.99]"
                >
                  <Camera className="h-5 w-5" />
                  <span>Take Direct Photo (Camera)</span>
                  <input
                    id="wizard-camera-capture"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageFileChange}
                    className="sr-only"
                  />
                </label>

                <label
                  htmlFor="wizard-mobile-upload"
                  className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed border-white/20 bg-[#0B0B0C] px-4 py-3.5 text-sm font-medium text-white transition-colors hover:border-[#C6F432]/60"
                >
                  <UploadCloud className="h-4 w-4 text-zinc-400" />
                  <span>Upload Photo from Gallery</span>
                  <input
                    id="wizard-mobile-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              {imageUrl && (
                <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#0B0B0C] p-3.5">
                  <img
                    src={imageUrl}
                    alt="Uploaded item preview"
                    className="h-14 w-16 shrink-0 rounded-lg border border-white/10 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-white">
                        {imagePreviewName || 'item_photo.jpg'}
                      </p>
                      <span className="shrink-0 text-[11px] font-semibold text-[#C6F432]">
                        Uploaded · {uploadProgress}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#C6F432] transition-all"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#C6F432]">
                      Photo attached and ready for visual comparison
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl('');
                      setImagePreviewName('');
                      setUploadProgress(0);
                    }}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                    aria-label="Remove uploaded image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button type="button" onClick={goNext}>
                  Continue to Item Details
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: Item Details */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Item details
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Describe the {type} item clearly so matching signals are accurate.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="item-name"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Item Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="item-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Sony WH-1000XM5 Headphones"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-category"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Category <span className="text-rose-400">*</span>
                  </label>
                  <select
                    id="item-category"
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
              </div>

              <div>
                <label
                  htmlFor="item-brand-colour"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Brand, Model &amp; Colour
                </label>
                <input
                  id="item-brand-colour"
                  type="text"
                  value={brandColour}
                  onChange={(e) => setBrandColour(e.target.value)}
                  placeholder="e.g., Sony, Matte Black"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="item-description"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Description <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="item-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Include case/sleeve details, condition, and visible accessories..."
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="secondary" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button type="button" onClick={goNext}>
                  Continue to Location &amp; Time
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Location & Time */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Location &amp; time
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Where and when was the item {type === 'lost' ? 'last seen' : 'found'}?
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="item-location"
                    className="flex items-center gap-1.5 text-xs font-medium text-zinc-300"
                  >
                    <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                    Location <span className="text-rose-400">*</span>
                  </label>
                  <select
                    id="item-location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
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
                  <label
                    htmlFor="item-datetime"
                    className="flex items-center gap-1.5 text-xs font-medium text-zinc-300"
                  >
                    <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                    Date &amp; Time <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="item-datetime"
                    type="datetime-local"
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white focus:border-[#C6F432] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="secondary" onClick={() => setStep(2)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button type="button" onClick={goNext}>
                  Continue to Features &amp; Submit
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: Features & Submit */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Private features &amp; contact
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Hidden details are never shown publicly and are used to verify ownership.
                </p>
              </div>

              <div>
                <label
                  htmlFor="verification-hint"
                  className="flex items-center gap-1.5 text-xs font-medium text-zinc-300"
                >
                  <Lock className="h-3.5 w-3.5 text-[#C6F432]" />
                  Distinctive Identifying Feature (Private)
                </label>
                <input
                  id="verification-hint"
                  type="text"
                  value={verificationHint}
                  onChange={(e) => setVerificationHint(e.target.value)}
                  placeholder="e.g., Small silver scratch near left hinge, engraved initials"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reporter-name"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Your Name
                  </label>
                  <input
                    id="reporter-name"
                    type="text"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="Maya Chen"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reporter-email"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Campus Email
                  </label>
                  <input
                    id="reporter-email"
                    type="email"
                    value={reporterEmail}
                    onChange={(e) => setReporterEmail(e.target.value)}
                    placeholder="maya.chen@stanford.edu"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0C] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#C6F432] focus:outline-none"
                  />
                </div>
              </div>

              {/* Quick Summary */}
              <div className="rounded-xl border border-white/10 bg-[#0B0B0C] p-4 text-xs text-zinc-400">
                <p className="font-semibold text-white">Report Summary</p>
                <p className="mt-1">
                  <span className="font-medium capitalize text-[#C6F432]">{type}</span>:{' '}
                  {name || 'Untitled'} ({category})
                </p>
                <p className="mt-0.5">
                  {location} · {new Date(dateTime).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="secondary" onClick={() => setStep(3)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button type="submit" loading={submitting}>
                  Submit {type === 'lost' ? 'Lost' : 'Found'} Report
                </Button>
              </div>
            </div>
          )}
        </form>
      </Card>
    </div>
  );
}
