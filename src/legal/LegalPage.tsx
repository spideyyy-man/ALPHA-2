import { useMemo } from 'react';
import { ArrowRight, ArrowUpRight, FileText, Lock, ShieldCheck } from 'lucide-react';
import { getServiceConfigurationStatus } from '../commerce/commerceGateway';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';

interface LegalPageProps {
  kind: 'privacy' | 'terms';
  nav: SiteNavigationHandlers;
}

interface LegalSection {
  index: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export function LegalPage({ kind, nav }: LegalPageProps) {
  const serviceStatus = useMemo(() => getServiceConfigurationStatus(), []);

  const privacySections: LegalSection[] = [
    {
      index: '01',
      heading: 'Local Browser Storage (Cart & Preferences)',
      paragraphs: [
        'ALPHA 2.0 stores your shopping bag contents and saved instrument references strictly inside your browser’s localStorage so your selected models, verified finishes, and quantities persist between page reloads on your device.',
      ],
      bullets: [
        'alpha2.residenceBag.v1 — Stores selected product IDs, verified finish IDs, and line quantities for the Cart.',
        'alpha2.savedObjects.v1 — Stores saved ALPHA catalogue product IDs for quick recall.',
        'No remote profile is created from localStorage entries; clearing your browser site storage or emptying the Cart removes these entries immediately.',
      ],
    },
    {
      index: '02',
      heading: 'Zero Payment-Card Collection or Storage',
      paragraphs: [
        'This digital flagship application never collects, reads, transmits, or stores credit card numbers, debit card details, CVV security codes, or banking credentials in React state, browser storage, or client forms.',
        'When live commerce checkout is activated via a configured external payment gateway (VITE_ALPHA_CHECKOUT_API_URL), payment entry occurs exclusively on an external hosted payment session.',
      ],
    },
    {
      index: '03',
      heading: 'External Service & Support Inquiry Boundaries',
      paragraphs: [
        `Current build endpoint status — Checkout: ${serviceStatus.checkoutConfigured ? 'Configured' : 'Unconfigured (local boundary)'}; Orders: ${serviceStatus.ordersConfigured ? 'Configured' : 'Unconfigured (local boundary)'}; Support: ${serviceStatus.supportConfigured ? 'Configured' : 'Unconfigured (local boundary)'}.`,
        'When an external support or checkout endpoint is not configured in the active build, form inputs are validated locally in your browser so you can review or copy a structured summary, and are never silently transmitted to a third-party server.',
      ],
    },
    {
      index: '04',
      heading: 'Analytics & Third-Party Tracking',
      paragraphs: [
        'This client build does not embed third-party behavioral advertising pixels, cross-site marketing trackers, or fabricated user telemetry feeds. Regional legal disclosures and data-controller contact records will be published alongside live regional storefront activation.',
      ],
    },
  ];

  const termsSections: LegalSection[] = [
    {
      index: '01',
      heading: 'Storefront Activation & Commercial Boundary',
      paragraphs: [
        'This ALPHA 2.0 digital flagship presents the verified eight-instrument product catalogue, interactive 3D studio inspection, engineering dossier, and local Cart/Checkout workflow boundaries.',
        'Official regional terms of sale, shipping schedules, tax calculations, statutory return windows, and regional warranty durations will be formally published when regional storefront fulfillment is activated. Displayed USD figures represent verified catalogue reference pricing.',
      ],
    },
    {
      index: '02',
      heading: 'Verified Specification & Media Integrity',
      paragraphs: [
        'Every product frequency range, power rating, enclosure dimension, mass, connectivity interface, environmental IP rating, finish material description, and compatibility link across this site is derived strictly from the verified ALPHA catalogue.',
        'Unpublished historical archives, regional service directories, and certification dossiers are clearly marked as awaiting publication rather than substituted with speculative claims.',
      ],
    },
    {
      index: '03',
      heading: 'Accessibility & Motion Standards',
      paragraphs: [
        'ALPHA 2.0 is designed for reliable keyboard navigation, clear visual contrast across both obsidian (#08090C) and warm gallery limestone (#F1EFEA) surfaces, and user-controlled motion comfort.',
      ],
      bullets: [
        'Keyboard & Focus Visibility — All interactive controls provide visible high-contrast focus outlines (:focus-visible) and semantic landmark structure (<main>, <nav>, <footer>, aria-expanded, role="alert").',
        'Reduced Motion Support — Honors the operating system prefers-reduced-motion preference, disabling animated transitions, smooth scrolling, and continuous spatial camera drift.',
        '2D Photographic Fallback — Devices without WebGL support or users choosing 2D Mode retain full access to studio hardware photography, finish specifications, discovery comparison, and Cart controls.',
      ],
    },
    {
      index: '04',
      heading: 'Accessibility Feedback & Support',
      paragraphs: [
        'If you encounter an accessibility barrier, keyboard trap, contrast issue, or technical discrepancy anywhere in this digital flagship, please prepare a report via the Support page.',
      ],
    },
  ];

  const sections = kind === 'privacy' ? privacySections : termsSections;
  const isPrivacy = kind === 'privacy';

  return (
    <main
      data-testid={`legal-page-${kind}`}
      className="min-h-screen bg-[#08090C] pt-24 text-[#F3F4F6]"
    >
      {/* =====================================================================
          EDITORIAL LEGAL HEADER
          ===================================================================== */}
      <section className="border-b border-[#F3F4F6]/11 bg-[#08090C]">
        <div className="mx-auto max-w-[1620px] px-5 pt-6 pb-14 sm:px-8 md:px-12 md:pt-10 md:pb-20 lg:px-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F3F4F6]/11 pb-4">
            <span className="alpha-index-label text-[#F3F4F6]/48">
              ALPHA Governance · {isPrivacy ? 'Privacy & Browser Data' : 'Terms & Accessibility'}
            </span>

            {/* Document Switcher */}
            <nav aria-label="Legal documents" className="flex items-center gap-2">
              <button
                type="button"
                aria-current={isPrivacy ? 'page' : undefined}
                onClick={nav.onNavigatePrivacy}
                className={`border px-3.5 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
                  isPrivacy
                    ? 'border-[#F3F4F6] bg-[#F3F4F6] text-[#08090C] font-medium'
                    : 'border-[#F3F4F6]/16 text-[#F3F4F6]/68 hover:border-[#F3F4F6]/48 hover:text-[#F3F4F6]'
                }`}
              >
                Privacy Notice
              </button>
              <button
                type="button"
                aria-current={!isPrivacy ? 'page' : undefined}
                onClick={nav.onNavigateTerms}
                className={`border px-3.5 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
                  !isPrivacy
                    ? 'border-[#F3F4F6] bg-[#F3F4F6] text-[#08090C] font-medium'
                    : 'border-[#F3F4F6]/16 text-[#F3F4F6]/68 hover:border-[#F3F4F6]/48 hover:text-[#F3F4F6]'
                }`}
              >
                Terms &amp; Accessibility
              </button>
            </nav>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2.5 text-[#26C6DA]">
                {isPrivacy ? (
                  <Lock className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <FileText className="h-4 w-4" aria-hidden="true" />
                )}
                <span className="alpha-index-label">
                  {isPrivacy ? 'Document 01 / Privacy Notice' : 'Document 02 / Terms & Accessibility'}
                </span>
              </div>
              <h1 className="alpha-closing-headline mt-3 text-[#F3F4F6]">
                {isPrivacy ? (
                  <>
                    Privacy <span className="italic text-[#F3F4F6]/90">Notice.</span>
                  </>
                ) : (
                  <>
                    Terms &amp; <span className="italic text-[#F3F4F6]/90">Accessibility.</span>
                  </>
                )}
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] leading-[1.7] text-[#F3F4F6]/64">
                {isPrivacy
                  ? 'Clear documentation of local browser storage used by ALPHA 2.0, strict zero payment-card collection rules, and external API endpoint boundaries.'
                  : 'Transparent storefront-launch boundaries, verified specification policies, and keyboard, contrast, and reduced-motion accessibility commitments.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STRUCTURED DOCUMENT SECTIONS
          ===================================================================== */}
      <section className="border-b border-[#F3F4F6]/11 bg-[#0E1015]">
        <div className="mx-auto max-w-[1620px] px-5 py-14 sm:px-8 md:px-12 md:py-20 lg:px-14">
          <div className="divide-y divide-[#F3F4F6]/11 border-y border-[#F3F4F6]/12">
            {sections.map((sec) => (
              <article
                key={sec.index}
                className="grid grid-cols-1 gap-6 py-9 lg:grid-cols-12 lg:gap-12"
              >
                <div className="lg:col-span-4">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#26C6DA]">
                    Section {sec.index}
                  </span>
                  <h2 className="mt-2 font-sans-brand text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#F3F4F6]">
                    {sec.heading}
                  </h2>
                </div>

                <div className="space-y-4 lg:col-span-8">
                  {sec.paragraphs.map((para) => (
                    <p
                      key={para}
                      className="max-w-[74ch] text-[15px] leading-[1.74] text-[#F3F4F6]/70"
                    >
                      {para}
                    </p>
                  ))}

                  {sec.bullets && (
                    <ul className="mt-4 space-y-3 border-t border-[#F3F4F6]/10 pt-4">
                      {sec.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-3 text-[14px] leading-[1.66] text-[#F3F4F6]/76"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#26C6DA]"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          WARM LIMESTONE GOVERNANCE & SUPPORT CROSS-LINK BAND
          ===================================================================== */}
      <section className="border-b border-[#121316]/14 bg-[#F1EFEA] text-[#121316]">
        <div className="mx-auto max-w-[1620px] px-5 py-14 sm:px-8 md:px-12 md:py-16 lg:px-14">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#121316]/62">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Questions About Privacy, Terms, or Accessibility?</span>
              </div>
              <p className="mt-2 max-w-[60ch] text-[15px] leading-[1.66] text-[#121316]/76">
                Review hardware specifications, environmental ratings, or prepare a validated
                inquiry on the ALPHA Support page.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => nav.onNavigateSupport('contact')}
                className="inline-flex items-center gap-2 border border-[#121316] bg-[#121316] px-5 py-2.5 font-sans-brand text-[13.5px] font-medium text-[#F3F4F6] transition-colors hover:bg-[#23262E]"
              >
                <span>Open Support Contact</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={isPrivacy ? nav.onNavigateTerms : nav.onNavigatePrivacy}
                className="inline-flex items-center gap-1.5 border border-[#121316]/25 px-5 py-2.5 font-sans-brand text-[13.5px] font-medium text-[#121316] transition-colors hover:border-[#121316]"
              >
                <span>{isPrivacy ? 'Read Terms & Accessibility' : 'Read Privacy Notice'}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <GlobalFooter nav={nav} />
    </main>
  );
}
