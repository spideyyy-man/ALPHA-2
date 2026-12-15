import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Info,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CATALOG_PRODUCTS, CatalogProduct, PRODUCT_MAP } from '../catalog/products';
import { SUPPORT_FAQS, SupportFaqItem } from '../catalog/siteIndex';
import {
  getServiceConfigurationStatus,
  submitSupportInquiry,
  SupportGatewayResult,
} from '../commerce/commerceGateway';
import { formatUsd } from '../design-system/tokens';
import { ALPHA_MOTION_CURVES } from '../motion/eases';
import { useEditorialMotion } from '../motion/useEditorialMotion';
import { detectReducedMotion } from '../rendering/quality';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';

interface SupportPageProps {
  initialProductId?: string;
  section?: string;
  nav: SiteNavigationHandlers;
}

type FaqFilterCategory = 'All' | SupportFaqItem['category'];

const FAQ_CATEGORIES: FaqFilterCategory[] = [
  'All',
  'Products',
  'Connectivity',
  'Compatibility',
  'Orders & Warranty',
];

const SUPPORT_TOPICS = [
  'Product Question',
  'Compatibility',
  'Order & Storefront',
  'Press / Studio',
] as const;

type SupportTopic = (typeof SUPPORT_TOPICS)[number];

const SECTION_LINKS: Array<{ id: string; index: string; label: string }> = [
  { id: 'help', index: '01', label: 'Product Help' },
  { id: 'faq', index: '02', label: 'FAQ' },
  { id: 'contact', index: '03', label: 'Contact' },
  { id: 'warranty', index: '04', label: 'Warranty' },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getScrollBehavior(): ScrollBehavior {
  if (typeof window === 'undefined') return 'auto';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

export function SupportPage({ initialProductId, section, nav }: SupportPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  useEditorialMotion(rootRef);
  const reducedMotion = useMemo(() => detectReducedMotion(), []);

  const validInitialProduct =
    initialProductId && PRODUCT_MAP[initialProductId]
      ? initialProductId
      : CATALOG_PRODUCTS[0].id;

  const [selectedProductId, setSelectedProductId] = useState<string>(validInitialProduct);
  const [faqQuery, setFaqQuery] = useState('');
  const [faqCategory, setFaqCategory] = useState<FaqFilterCategory>('All');
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>(() => ({
    [SUPPORT_FAQS[0].id]: true,
  }));

  // Contact form controlled state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [formProductId, setFormProductId] = useState<string>(
    initialProductId && PRODUCT_MAP[initialProductId] ? initialProductId : 'general'
  );
  const [topic, setTopic] = useState<SupportTopic>('Product Question');
  const [message, setMessage] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gatewayResult, setGatewayResult] = useState<SupportGatewayResult | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'failed'>('idle');

  const serviceStatus = useMemo(() => getServiceConfigurationStatus(), []);

  useEffect(() => {
    if (initialProductId && PRODUCT_MAP[initialProductId]) {
      setSelectedProductId(initialProductId);
      setFormProductId(initialProductId);
    }
  }, [initialProductId]);

  useEffect(() => {
    if (!section) return;
    const target = document.getElementById(section);
    if (!target) return;
    const raf = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [section]);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
    }
  };

  const selectedProduct: CatalogProduct =
    PRODUCT_MAP[selectedProductId] ?? CATALOG_PRODUCTS[0];

  const compatibleProducts = useMemo(
    () =>
      selectedProduct.compatibleIds
        .map((id) => PRODUCT_MAP[id])
        .filter((p): p is CatalogProduct => Boolean(p)),
    [selectedProduct]
  );

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return SUPPORT_FAQS.filter((item) => {
      if (faqCategory !== 'All' && item.category !== faqCategory) return false;
      if (!q) return true;
      const relatedText = (item.relatedProductIds ?? [])
        .map((id) => PRODUCT_MAP[id]?.name ?? '')
        .join(' ');
      return `${item.question} ${item.answer} ${item.category} ${relatedText}`
        .toLowerCase()
        .includes(q);
    });
  }, [faqCategory, faqQuery]);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAskAboutProduct = (productId: string) => {
    setFormProductId(productId);
    setTopic('Product Question');
    scrollToSection('contact');
  };

  const handleSubmitInquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors: string[] = [];

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      errors.push('Please enter your name (at least 2 characters).');
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.push('Please enter a valid email address.');
    }
    if (trimmedMessage.length < 12) {
      errors.push('Please enter a message of at least 12 characters describing your inquiry.');
    }

    if (errors.length > 0) {
      setFormErrors(errors);
      setGatewayResult(null);
      return;
    }

    setFormErrors([]);
    setIsSubmitting(true);
    setCopyFeedback('idle');

    try {
      const result = await submitSupportInquiry({
        name: trimmedName,
        email: trimmedEmail,
        productId: formProductId,
        topic,
        message: trimmedMessage,
      });
      setGatewayResult(result);
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildCopyableSummary = (result: Extract<SupportGatewayResult, { status: 'unconfigured' }>) => {
    const snap = result.payloadSnapshot;
    const productObj = PRODUCT_MAP[snap.productId];
    const productLine = productObj
      ? `${productObj.name} (${productObj.sku})`
      : 'General / Multiple Instruments';

    return [
      'ALPHA 2.0 — Validated Support Inquiry (Not Transmitted)',
      `Timestamp: ${snap.submittedAtIso}`,
      `Name: ${snap.name}`,
      `Email: ${snap.email}`,
      `Related Product: ${productLine}`,
      `Topic: ${snap.topic}`,
      `Message: ${snap.message}`,
      '',
      'JSON Payload:',
      JSON.stringify(snap, null, 2),
    ].join('\n');
  };

  const handleCopyInquiry = async () => {
    if (!gatewayResult || gatewayResult.status !== 'unconfigured') return;
    const text = buildCopyableSummary(gatewayResult);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        setCopyFeedback('copied');
      } else {
        setCopyFeedback('failed');
      }
    } catch {
      setCopyFeedback('failed');
    }
  };

  return (
    <main
      ref={rootRef}
      data-testid="support-page"
      className="min-h-screen bg-[#08090C] pt-24 text-[#F3F4F6]"
    >
      {/* =====================================================================
          SUPPORT LANDING HEADER
          ===================================================================== */}
      <section className="border-b border-[#F3F4F6]/11 bg-[#08090C]">
        <div className="mx-auto max-w-[1620px] px-5 pt-6 pb-14 sm:px-8 md:px-12 md:pt-10 md:pb-20 lg:px-14">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
            <span className="alpha-index-label text-[#F3F4F6]/48">
              ALPHA Support · Product Care &amp; Technical Documentation
            </span>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/52">
              Support Gateway:{' '}
              <span className={serviceStatus.supportConfigured ? 'text-[#C9EF69]' : 'text-[#26C6DA]'}>
                {serviceStatus.supportConfigured ? 'Configured' : 'Local Boundary Only'}
              </span>
            </span>
          </div>
          <div aria-hidden="true" className="fx-line-draw h-[1px] w-full bg-[#F3F4F6]/12" />

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <p className="fx-hero-item alpha-index-label text-[#26C6DA]">Client &amp; Hardware Support</p>
              <h1 className="fx-hero-item alpha-closing-headline mt-3 text-[#F3F4F6]">
                Technical care &amp; <span className="italic text-[#F3F4F6]/90">guidance.</span>
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="fx-hero-item text-[15px] leading-[1.7] text-[#F3F4F6]/64">
                Inspect verified setup, connectivity, environmental ratings, and companion pairings
                for all eight ALPHA instruments, search our verified FAQ, or prepare a validated
                technical inquiry.
              </p>
            </div>
          </div>

          {/* Quick Section Links */}
          <nav
            aria-label="Support sections"
            className="fx-hero-item mt-10 grid grid-cols-2 divide-y divide-[#F3F4F6]/11 border border-[#F3F4F6]/12 bg-[#0E1015] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          >
            {SECTION_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="group flex items-center justify-between px-5 py-4 text-left transition-colors hover:bg-[#151821]"
              >
                <div>
                  <span className="block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#26C6DA]">
                    {link.index}
                  </span>
                  <span className="mt-0.5 block font-sans-brand text-[14.5px] font-medium text-[#F3F4F6]">
                    {link.label}
                  </span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-[#F3F4F6]/40 transition-transform group-hover:translate-x-0.5 group-hover:text-[#F3F4F6]" />
              </button>
            ))}
          </nav>
        </div>
      </section>

      {/* =====================================================================
          SECTION 01 — PRODUCT HELP BY REAL CATALOGUE ITEM (#help)
          ===================================================================== */}
      <section
        id="help"
        aria-labelledby="support-help-heading"
        className="scroll-mt-28 border-b border-[#F3F4F6]/11 bg-[#08090C]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-14">
          <div className="fx-reveal grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="alpha-index-label text-[#F3F4F6]/46">
                01 / Product Help · Verified Hardware Reference
              </p>
              <h2
                id="support-help-heading"
                className="font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#F3F4F6] md:text-[54px]"
              >
                Select your <span className="italic">ALPHA instrument.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[14.5px] leading-[1.66] text-[#F3F4F6]/58">
                Every connectivity interface, power specification, environmental rating, and
                compatible accessory below reflects verified catalogue data.
              </p>
            </div>
          </div>

          <div aria-hidden="true" className="fx-line-draw mt-8 h-[1px] w-full bg-[#F3F4F6]/12" />

          {/* 8-Product Selector Strip */}
          <div
            role="group"
            aria-label="Select product for technical help"
            className="mt-9 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8"
          >
            {CATALOG_PRODUCTS.map((product) => {
              const isSelected = product.id === selectedProduct.id;
              return (
                <button
                  key={product.id}
                  type="button"
                  data-testid={`support-product-${product.id}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedProductId(product.id)}
                  className={`flex flex-col items-start justify-between border p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#F3F4F6] bg-[#F3F4F6] text-[#08090C]'
                      : 'border-[#F3F4F6]/12 bg-[#0E1015] text-[#F3F4F6]/78 hover:border-[#F3F4F6]/40 hover:text-[#FFFFFF]'
                  }`}
                >
                  <span
                    className={`font-mono-tech text-[10px] uppercase tracking-[0.14em] ${
                      isSelected ? 'text-[#08090C]/62' : 'text-[#F3F4F6]/44'
                    }`}
                  >
                    {product.sku}
                  </span>
                  <span className="mt-2 font-sans-brand text-[13.5px] font-medium leading-[1.25]">
                    {product.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Product Care & Quick-Reference Sheet */}
          <div className="mt-8 grid grid-cols-1 gap-8 border border-[#F3F4F6]/14 bg-[#0E1015] p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
            {/* Left Portrait & Actions */}
            <div className="lg:col-span-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#F3F4F6]/11 bg-[#08090C]">
                <img
                  src={selectedProduct.studioPortraits.primary}
                  alt={selectedProduct.name}
                  className="h-full w-full object-contain p-6"
                />
                <span className="pointer-events-none absolute top-3 left-3 border border-[#F3F4F6]/14 bg-[#08090C]/88 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/72">
                  {selectedProduct.sku}
                </span>
              </div>

              <div className="mt-5">
                <p className="alpha-index-label text-[#26C6DA]">{selectedProduct.categoryLabel}</p>
                <h3 className="mt-1.5 font-sans-brand text-[26px] font-semibold tracking-[-0.025em] text-[#F3F4F6]">
                  {selectedProduct.name}
                </h3>
                <p className="mt-1 font-mono-tech text-[13px] text-[#F3F4F6]/62">
                  Catalogue Reference: {formatUsd(selectedProduct.price)}
                </p>
                <p className="mt-3 text-[14px] leading-[1.65] text-[#F3F4F6]/62">
                  {selectedProduct.positioningStatement}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => nav.onNavigateProduct(selectedProduct.id)}
                  className="alpha-btn-monolith w-full px-5 py-3 text-[13.5px]"
                >
                  <span>Full Specifications</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      nav.onNavigateStudio(selectedProduct.id, selectedProduct.defaultFinish)
                    }
                    className="alpha-btn-hairline px-4 py-2.5 text-[12.5px]"
                  >
                    <span>ALPHA Studio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAskAboutProduct(selectedProduct.id)}
                    className="alpha-btn-hairline px-4 py-2.5 text-[12.5px]"
                  >
                    <span>Ask a Question</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Quick-Reference Setup & Care Ledger */}
            <div className="flex flex-col justify-between lg:col-span-8">
              <div>
                <p className="alpha-index-label text-[#F3F4F6]/48">
                  Verified Setup &amp; Environmental Parameters
                </p>
                <dl className="mt-4 grid grid-cols-1 gap-px border border-[#F3F4F6]/11 bg-[#F3F4F6]/11 sm:grid-cols-2">
                  <div className="bg-[#08090C] p-4">
                    <dt className="alpha-index-label text-[#F3F4F6]/44">Model SKU</dt>
                    <dd className="mt-1.5 font-mono-tech text-[13.5px] text-[#F3F4F6]">
                      {selectedProduct.sku}
                    </dd>
                  </div>
                  <div className="bg-[#08090C] p-4">
                    <dt className="alpha-index-label text-[#F3F4F6]/44">Environmental Rating</dt>
                    <dd className="mt-1.5 font-mono-tech text-[13.5px] text-[#F3F4F6]">
                      {selectedProduct.environmentalRating}
                    </dd>
                  </div>
                  <div className="bg-[#08090C] p-4 sm:col-span-2">
                    <dt className="alpha-index-label text-[#F3F4F6]/44">
                      Connectivity &amp; Interfaces
                    </dt>
                    <dd className="mt-1.5 font-mono-tech text-[13px] leading-[1.6] text-[#F3F4F6]">
                      {selectedProduct.connectivity}
                    </dd>
                  </div>
                  <div className="bg-[#08090C] p-4">
                    <dt className="alpha-index-label text-[#F3F4F6]/44">Power Source</dt>
                    <dd className="mt-1.5 font-mono-tech text-[13px] text-[#F3F4F6]">
                      {selectedProduct.powerSource}
                    </dd>
                  </div>
                  <div className="bg-[#08090C] p-4">
                    <dt className="alpha-index-label text-[#F3F4F6]/44">Output &amp; Range</dt>
                    <dd className="mt-1.5 font-mono-tech text-[13px] text-[#F3F4F6]">
                      {selectedProduct.powerOutput} · {selectedProduct.frequencyResponse}
                    </dd>
                  </div>
                  <div className="bg-[#08090C] p-4">
                    <dt className="alpha-index-label text-[#F3F4F6]/44">Dimensions (W × H × D)</dt>
                    <dd className="mt-1.5 font-mono-tech text-[13px] text-[#F3F4F6]">
                      {selectedProduct.dimensions}
                    </dd>
                  </div>
                  <div className="bg-[#08090C] p-4">
                    <dt className="alpha-index-label text-[#F3F4F6]/44">Mass</dt>
                    <dd className="mt-1.5 font-mono-tech text-[13px] text-[#F3F4F6]">
                      {selectedProduct.weight}
                    </dd>
                  </div>
                </dl>

                {/* Operational & Design Features */}
                <div className="mt-7">
                  <p className="alpha-index-label text-[#F3F4F6]/48">
                    Verified Operational Capabilities
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {selectedProduct.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-3 border-b border-[#F3F4F6]/8 pb-2.5 text-[14px] leading-[1.6] text-[#F3F4F6]/72 last:border-b-0"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#26C6DA]"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Verified Companion Compatibility */}
              <div className="mt-7 border-t border-[#F3F4F6]/12 pt-6">
                <p className="alpha-index-label text-[#F3F4F6]/48">
                  Verified Compatible Companions
                </p>
                {compatibleProducts.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {compatibleProducts.map((comp) => (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() => nav.onNavigateProduct(comp.id)}
                        className="inline-flex items-center gap-2.5 border border-[#F3F4F6]/18 bg-[#08090C] px-3.5 py-2 text-[13px] text-[#F3F4F6]/86 transition-colors hover:border-[#F3F4F6]/60 hover:text-[#FFFFFF]"
                      >
                        <span className="font-medium">{comp.name}</span>
                        <span className="font-mono-tech text-[10.5px] text-[#F3F4F6]/50">
                          {comp.sku}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#26C6DA]" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2.5 text-[13.5px] text-[#F3F4F6]/54">
                    Engineered as a self-contained standalone instrument; no separate ALPHA dock or
                    external subwoofer pairing is listed in the verified catalogue.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 02 — SEARCHABLE, CATEGORIZED VERIFIED FAQ (#faq)
          ===================================================================== */}
      <section
        id="faq"
        aria-labelledby="support-faq-heading"
        className="scroll-mt-28 border-b border-[#F3F4F6]/11 bg-[#0E1015]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="fx-reveal lg:col-span-6">
              <p className="alpha-index-label text-[#26C6DA]">02 / Frequently Asked Questions</p>
              <h2
                id="support-faq-heading"
                className="font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#F3F4F6] md:text-[54px]"
              >
                Verified <span className="italic">answers.</span>
              </h2>
            </div>

            <div className="lg:col-span-6">
              <label htmlFor="support-faq-search-input" className="sr-only">
                Search verified support FAQs
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#F3F4F6]/44"
                  aria-hidden="true"
                />
                <input
                  id="support-faq-search-input"
                  data-testid="support-faq-search"
                  type="search"
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                  placeholder="Search compatibility, IP67, eARC, Terra Sub, checkout..."
                  className="w-full border border-[#F3F4F6]/16 bg-[#08090C] py-3.5 pr-4 pl-11 text-[14.5px] text-[#F3F4F6] placeholder:text-[#F3F4F6]/38 focus:border-[#26C6DA] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="FAQ category filter"
            className="mt-7 flex flex-wrap gap-2"
          >
            {FAQ_CATEGORIES.map((category) => {
              const isSelected = faqCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setFaqCategory(category)}
                  className={`border px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    isSelected
                      ? 'border-[#F3F4F6] bg-[#F3F4F6] text-[#08090C] font-medium'
                      : 'border-[#F3F4F6]/16 bg-[#08090C] text-[#F3F4F6]/66 hover:border-[#F3F4F6]/45 hover:text-[#F3F4F6]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Accordion List */}
          <div className="mt-8 divide-y divide-[#F3F4F6]/11 border-y border-[#F3F4F6]/14">
            {filteredFaqs.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-[15px] text-[#F3F4F6]/64">
                  No verified FAQ entries match “{faqQuery}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFaqQuery('');
                    setFaqCategory('All');
                  }}
                  className="alpha-btn-hairline mt-4 px-4 py-2 text-[12.5px]"
                >
                  Reset Search &amp; Category
                </button>
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = Boolean(openFaqIds[faq.id]);
                const panelId = `faq-panel-${faq.id}`;
                return (
                  <div key={faq.id} className="bg-[#0E1015]">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleFaq(faq.id)}
                        className="flex w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-[#FFFFFF]"
                      >
                        <div>
                          <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#26C6DA]">
                            {faq.category}
                          </span>
                          <span className="mt-1 block font-sans-brand text-[16.5px] font-medium text-[#F3F4F6]">
                            {faq.question}
                          </span>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#F3F4F6]/54 transition-transform duration-300 ${
                            isOpen ? 'rotate-180 text-[#F3F4F6]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          key={panelId}
                          initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{
                            duration: reducedMotion ? 0 : 0.34,
                            ease: ALPHA_MOTION_CURVES.editorial,
                          }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6 pr-6">
                            <p className="max-w-[78ch] text-[14.5px] leading-[1.72] text-[#F3F4F6]/68">
                              {faq.answer}
                            </p>
                            {faq.relatedProductIds && faq.relatedProductIds.length > 0 && (
                              <div className="mt-4 flex flex-wrap items-center gap-2">
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/44">
                                  Referenced Models:
                                </span>
                                {faq.relatedProductIds.map((pid) => {
                                  const prod = PRODUCT_MAP[pid];
                                  if (!prod) return null;
                                  return (
                                    <button
                                      key={pid}
                                      type="button"
                                      onClick={() => nav.onNavigateProduct(prod.id)}
                                      className="inline-flex items-center gap-1 border border-[#F3F4F6]/16 bg-[#08090C] px-2.5 py-1 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#F3F4F6]/78 transition-colors hover:border-[#F3F4F6]/55 hover:text-[#FFFFFF]"
                                    >
                                      <span>{prod.shortTitle}</span>
                                      <ArrowUpRight className="h-3 w-3" />
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 03 — VALIDATED CONTACT FORM WITH HONEST GATEWAY BOUNDARY (#contact)
          ===================================================================== */}
      <section
        id="contact"
        aria-labelledby="support-contact-heading"
        className="scroll-mt-28 border-b border-[#F3F4F6]/11 bg-[#08090C]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
            {/* Left Context & Gateway Honesty Notice */}
            <div className="fx-reveal lg:col-span-5">
              <p className="alpha-index-label text-[#26C6DA]">03 / Contact Technical Support</p>
              <h2
                id="support-contact-heading"
                className="font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#F3F4F6] md:text-[54px]"
              >
                Prepare a <span className="italic">support inquiry.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-[1.7] text-[#F3F4F6]/62">
                Complete the validated technical inquiry form to route questions about product
                specifications, companion compatibility, storefront readiness, or studio inquiries.
              </p>

              <div className="mt-7 border border-[#F3F4F6]/14 bg-[#0E1015] p-5">
                <div className="flex items-center gap-2.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#26C6DA]">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>Honest Service Integration Boundary</span>
                </div>
                <p className="mt-2.5 text-[13.5px] leading-[1.66] text-[#F3F4F6]/62">
                  {serviceStatus.supportConfigured
                    ? 'A live support endpoint (VITE_ALPHA_SUPPORT_API_URL) is configured in this environment. Validated inquiries submit directly to that service.'
                    : 'No live support API endpoint (VITE_ALPHA_SUPPORT_API_URL) is connected in this local build. Submitting validates your message locally and generates a copyable JSON/text summary without faking transmission.'}
                </p>
              </div>
            </div>

            {/* Right Controlled Form */}
            <div className="border border-[#F3F4F6]/14 bg-[#0E1015] p-6 sm:p-8 lg:col-span-7">
              <form onSubmit={handleSubmitInquiry} noValidate className="space-y-5">
                {formErrors.length > 0 && (
                  <div
                    role="alert"
                    data-testid="support-form-errors"
                    className="border border-red-400/45 bg-red-950/35 p-4 text-[13.5px] text-red-100"
                  >
                    <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-red-200">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>Please correct the following fields</span>
                    </div>
                    <ul className="mt-2.5 list-disc space-y-1 pl-5 text-[13.5px]">
                      {formErrors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="support-name"
                      className="alpha-index-label block text-[#F3F4F6]/62"
                    >
                      Name *
                    </label>
                    <input
                      id="support-name"
                      name="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-2 w-full border border-[#F3F4F6]/16 bg-[#08090C] px-4 py-3 text-[14.5px] text-[#F3F4F6] placeholder:text-[#F3F4F6]/34 focus:border-[#26C6DA] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="support-email"
                      className="alpha-index-label block text-[#F3F4F6]/62"
                    >
                      Email *
                    </label>
                    <input
                      id="support-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-2 w-full border border-[#F3F4F6]/16 bg-[#08090C] px-4 py-3 text-[14.5px] text-[#F3F4F6] placeholder:text-[#F3F4F6]/34 focus:border-[#26C6DA] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="support-product-select"
                      className="alpha-index-label block text-[#F3F4F6]/62"
                    >
                      Related Product
                    </label>
                    <select
                      id="support-product-select"
                      name="productId"
                      value={formProductId}
                      onChange={(e) => setFormProductId(e.target.value)}
                      className="mt-2 w-full border border-[#F3F4F6]/16 bg-[#08090C] px-4 py-3 text-[14.5px] text-[#F3F4F6] focus:border-[#26C6DA] focus:outline-none"
                    >
                      <option value="general">General / Multiple Instruments</option>
                      {CATALOG_PRODUCTS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="support-topic-select"
                      className="alpha-index-label block text-[#F3F4F6]/62"
                    >
                      Topic
                    </label>
                    <select
                      id="support-topic-select"
                      name="topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as SupportTopic)}
                      className="mt-2 w-full border border-[#F3F4F6]/16 bg-[#08090C] px-4 py-3 text-[14.5px] text-[#F3F4F6] focus:border-[#26C6DA] focus:outline-none"
                    >
                      {SUPPORT_TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="support-message"
                      className="alpha-index-label block text-[#F3F4F6]/62"
                    >
                      Message * (min 12 characters)
                    </label>
                    <span className="font-mono-tech text-[10.5px] text-[#F3F4F6]/44">
                      {message.trim().length} chars
                    </span>
                  </div>
                  <textarea
                    id="support-message"
                    name="message"
                    rows={5}
                    required
                    minLength={12}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your room setup, hardware question, or compatibility inquiry..."
                    className="mt-2 w-full border border-[#F3F4F6]/16 bg-[#08090C] px-4 py-3 text-[14.5px] leading-[1.6] text-[#F3F4F6] placeholder:text-[#F3F4F6]/34 focus:border-[#26C6DA] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="font-mono-tech text-[11px] text-[#F3F4F6]/44">
                    No payment or sensitive credentials should be submitted here.
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="alpha-btn-monolith px-6 py-3 text-[13.5px] disabled:opacity-60"
                  >
                    <span>
                      {isSubmitting ? 'Validating...' : 'Validate & Submit Inquiry'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>

              {/* Honest Gateway Result States */}
              {gatewayResult && gatewayResult.status === 'unconfigured' && (
                <div
                  role="status"
                  data-testid="support-gateway-unconfigured"
                  className="mt-7 border border-[#26C6DA]/45 bg-[#08090C] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#26C6DA]">
                        Endpoint Unconfigured — Validated Locally (Not Transmitted)
                      </p>
                      <p className="mt-2 text-[14px] leading-[1.66] text-[#F3F4F6]/76">
                        {gatewayResult.reason}
                      </p>
                      <p className="mt-2 font-mono-tech text-[11.5px] text-[#F3F4F6]/52">
                        Required environment variable:{' '}
                        <code className="border border-[#F3F4F6]/16 bg-[#0E1015] px-1.5 py-0.5 text-[#F3F4F6]">
                          {gatewayResult.requiredEnvVar}
                        </code>
                      </p>
                    </div>
                  </div>

                  <pre className="mt-4 max-h-56 overflow-x-auto border border-[#F3F4F6]/12 bg-[#0E1015] p-3.5 font-mono-tech text-[11.5px] leading-[1.55] text-[#F3F4F6]/76">
                    {JSON.stringify(gatewayResult.payloadSnapshot, null, 2)}
                  </pre>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      data-testid="copy-inquiry-summary-btn"
                      onClick={handleCopyInquiry}
                      className="alpha-btn-monolith px-4 py-2.5 text-[12.5px]"
                    >
                      {copyFeedback === 'copied' ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied Inquiry Summary</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Inquiry Summary</span>
                        </>
                      )}
                    </button>
                    {copyFeedback === 'failed' && (
                      <span className="font-mono-tech text-[11px] text-[#F3F4F6]/58">
                        Clipboard unavailable — select and copy the JSON payload above directly.
                      </span>
                    )}
                  </div>
                </div>
              )}

              {gatewayResult && gatewayResult.status === 'submitted' && (
                <div
                  role="status"
                  className="mt-7 border border-[#C9EF69]/45 bg-[#08090C] p-5"
                >
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#C9EF69]">
                    Support Inquiry Received
                  </p>
                  <p className="mt-2 text-[14px] text-[#F3F4F6]/80">
                    Your inquiry was transmitted to the configured support service. Reference ID:{' '}
                    <span className="font-mono-tech text-[#FFFFFF]">
                      {gatewayResult.referenceId}
                    </span>
                  </p>
                </div>
              )}

              {gatewayResult && gatewayResult.status === 'error' && (
                <div
                  role="alert"
                  className="mt-7 border border-red-400/45 bg-red-950/35 p-5 text-[14px] text-red-100"
                >
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-red-200">
                    Support Gateway Error
                  </p>
                  <p className="mt-1.5">{gatewayResult.message}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 04 — WARM LIMESTONE WARRANTY & CARE BOUNDARY (#warranty)
          ===================================================================== */}
      <section
        id="warranty"
        aria-labelledby="support-warranty-heading"
        className="fx-reveal scroll-mt-28 border-b border-[#121316]/14 bg-[#F1EFEA] text-[#121316]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-14">
          <div aria-hidden="true" className="fx-line-draw mb-12 h-[1px] w-full bg-[#121316]/16" />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
            <div className="lg:col-span-5">
              <p className="alpha-index-label text-[#121316]/54">
                04 / Warranty &amp; Physical Care Boundary
              </p>
              <h2
                id="support-warranty-heading"
                className="font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#121316] md:text-[54px]"
              >
                Environmental ratings &amp; <span className="italic">coverage status.</span>
              </h2>
              <div className="mt-6 border border-[#121316]/18 bg-[#F8F7F4] p-5">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#121316]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Regional Warranty Publication Policy</span>
                </div>
                <p className="mt-2.5 text-[14px] leading-[1.68] text-[#121316]/76">
                  Official regional warranty durations, return windows, and authorized service
                  center coverage will be formally published upon regional storefront activation.
                  ALPHA does not display unverified warranty promises prior to live commercial
                  publication.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={nav.onNavigateTerms}
                  className="border border-[#121316] bg-[#121316] px-5 py-2.5 font-sans-brand text-[13px] font-medium text-[#F3F4F6] transition-colors hover:bg-[#23262E]"
                >
                  Terms &amp; Accessibility
                </button>
                <button
                  type="button"
                  onClick={nav.onNavigatePrivacy}
                  className="border border-[#121316]/25 px-5 py-2.5 font-sans-brand text-[13px] font-medium text-[#121316] transition-colors hover:border-[#121316]"
                >
                  Privacy Notice
                </button>
              </div>
            </div>

            {/* Verified Physical & Environmental Ratings Matrix */}
            <div className="lg:col-span-7">
              <p className="alpha-index-label text-[#121316]/54">
                Verified Physical &amp; Environmental Ratings Across All Eight Models
              </p>
              <div className="mt-4 overflow-x-auto border border-[#121316]/16 bg-[#F8F7F4]">
                <table className="w-full min-w-[540px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#121316]/14 bg-[#F1EFEA] font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#121316]/56">
                      <th className="px-4 py-3 font-medium">Instrument</th>
                      <th className="px-4 py-3 font-medium">Environmental Rating</th>
                      <th className="px-4 py-3 font-medium">Power System</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#121316]/10 text-[13.5px]">
                    {CATALOG_PRODUCTS.map((product) => (
                      <tr key={product.id} className="hover:bg-[#F1EFEA]/70">
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => nav.onNavigateProduct(product.id)}
                            className="font-sans-brand font-medium text-[#121316] underline decoration-[#121316]/25 underline-offset-4 hover:decoration-[#121316]"
                          >
                            {product.name}
                          </button>
                          <span className="block font-mono-tech text-[10.5px] text-[#121316]/52">
                            {product.sku} · {product.weight}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono-tech text-[12px] text-[#121316]/86">
                          {product.environmentalRating}
                        </td>
                        <td className="px-4 py-3.5 font-mono-tech text-[12px] text-[#121316]/72">
                          {product.powerSource}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      <GlobalFooter nav={nav} />
    </main>
  );
}
