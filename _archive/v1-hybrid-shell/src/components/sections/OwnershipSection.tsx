import React, { useState } from 'react';
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Radio,
  ArrowUpRight,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';
import { acousticEngine } from '../../utils/audioEngine';

interface OwnershipSectionProps {
  onGoToStudio: () => void;
}

const SUPPORT_PILLARS = [
  {
    id: 'warranty',
    icon: ShieldCheck,
    tag: '3-YEAR HARDWARE COVERAGE',
    title: 'Modular Right-to-Repair Warranty',
    summary:
      'Every ALPHA speaker is built with user-replaceable battery packs, driver modules, and magnetic grilles—backed by 3 years of comprehensive acoustic and electrical warranty.',
    details: [
      'Direct replacement modules shipped within 48 hours.',
      'Torx T8 anodized aluminum chassis fasteners—zero glued enclosures.',
      'IP67 weather-seal gasket replacement kits included with Nomad & Pulse lines.',
    ],
  },
  {
    id: 'trial',
    icon: RotateCcw,
    tag: '30-DAY IN-ROOM AUDITION',
    title: '30-Day Home & Outdoor Trial',
    summary:
      'Speakers must be heard in your actual environment. Test any ALPHA system at home, in your studio, or outdoors for 30 days with complimentary return pickup.',
    details: [
      'Full refund within 30 days of delivery—no restocking fees.',
      'Pre-paid courier collection across 40+ countries & all major Indian pin codes.',
      'Dedicated acoustic placement consultation via video call.',
    ],
  },
  {
    id: 'shipping',
    icon: Truck,
    tag: 'INSURED EXPRESS DISPATCH',
    title: 'Climate-Sealed Global Shipping',
    summary:
      'All orders ship in custom-molded recycled pulp flight cases with shock-absorbing internal cradles and moisture barrier seals.',
    details: [
      'Free express insured delivery on all speaker orders above $100.',
      'Same-day dispatch for standard finishes; 48-hour build for Atelier configurations.',
      'Real-time telemetry & shock-indicator seal verification on arrival.',
    ],
  },
  {
    id: 'pairing',
    icon: Radio,
    tag: 'ALPHA-LINK MESH PROTOCOL',
    title: 'Multi-Speaker Party & Cinema Sync',
    summary:
      'Link up to 64 ALPHA speakers with sub-millisecond phase alignment using our proprietary 5.8 GHz + Auracast mesh architecture.',
    details: [
      'True L/R stereo pairing between any two identical ALPHA models.',
      'Zero-latency wireless bond between Arc Atmos Soundbar and Terra Sub.',
      'Over-the-air DSP firmware updates via USB-C or ALPHA Acoustic App.',
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: 'Can I pair an ALPHA portable speaker with a home or party speaker?',
    a: 'Yes. All current-generation ALPHA speakers support ALPHA-Link Auracast mesh mode, allowing Nomad Pro, Pulse Go, Titan 800, and Monolith 01 units to play synchronized multi-room or outdoor audio together.',
  },
  {
    q: 'Are Nomad Pro and Pulse Go safe for saltwater and poolside use?',
    a: 'Both models carry full IP67 certification—sealed against dust ingress and submersible up to 1 meter for 30 minutes. After saltwater exposure, simply rinse the anodized aluminum frame with fresh water.',
  },
  {
    q: 'How does the Atelier Configurator affect delivery times?',
    a: 'Custom colorway and grille combinations are assembled to order from pre-anodized modular shells in our acoustic lab and ship within 2 business days.',
  },
  {
    q: 'Is the checkout on this flagship experience processing real payments?',
    a: 'No. This interactive 3D flagship store runs in Demo Commerce Mode so you can explore the full 3D configurator, comparison matrix, and cart flow without any financial charge.',
  },
];

export const OwnershipSection: React.FC<OwnershipSectionProps> = ({
  onGoToStudio,
}) => {
  const [activePillar, setActivePillar] = useState<string>('warranty');
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Acoustic Consultation & Sizing');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedPillar =
    SUPPORT_PILLARS.find((p) => p.id === activePillar) ?? SUPPORT_PILLARS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    acousticEngine.playClick(640);
    setSubmitted(true);
  };

  return (
    <footer
      id="support"
      aria-label="Ownership, Warranty and Customer Support"
      className="relative z-30 min-h-screen w-full flex flex-col justify-between px-5 sm:px-10 lg:px-16 pt-28 sm:pt-32 pb-12 bg-[#0b0e13] border-t border-[#f1ece2]/10"
    >
      <div className="max-w-[1440px] mx-auto w-full my-auto space-y-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#f1ece2]/10">
          <div>
            <div className="mono-label text-[#f2a33a]">
              OWNERSHIP & CARE
            </div>
            <h2 className="display-l text-[#f1ece2] mt-2">
              Built for decades.
            </h2>
            <p className="serif-accent text-2xl sm:text-3xl text-[#f1ece2]/80 mt-1">
              Supported for life.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToStudio}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#f1ece2] text-[#0b0e13] hover:bg-[#f2a33a] mono-label text-xs font-medium transition-colors self-start lg:self-auto cursor-pointer"
          >
            <span>Open Bespoke Studio</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Pillars + Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {SUPPORT_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const active = pillar.id === activePillar;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  data-testid={`support-pillar-${pillar.id}`}
                  aria-pressed={active}
                  onClick={() => {
                    acousticEngine.playClick(580);
                    setActivePillar(pillar.id);
                  }}
                  className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                    active
                      ? 'bg-[#121722] border-[#f2a33a] text-[#f1ece2]'
                      : 'bg-[#0b0e13]/60 border-[#f1ece2]/10 text-[#f1ece2]/75 hover:border-[#f1ece2]/35'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      active ? 'text-[#f2a33a]' : 'text-[#4a7cf0]'
                    }`}
                  />
                  <div>
                    <div className="mono-label text-[9px] text-[#f1ece2]/50">
                      {pillar.tag}
                    </div>
                    <div className="font-bold text-sm mt-0.5">{pillar.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div
            data-testid="support-pillar-detail"
            className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div>
              <div className="mono-label text-[10px] text-[#4a7cf0]">
                {selectedPillar.tag}
              </div>
              <h3 className="text-2xl font-bold text-[#f1ece2] mt-2">
                {selectedPillar.title}
              </h3>
              <p className="body text-[#f1ece2]/75 mt-3">
                {selectedPillar.summary}
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-[#f1ece2]/10 pt-5">
                {selectedPillar.details.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-[#f1ece2]/85"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#f2a33a] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* FAQ + Specialist Desk */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-center gap-2 mono-label text-[#f1ece2]/55 mb-3">
              <HelpCircle className="w-4 h-4 text-[#4a7cf0]" />
              <span>TECHNICAL FAQ</span>
            </div>

            {FAQ_ITEMS.map((faq, idx) => {
              const open = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#f1ece2]/10 bg-[#121722]/60 overflow-hidden"
                >
                  <button
                    type="button"
                    data-testid={`faq-toggle-${idx}`}
                    aria-expanded={open}
                    onClick={() => setOpenFaqIndex(open ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-[#f1ece2]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#f2a33a] shrink-0 transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-sm text-[#f1ece2]/70 leading-relaxed border-t border-[#f1ece2]/8 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 glass-panel rounded-2xl p-6">
            <div className="mono-label text-[10px] text-[#f2a33a]">
              STUDIO DISPATCH // ACOUSTIC DESK
            </div>
            <h3 className="text-xl font-bold text-[#f1ece2] mt-1">
              Consult an Acoustic Engineer
            </h3>
            <p className="text-xs text-[#f1ece2]/65 mt-1.5">
              Room sizing, multi-speaker pairing, or bespoke Atelier finishes.
            </p>

            {submitted ? (
              <div
                data-testid="support-confirmation"
                className="mt-5 p-4 rounded-xl bg-[#34d399]/10 border border-[#34d399]/40 text-sm text-[#f1ece2]"
              >
                <div className="font-bold text-[#34d399]">
                  Dispatch Request Logged
                </div>
                <p className="text-xs text-[#f1ece2]/75 mt-1">
                  Confirmation queued for{' '}
                  <span className="font-mono text-[#f1ece2]">{email}</span> (
                  {topic}).
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                <div>
                  <label className="mono-label text-[10px] text-[#f1ece2]/55 block mb-1">
                    TOPIC
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0e13] border border-[#f1ece2]/15 text-xs text-[#f1ece2] focus:outline-none focus:border-[#f2a33a]"
                  >
                    <option>Acoustic Consultation & Sizing</option>
                    <option>Atelier Bespoke Finish Inquiry</option>
                    <option>Multi-Room ALPHA-Link Pairing</option>
                  </select>
                </div>

                <div>
                  <label className="mono-label text-[10px] text-[#f1ece2]/55 block mb-1">
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    data-testid="support-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineer@alpha-audio.io"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0e13] border border-[#f1ece2]/15 text-sm text-[#f1ece2] placeholder:text-[#f1ece2]/35 focus:outline-none focus:border-[#f2a33a]"
                  />
                </div>

                {error && (
                  <div className="text-xs text-[#ff6b4a]">{error}</div>
                )}

                <button
                  type="submit"
                  data-testid="support-submit"
                  className="w-full py-3 rounded-full bg-[#f1ece2] text-[#0b0e13] hover:bg-[#f2a33a] mono-label text-xs font-medium transition-colors cursor-pointer"
                >
                  Request Specialist Dispatch
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-[#f1ece2]/10 flex flex-col sm:flex-row items-center justify-between gap-3 mono-label text-[10px] text-[#f1ece2]/45">
          <span>ALPHA ACOUSTICS — RESONANCE WORLD</span>
          <span>DEMO COMMERCE FLAGSHIP · NO REAL CHARGES</span>
        </div>
      </div>
    </footer>
  );
};
