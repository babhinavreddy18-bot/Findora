import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  ChevronDown,
  MapPin,
  Clock,
  PlusCircle,
  Sparkles,
  ShieldCheck,
  QrCode,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const FAQS = [
  {
    q: 'What if I do not have a photo of my lost item?',
    a: 'You can skip the photo step or upload a reference photo of a similar model. Findora still matches items using category, brand, color, campus location, and the time you lost it.',
  },
  {
    q: 'Why are some item details hidden in Browse Found?',
    a: 'Private identifying details (like serial numbers, stickers, or wallet contents) are hidden from public listings so only the real owner can answer verification questions and claim the item.',
  },
  {
    q: 'How does AI Matching work?',
    a: 'When a lost or found report is logged, Findora compares images, semantic keywords, campus zones, and timestamps to flag potential matches with a confidence score.',
  },
  {
    q: 'How do I pick up my item after verification?',
    a: 'Once your ownership answers are reviewed and approved, a verified QR Pickup Pass (FND-XXXX) appears on the Verification page. Bring your student ID and the QR code to the listed campus desk.',
  },
  {
    q: 'Why do I have to sign in under my university?',
    a: 'Each certified Indian university has its own isolated server so students only see lost and found reports from their own campus.',
  },
];

const DESKS = [
  {
    name: 'Main Library — 2nd Floor Circulation Desk',
    hours: 'Mon–Sat · 8:00 AM – 9:00 PM',
    items: 'Electronics, laptops, textbooks, ID cards',
  },
  {
    name: 'Student Union Security Desk (Bin #14)',
    hours: 'Daily · 24/7 Campus Security',
    items: 'Wallets, keys, headphones, bags',
  },
  {
    name: 'Central Sports Complex Reception',
    hours: 'Mon–Sun · 6:00 AM – 8:00 PM',
    items: 'Watches, bottles, fitness gear, apparel',
  },
  {
    name: 'Engineering Block B — Front Desk',
    hours: 'Mon–Fri · 8:30 AM – 6:00 PM',
    items: 'Chargers, lab keys, calculators, notebooks',
  },
];

export function HelpPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <Card padding="lg" className="border-[#C6F432]/30">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C6F432]">
              <HelpCircle className="h-4 w-4" />
              Help &amp; Campus Guide
            </div>
            <h2 className="mt-1.5 text-xl font-bold tracking-tight text-white">
              Everything you need to recover an item
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Plain-English answers, verification rules, and campus Lost &amp; Found desk hours.
            </p>
          </div>
          <Link to="/report?type=lost">
            <Button size="sm">
              <PlusCircle className="h-4 w-4" />
              Report an Item
            </Button>
          </Link>
        </div>

        {/* 4-Step Visual Flow */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: PlusCircle, label: '1. Report Lost/Found' },
            { icon: Sparkles, label: '2. AI Finds Match' },
            { icon: ShieldCheck, label: '3. Verify Proof' },
            { icon: QrCode, label: '4. QR Desk Pickup' },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0B0B0C] px-3 py-2.5 text-xs font-medium text-zinc-200"
              >
                <Icon className="h-4 w-4 shrink-0 text-[#C6F432]" />
                <span>{s.label}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Frequently Asked Questions */}
      <Card>
        <h3 className="text-sm font-semibold text-white">
          Frequently Asked Questions
        </h3>
        <div className="mt-4 divide-y divide-white/[0.08]">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-xs font-semibold text-white hover:text-[#C6F432]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                      isOpen ? 'rotate-180 text-[#C6F432]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Campus Lost & Found Desks */}
      <Card>
        <h3 className="text-sm font-semibold text-white">
          Campus Pickup &amp; Drop-off Desks
        </h3>
        <p className="mt-1 text-xs text-zinc-400">
          Bring your student ID and verified QR Pickup Pass (`FND-XXXX`) when collecting an item.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DESKS.map((desk) => (
            <div
              key={desk.name}
              className="rounded-xl border border-white/[0.08] bg-[#0B0B0C] p-4"
            >
              <p className="flex items-start gap-2 text-xs font-semibold text-white">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6F432]" />
                <span>{desk.name}</span>
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-[11px] text-zinc-400">
                <Clock className="h-3 w-3 shrink-0 text-zinc-500" />
                <span>{desk.hours}</span>
              </p>
              <p className="mt-1.5 text-[11px] text-zinc-500">
                Handles: {desk.items}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
