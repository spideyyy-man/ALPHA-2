import { FormEvent, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Lock,
  Server,
  ShieldCheck,
} from 'lucide-react';
import {
  CatalogProduct,
  FINISH_SWATCHES,
  PRODUCT_MAP,
} from '../catalog/products';
import { formatUsd } from '../design-system/tokens';
import { useEditorialMotion } from '../motion/useEditorialMotion';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';
import {
  CheckoutCustomerDetails,
  CheckoutGatewayResult,
  CheckoutSubmissionPayload,
  getServiceConfigurationStatus,
  submitCheckoutSession,
} from './commerceGateway';
import { BagLineItem } from './useCommerce';

export interface CheckoutPageProps {
  items: BagLineItem[];
  subtotal: number;
  nav: SiteNavigationHandlers;
}

type CheckoutStage = 1 | 2;

type CustomerFieldKey =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'addressLine1'
  | 'city'
  | 'postalCode'
  | 'country';

type ValidationErrors = Partial<Record<CustomerFieldKey, string>>;

const INITIAL_CUSTOMER: CheckoutCustomerDetails = {
  fullName: '',
  email: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  postalCode: '',
  country: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\s-]{2,11}$/;
const PHONE_CHARS_PATTERN = /^[0-9+\-().\s]+$/;

function validateCustomerDetails(details: CheckoutCustomerDetails): ValidationErrors {
  const errors: ValidationErrors = {};

  const fullName = details.fullName.trim();
  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2) {
    errors.fullName = 'Enter at least 2 characters for full name.';
  }

  const email = details.email.trim();
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address (for example, name@domain.com).';
  }

  const phone = details.phone.trim();
  const phoneDigits = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phone = 'Phone number is required for delivery coordination.';
  } else if (!PHONE_CHARS_PATTERN.test(phone) || phoneDigits.length < 7) {
    errors.phone = 'Enter a valid phone number with at least 7 digits.';
  }

  const addressLine1 = details.addressLine1.trim();
  if (!addressLine1) {
    errors.addressLine1 = 'Street address is required.';
  } else if (addressLine1.length < 4) {
    errors.addressLine1 = 'Enter a complete street address.';
  }

  const city = details.city.trim();
  if (!city) {
    errors.city = 'City is required.';
  } else if (city.length < 2) {
    errors.city = 'Enter a valid city name.';
  }

  const postalCode = details.postalCode.trim();
  if (!postalCode) {
    errors.postalCode = 'Postal code is required.';
  } else if (!POSTAL_PATTERN.test(postalCode)) {
    errors.postalCode = 'Enter a valid postal code (3–12 letters or digits).';
  }

  const country = details.country.trim();
  if (!country) {
    errors.country = 'Country is required.';
  } else if (country.length < 2) {
    errors.country = 'Enter a valid country name.';
  }

  return errors;
}

function normalizeCustomer(details: CheckoutCustomerDetails): CheckoutCustomerDetails {
  const trimmedLine2 = (details.addressLine2 ?? '').trim();
  return {
    fullName: details.fullName.trim(),
    email: details.email.trim(),
    phone: details.phone.trim(),
    addressLine1: details.addressLine1.trim(),
    ...(trimmedLine2 ? { addressLine2: trimmedLine2 } : {}),
    city: details.city.trim(),
    postalCode: details.postalCode.trim(),
    country: details.country.trim(),
  };
}

function formatPlainTextOrderSummary(payload: CheckoutSubmissionPayload): string {
  const lines: string[] = [
    'ALPHA 2.0 — UNSUBMITTED CONFIGURATION SUMMARY',
    'Status: Local configuration handoff (No payment charged · No order created)',
    `Prepared: ${payload.submittedAtIso}`,
    '',
    'CUSTOMER & SHIPPING DETAILS',
    `Name: ${payload.customer.fullName}`,
    `Email: ${payload.customer.email}`,
    `Phone: ${payload.customer.phone}`,
    `Address: ${payload.customer.addressLine1}${
      payload.customer.addressLine2 ? `, ${payload.customer.addressLine2}` : ''
    }`,
    `City / Postal: ${payload.customer.city}, ${payload.customer.postalCode}`,
    `Country: ${payload.customer.country}`,
    '',
    'CONFIGURED INSTRUMENTS',
    ...payload.items.map(
      (item) =>
        `- ${item.name} [${item.sku}] | Finish: ${item.finishName} | Qty: ${item.quantity} | Unit: ${formatUsd(item.unitPriceUsd)} | Line Total: ${formatUsd(item.lineTotalUsd)}`
    ),
    '',
    `Verified Merchandise Subtotal (${payload.currency}): ${formatUsd(payload.subtotalUsd)}`,
    'Shipping & Taxes: Calculated when hosted payment gateway is connected',
  ];
  return lines.join('\n');
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function CheckoutPage({ items, subtotal, nav }: CheckoutPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  useEditorialMotion(rootRef);

  const [stage, setStage] = useState<CheckoutStage>(1);
  const [customer, setCustomer] = useState<CheckoutCustomerDetails>(INITIAL_CUSTOMER);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [hasAttemptedContinue, setHasAttemptedContinue] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gatewayResult, setGatewayResult] = useState<CheckoutGatewayResult | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [downloadFeedback, setDownloadFeedback] = useState(false);

  const serviceStatus = useMemo(() => getServiceConfigurationStatus(), []);

  const resolvedLines = useMemo(
    () =>
      items
        .map((line) => {
          const product = PRODUCT_MAP[line.productId];
          if (!product) return null;
          return { line, product };
        })
        .filter((entry): entry is { line: BagLineItem; product: CatalogProduct } =>
          Boolean(entry)
        ),
    [items]
  );

  const totalUnits = useMemo(
    () => resolvedLines.reduce((sum, entry) => sum + entry.line.quantity, 0),
    [resolvedLines]
  );

  const errorCount = Object.keys(errors).length;

  const updateField = (field: keyof CheckoutCustomerDetails, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    if (field !== 'addressLine2' && errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleContinueToReview = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHasAttemptedContinue(true);
    const nextErrors = validateCustomerDetails(customer);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setGatewayResult(null);
    setCopyFeedback('idle');
    setDownloadFeedback(false);
    setStage(2);
  };

  const handleBackToEdit = () => {
    setGatewayResult(null);
    setCopyFeedback('idle');
    setDownloadFeedback(false);
    setStage(1);
  };

  const handleRequestHostedSession = async () => {
    if (isSubmitting || resolvedLines.length === 0) return;
    setIsSubmitting(true);
    setCopyFeedback('idle');
    setDownloadFeedback(false);

    try {
      const result = await submitCheckoutSession(normalizeCustomer(customer), items);
      setGatewayResult(result);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadJson = (payload: CheckoutSubmissionPayload) => {
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const safeStamp = payload.submittedAtIso.replace(/[:.]/g, '-');
    anchor.href = url;
    anchor.download = `alpha-configuration-${safeStamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setDownloadFeedback(true);
    window.setTimeout(() => setDownloadFeedback(false), 2600);
  };

  const handleCopySummary = async (payload: CheckoutSubmissionPayload) => {
    const summaryText = formatPlainTextOrderSummary(payload);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(summaryText);
        setCopyFeedback('copied');
      } else {
        setCopyFeedback('failed');
      }
    } catch {
      setCopyFeedback('failed');
    }
    window.setTimeout(() => setCopyFeedback('idle'), 2600);
  };

  const inputBaseClass = (hasError: boolean) =>
    `mt-2 block w-full rounded-[2px] border bg-[#08090C] px-3.5 py-2.5 text-[14.5px] text-[#F3F4F6] placeholder:text-[#F3F4F6]/30 transition-colors focus:outline-none ${
      hasError
        ? 'border-[#FF6B6B]/80 focus:border-[#FF6B6B]'
        : 'border-[#F3F4F6]/16 focus:border-[#26C6DA]'
    }`;

  return (
    <main
      ref={rootRef}
      data-testid="checkout-page"
      className="min-h-screen bg-[#08090C] pt-24 text-[#F3F4F6]"
    >
      <div className="mx-auto max-w-[1620px] px-6 pb-24 pt-8 md:px-12 md:pt-12 lg:px-14">
        {/* Header & Stage Stepper */}
        <header className="pb-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="fx-hero-item alpha-index-label text-[#26C6DA]">
                02 / Commerce — Hosted Payment Handoff
              </p>
              <h1 className="fx-hero-item font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#F3F4F6] md:text-[54px]">
                Configuration <span className="italic">Checkout</span>
              </h1>
            </div>

            {resolvedLines.length > 0 && (
              <nav aria-label="Checkout stages" className="fx-hero-item flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (stage === 2) handleBackToEdit();
                  }}
                  disabled={stage === 1}
                  className={`inline-flex items-center gap-2.5 rounded-[2px] border px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    stage === 1
                      ? 'border-[#26C6DA] bg-[#0E1015] text-[#F3F4F6]'
                      : 'border-[#C9EF69]/40 bg-[#0E1015] text-[#C9EF69] hover:border-[#C9EF69]'
                  }`}
                >
                  {stage === 2 ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <span className="text-[#26C6DA]">01</span>
                  )}
                  <span>01 Customer &amp; Shipping</span>
                </button>

                <span className="h-[1px] w-5 bg-[#F3F4F6]/20" aria-hidden="true" />

                <div
                  aria-current={stage === 2 ? 'step' : undefined}
                  className={`inline-flex items-center gap-2.5 rounded-[2px] border px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] ${
                    stage === 2
                      ? 'border-[#26C6DA] bg-[#0E1015] text-[#F3F4F6]'
                      : 'border-[#F3F4F6]/12 bg-[#08090C] text-[#F3F4F6]/42'
                  }`}
                >
                  <span className={stage === 2 ? 'text-[#26C6DA]' : ''}>02</span>
                  <span>02 Review &amp; Payment Boundary</span>
                </div>
              </nav>
            )}
          </div>
          <div aria-hidden="true" className="fx-line-draw mt-8 h-[1px] w-full bg-[#F3F4F6]/12" />
        </header>

        {resolvedLines.length === 0 ? (
          /* Empty Checkout State */
          <section
            data-testid="checkout-empty-state"
            aria-label="Empty checkout"
            className="fx-hero-item mt-4 border border-[#F3F4F6]/12 bg-[#0E1015] p-8 md:p-14"
          >
            <p className="alpha-index-label text-[#F3F4F6]/44">Checkout Unavailable · Empty Cart</p>
            <h2 className="font-editorial mt-3 text-[32px] leading-[1.05] text-[#F3F4F6] md:text-[42px]">
              Select at least one instrument before checking out.
            </h2>
            <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.65] text-[#F3F4F6]/60">
              Your cart currently contains zero configured ALPHA instruments. Return to the cart or
              browse verified instruments to begin a configuration.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                data-testid="checkout-empty-discover-btn"
                onClick={() => nav.onNavigateDiscover()}
                className="alpha-btn-monolith px-6 py-3 text-[13.5px]"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-testid="checkout-empty-cart-btn"
                onClick={nav.onNavigateCart}
                className="alpha-btn-hairline px-6 py-3 text-[13.5px]"
              >
                <span>Return to Cart</span>
              </button>
            </div>
          </section>
        ) : (
          /* 2-Column Checkout Architecture */
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left 8 Columns: Active Stage */}
            <div className="lg:col-span-8">
              {stage === 1 ? (
                /* STAGE 1: Customer & Shipping Details */
                <section
                  aria-labelledby="stage-1-heading"
                  className="border border-[#F3F4F6]/12 bg-[#0E1015] p-6 md:p-10"
                >
                  <div className="border-b border-[#F3F4F6]/10 pb-5">
                    <p className="alpha-index-label text-[#26C6DA]">Stage 01</p>
                    <h2
                      id="stage-1-heading"
                      className="mt-1.5 font-sans-brand text-[24px] font-semibold tracking-[-0.02em] text-[#F3F4F6]"
                    >
                      Customer &amp; Shipping Details
                    </h2>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#F3F4F6]/58">
                      Shipping coordinates are kept strictly in active session memory and are never
                      written to browser storage. Payment card details are never collected on this
                      page.
                    </p>
                  </div>

                  {hasAttemptedContinue && errorCount > 0 && (
                    <div
                      role="alert"
                      data-testid="checkout-validation-error"
                      className="mt-6 flex items-start gap-3 rounded-[2px] border border-[#FF6B6B]/45 bg-[#FF6B6B]/10 p-4 text-[13.5px] text-[#F3F4F6]"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-medium text-[#F3F4F6]">
                          Please complete all required customer and shipping fields ({errorCount}{' '}
                          {errorCount === 1 ? 'issue' : 'issues'} remaining).
                        </p>
                        <p className="mt-1 text-[12.5px] text-[#F3F4F6]/70">
                          Review the highlighted fields below before advancing to the payment
                          boundary review.
                        </p>
                      </div>
                    </div>
                  )}

                  <form
                    noValidate
                    onSubmit={handleContinueToReview}
                    className="mt-6 space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="checkout-fullname"
                          className="alpha-index-label block text-[#F3F4F6]/74"
                        >
                          Full Name <span className="text-[#26C6DA]">*</span>
                        </label>
                        <input
                          id="checkout-fullname"
                          data-testid="checkout-fullname"
                          type="text"
                          autoComplete="name"
                          value={customer.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          placeholder="Elena Vance"
                          aria-required="true"
                          aria-invalid={Boolean(errors.fullName)}
                          aria-describedby={errors.fullName ? 'checkout-error-fullName' : undefined}
                          className={inputBaseClass(Boolean(errors.fullName))}
                        />
                        {errors.fullName && (
                          <p
                            id="checkout-error-fullName"
                            role="alert"
                            className="mt-1.5 font-mono-tech text-[11px] text-[#FF8787]"
                          >
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-email"
                          className="alpha-index-label block text-[#F3F4F6]/74"
                        >
                          Email Address <span className="text-[#26C6DA]">*</span>
                        </label>
                        <input
                          id="checkout-email"
                          data-testid="checkout-email"
                          type="email"
                          autoComplete="email"
                          value={customer.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="elena@studio-example.com"
                          aria-required="true"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'checkout-error-email' : undefined}
                          className={inputBaseClass(Boolean(errors.email))}
                        />
                        {errors.email && (
                          <p
                            id="checkout-error-email"
                            role="alert"
                            className="mt-1.5 font-mono-tech text-[11px] text-[#FF8787]"
                          >
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-phone"
                          className="alpha-index-label block text-[#F3F4F6]/74"
                        >
                          Phone Number <span className="text-[#26C6DA]">*</span>
                        </label>
                        <input
                          id="checkout-phone"
                          data-testid="checkout-phone"
                          type="tel"
                          autoComplete="tel"
                          value={customer.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          placeholder="+1 415 555 0194"
                          aria-required="true"
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? 'checkout-error-phone' : undefined}
                          className={inputBaseClass(Boolean(errors.phone))}
                        />
                        {errors.phone && (
                          <p
                            id="checkout-error-phone"
                            role="alert"
                            className="mt-1.5 font-mono-tech text-[11px] text-[#FF8787]"
                          >
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="checkout-address"
                          className="alpha-index-label block text-[#F3F4F6]/74"
                        >
                          Address Line 1 <span className="text-[#26C6DA]">*</span>
                        </label>
                        <input
                          id="checkout-address"
                          data-testid="checkout-address"
                          type="text"
                          autoComplete="address-line1"
                          value={customer.addressLine1}
                          onChange={(e) => updateField('addressLine1', e.target.value)}
                          placeholder="742 Acoustic Way"
                          aria-required="true"
                          aria-invalid={Boolean(errors.addressLine1)}
                          aria-describedby={
                            errors.addressLine1 ? 'checkout-error-addressLine1' : undefined
                          }
                          className={inputBaseClass(Boolean(errors.addressLine1))}
                        />
                        {errors.addressLine1 && (
                          <p
                            id="checkout-error-addressLine1"
                            role="alert"
                            className="mt-1.5 font-mono-tech text-[11px] text-[#FF8787]"
                          >
                            {errors.addressLine1}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="checkout-address2"
                          className="alpha-index-label block text-[#F3F4F6]/54"
                        >
                          Address Line 2 (Optional)
                        </label>
                        <input
                          id="checkout-address2"
                          data-testid="checkout-address2"
                          type="text"
                          autoComplete="address-line2"
                          value={customer.addressLine2 ?? ''}
                          onChange={(e) => updateField('addressLine2', e.target.value)}
                          placeholder="Suite, Studio Floor, or Unit"
                          className={inputBaseClass(false)}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-city"
                          className="alpha-index-label block text-[#F3F4F6]/74"
                        >
                          City <span className="text-[#26C6DA]">*</span>
                        </label>
                        <input
                          id="checkout-city"
                          data-testid="checkout-city"
                          type="text"
                          autoComplete="address-level2"
                          value={customer.city}
                          onChange={(e) => updateField('city', e.target.value)}
                          placeholder="San Francisco"
                          aria-required="true"
                          aria-invalid={Boolean(errors.city)}
                          aria-describedby={errors.city ? 'checkout-error-city' : undefined}
                          className={inputBaseClass(Boolean(errors.city))}
                        />
                        {errors.city && (
                          <p
                            id="checkout-error-city"
                            role="alert"
                            className="mt-1.5 font-mono-tech text-[11px] text-[#FF8787]"
                          >
                            {errors.city}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-postal"
                          className="alpha-index-label block text-[#F3F4F6]/74"
                        >
                          Postal Code <span className="text-[#26C6DA]">*</span>
                        </label>
                        <input
                          id="checkout-postal"
                          data-testid="checkout-postal"
                          type="text"
                          autoComplete="postal-code"
                          value={customer.postalCode}
                          onChange={(e) => updateField('postalCode', e.target.value)}
                          placeholder="94107"
                          aria-required="true"
                          aria-invalid={Boolean(errors.postalCode)}
                          aria-describedby={
                            errors.postalCode ? 'checkout-error-postalCode' : undefined
                          }
                          className={inputBaseClass(Boolean(errors.postalCode))}
                        />
                        {errors.postalCode && (
                          <p
                            id="checkout-error-postalCode"
                            role="alert"
                            className="mt-1.5 font-mono-tech text-[11px] text-[#FF8787]"
                          >
                            {errors.postalCode}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="checkout-country"
                          className="alpha-index-label block text-[#F3F4F6]/74"
                        >
                          Country <span className="text-[#26C6DA]">*</span>
                        </label>
                        <input
                          id="checkout-country"
                          data-testid="checkout-country"
                          type="text"
                          autoComplete="country-name"
                          value={customer.country}
                          onChange={(e) => updateField('country', e.target.value)}
                          placeholder="United States"
                          aria-required="true"
                          aria-invalid={Boolean(errors.country)}
                          aria-describedby={errors.country ? 'checkout-error-country' : undefined}
                          className={inputBaseClass(Boolean(errors.country))}
                        />
                        {errors.country && (
                          <p
                            id="checkout-error-country"
                            role="alert"
                            className="mt-1.5 font-mono-tech text-[11px] text-[#FF8787]"
                          >
                            {errors.country}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#F3F4F6]/12 pt-6 sm:flex-row sm:items-center">
                      <button
                        type="button"
                        onClick={nav.onNavigateCart}
                        className="alpha-btn-hairline px-5 py-3 text-[13.5px]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Back to Cart</span>
                      </button>

                      <button
                        type="submit"
                        data-testid="checkout-continue-btn"
                        className="alpha-btn-monolith px-7 py-3.5 text-[14px]"
                      >
                        <span className="alpha-btn-roll">
                          <span>Continue to Review</span>
                          <span>Continue to Review</span>
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </section>
              ) : (
                /* STAGE 2: Order Review & Honest Payment Integration Boundary */
                <div className="space-y-6">
                  {/* Locked Customer & Shipping Summary */}
                  <section
                    aria-label="Customer and shipping review"
                    className="border border-[#F3F4F6]/12 bg-[#0E1015] p-6 md:p-8"
                  >
                    <div className="flex items-start justify-between gap-4 border-b border-[#F3F4F6]/10 pb-4">
                      <div>
                        <p className="alpha-index-label text-[#C9EF69]">Verified Coordinates</p>
                        <h2 className="mt-1 font-sans-brand text-[20px] font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                          Customer &amp; Shipping Summary
                        </h2>
                      </div>
                      <button
                        type="button"
                        data-testid="checkout-edit-customer-btn"
                        onClick={handleBackToEdit}
                        className="rounded-[2px] border border-[#F3F4F6]/20 px-3.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/78 transition-colors hover:border-[#F3F4F6] hover:text-[#F3F4F6]"
                      >
                        Edit
                      </button>
                    </div>

                    <dl className="mt-5 grid grid-cols-1 gap-4 text-[14px] sm:grid-cols-2">
                      <div>
                        <dt className="alpha-index-label text-[#F3F4F6]/44">Recipient</dt>
                        <dd className="mt-1 font-medium text-[#F3F4F6]">
                          {customer.fullName.trim()}
                        </dd>
                        <dd className="mt-0.5 text-[#F3F4F6]/68">{customer.email.trim()}</dd>
                        <dd className="mt-0.5 font-mono-tech text-[12.5px] text-[#F3F4F6]/58">
                          {customer.phone.trim()}
                        </dd>
                      </div>
                      <div>
                        <dt className="alpha-index-label text-[#F3F4F6]/44">Shipping Destination</dt>
                        <dd className="mt-1 text-[#F3F4F6]">{customer.addressLine1.trim()}</dd>
                        {customer.addressLine2?.trim() && (
                          <dd className="mt-0.5 text-[#F3F4F6]/78">
                            {customer.addressLine2.trim()}
                          </dd>
                        )}
                        <dd className="mt-0.5 text-[#F3F4F6]/78">
                          {customer.city.trim()}, {customer.postalCode.trim()}
                        </dd>
                        <dd className="mt-0.5 text-[#F3F4F6]/64">{customer.country.trim()}</dd>
                      </div>
                    </dl>
                  </section>

                  {/* Exact Configured Instruments Review */}
                  <section
                    aria-label="Reviewed instruments"
                    className="border border-[#F3F4F6]/12 bg-[#0E1015] p-6 md:p-8"
                  >
                    <div className="flex items-baseline justify-between gap-4 border-b border-[#F3F4F6]/10 pb-4">
                      <div>
                        <p className="alpha-index-label text-[#F3F4F6]/44">Catalog Lock</p>
                        <h2 className="mt-1 font-sans-brand text-[20px] font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                          Configured Instruments ({totalUnits})
                        </h2>
                      </div>
                      <span
                        data-testid="checkout-review-subtotal"
                        className="font-sans-brand text-[20px] font-semibold tabular-nums text-[#F3F4F6]"
                      >
                        {formatUsd(subtotal)}
                      </span>
                    </div>

                    <ul className="mt-4 divide-y divide-[#F3F4F6]/10">
                      {resolvedLines.map(({ line, product }) => {
                        const swatch = FINISH_SWATCHES[line.finish];
                        return (
                          <li
                            key={line.key}
                            className="flex items-center gap-4 py-4"
                          >
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[2px] border border-[#F3F4F6]/10 bg-[#151821]">
                              <img
                                src={product.studioPortraits.primary}
                                alt={product.name}
                                className="h-full w-full object-cover object-center"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-sans-brand text-[15px] font-semibold text-[#F3F4F6]">
                                {product.name}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#F3F4F6]/52">
                                <span className="inline-flex items-center gap-1.5">
                                  <span
                                    className="h-2 w-2 rounded-full border border-[#F3F4F6]/30"
                                    style={{
                                      backgroundColor: swatch?.chassisHex ?? '#4263FF',
                                    }}
                                    aria-hidden="true"
                                  />
                                  {swatch?.name ?? line.finish}
                                </span>
                                <span>·</span>
                                <span>{product.sku}</span>
                                <span>·</span>
                                <span>Qty {line.quantity}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-sans-brand text-[15px] font-semibold tabular-nums text-[#F3F4F6]">
                                {formatUsd(product.price * line.quantity)}
                              </p>
                              <p className="font-mono-tech text-[10.5px] tabular-nums text-[#F3F4F6]/44">
                                {formatUsd(product.price)} ea
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  {/* Architectural Payment Integration Boundary */}
                  <section
                    aria-label="Payment Integration Boundary"
                    className="border border-[#26C6DA]/35 bg-[#0E1015] p-6 md:p-8"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F3F4F6]/10 pb-4">
                      <div className="flex items-start gap-3">
                        <Lock
                          className="mt-1 h-4 w-4 shrink-0 text-[#26C6DA]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="alpha-index-label text-[#26C6DA]">
                            Payment Integration Boundary
                          </p>
                          <h2 className="mt-1 font-sans-brand text-[20px] font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                            Hosted Payment Session Handoff
                          </h2>
                        </div>
                      </div>

                      <span
                        className={`rounded-[2px] border px-2.5 py-1 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] ${
                          serviceStatus.checkoutConfigured
                            ? 'border-[#C9EF69]/45 bg-[#C9EF69]/10 text-[#C9EF69]'
                            : 'border-[#F3F4F6]/20 bg-[#151821] text-[#F3F4F6]/72'
                        }`}
                      >
                        {serviceStatus.checkoutConfigured
                          ? 'Gateway Configured'
                          : 'Gateway Unconfigured'}
                      </span>
                    </div>

                    <div className="mt-5 space-y-3 text-[14px] leading-[1.65] text-[#F3F4F6]/68">
                      <p>
                        Payment card fields are intentionally{' '}
                        <strong className="font-medium text-[#F3F4F6]">not rendered</strong> inside
                        this browser client. ALPHA 2.0 delegates card capture exclusively to a
                        server-initiated hosted checkout session so raw payment data never touches
                        frontend state or local storage.
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[2px] border border-[#F3F4F6]/10 bg-[#08090C] px-4 py-3 font-mono-tech text-[11.5px]">
                        <span className="inline-flex items-center gap-2 text-[#F3F4F6]/54">
                          <Server className="h-3.5 w-3.5 text-[#26C6DA]" aria-hidden="true" />
                          <span>Endpoint Env:</span>
                        </span>
                        <code className="text-[#F3F4F6]">VITE_ALPHA_CHECKOUT_API_URL</code>
                        <span
                          className={
                            serviceStatus.checkoutConfigured
                              ? 'text-[#C9EF69]'
                              : 'text-[#F3F4F6]/52'
                          }
                        >
                          {serviceStatus.checkoutConfigured
                            ? '· Connected'
                            : '· Not set in this build'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3.5">
                      <button
                        type="button"
                        data-testid="checkout-request-session-btn"
                        disabled={isSubmitting}
                        onClick={handleRequestHostedSession}
                        className="alpha-btn-monolith px-7 py-3.5 text-[14px] disabled:cursor-wait disabled:opacity-60"
                      >
                        <span className="alpha-btn-roll">
                          <span>
                            {isSubmitting
                              ? 'Requesting Hosted Session…'
                              : 'Request Hosted Checkout Session'}
                          </span>
                          <span>
                            {isSubmitting
                              ? 'Requesting Hosted Session…'
                              : 'Request Hosted Checkout Session'}
                          </span>
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={handleBackToEdit}
                        className="alpha-btn-hairline px-5 py-3.5 text-[13.5px]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit Shipping</span>
                      </button>
                    </div>

                    {/* Honest Gateway Boundary Results */}
                    {gatewayResult?.status === 'unconfigured' && (
                      <div
                        role="status"
                        data-testid="checkout-gateway-unconfigured"
                        className="mt-6 border border-[#4263FF]/50 bg-[#08090C] p-6"
                      >
                        <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#26C6DA]">
                          Gateway Boundary · {gatewayResult.requiredEnvVar} Not Configured
                        </p>
                        <h3 className="font-editorial mt-2.5 text-[28px] leading-[1.08] text-[#F3F4F6]">
                          No payment was processed and no order was created.
                        </h3>
                        <p className="mt-3 text-[14px] leading-[1.65] text-[#F3F4F6]/68">
                          {gatewayResult.reason} Your cart remains intact so nothing has been lost.
                          To connect live payments, configure{' '}
                          <code className="font-mono-tech text-[12.5px] text-[#F3F4F6]">
                            {gatewayResult.requiredEnvVar}
                          </code>{' '}
                          to a backend route that creates a hosted checkout session and returns a
                          verified redirect URL.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            data-testid="checkout-download-json-btn"
                            onClick={() => handleDownloadJson(gatewayResult.payloadSnapshot)}
                            className="inline-flex items-center gap-2 rounded-[2px] border border-[#F3F4F6]/24 bg-[#151821] px-4 py-2.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6] transition-colors hover:border-[#F3F4F6] hover:bg-[#F3F4F6] hover:text-[#08090C]"
                          >
                            {downloadFeedback ? (
                              <Check className="h-3.5 w-3.5 text-[#C9EF69]" aria-hidden="true" />
                            ) : (
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {downloadFeedback
                                ? 'JSON Downloaded'
                                : 'Download Configuration JSON'}
                            </span>
                          </button>

                          <button
                            type="button"
                            data-testid="checkout-copy-summary-btn"
                            onClick={() => handleCopySummary(gatewayResult.payloadSnapshot)}
                            className="inline-flex items-center gap-2 rounded-[2px] border border-[#F3F4F6]/20 bg-transparent px-4 py-2.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/82 transition-colors hover:border-[#F3F4F6] hover:text-[#F3F4F6]"
                          >
                            {copyFeedback === 'copied' ? (
                              <Check className="h-3.5 w-3.5 text-[#C9EF69]" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {copyFeedback === 'copied'
                                ? 'Summary Copied'
                                : copyFeedback === 'failed'
                                  ? 'Clipboard Unavailable'
                                  : 'Copy Order Summary'}
                            </span>
                          </button>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-[#F3F4F6]/10 pt-4 font-mono-tech text-[11px] uppercase tracking-[0.14em]">
                          <button
                            type="button"
                            onClick={nav.onNavigateCart}
                            className="text-[#F3F4F6]/68 transition-colors hover:text-[#F3F4F6]"
                          >
                            Return to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => nav.onNavigateSupport('contact')}
                            className="text-[#26C6DA] transition-colors hover:text-[#F3F4F6]"
                          >
                            Contact Concierge
                          </button>
                        </div>
                      </div>
                    )}

                    {gatewayResult?.status === 'redirect_required' && (
                      <div
                        role="status"
                        data-testid="checkout-gateway-redirect"
                        className="mt-6 border border-[#C9EF69]/45 bg-[#08090C] p-6"
                      >
                        <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#C9EF69]">
                          Hosted Payment Session Ready
                        </p>
                        <p className="mt-2 text-[14px] leading-[1.6] text-[#F3F4F6]/72">
                          Your commerce backend returned a hosted payment session URL. Continue to
                          the external payment provider to finalize settlement.
                        </p>
                        {isSafeHttpUrl(gatewayResult.checkoutUrl) ? (
                          <a
                            href={gatewayResult.checkoutUrl}
                            rel="noopener noreferrer"
                            className="alpha-btn-monolith mt-4 px-6 py-3 text-[13.5px]"
                          >
                            <span>Continue to Hosted Payment</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : (
                          <p className="mt-3 font-mono-tech text-[12px] text-[#FF8787]">
                            Blocked redirect: gateway returned an invalid URL protocol.
                          </p>
                        )}
                      </div>
                    )}

                    {gatewayResult?.status === 'error' && (
                      <div
                        role="alert"
                        data-testid="checkout-gateway-error"
                        className="mt-6 flex items-start gap-3 border border-[#FF6B6B]/45 bg-[#FF6B6B]/10 p-5 text-[14px]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-medium text-[#F3F4F6]">
                            Unable to initiate hosted checkout session
                          </p>
                          <p className="mt-1 text-[13.5px] text-[#F3F4F6]/72">
                            {gatewayResult.message}
                          </p>
                        </div>
                      </div>
                    )}
                  </section>
                </div>
              )}
            </div>

            {/* Persistent Right 4 Columns: Locked Order Summary */}
            <aside
              aria-label="Locked order summary"
              className="border border-[#F3F4F6]/12 bg-[#0E1015] p-6 md:p-8 lg:sticky lg:top-28 lg:col-span-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="alpha-index-label text-[#F3F4F6]/44">Locked Cart Summary</p>
                <button
                  type="button"
                  onClick={nav.onNavigateCart}
                  className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#26C6DA] transition-colors hover:text-[#F3F4F6]"
                >
                  Edit Cart
                </button>
              </div>

              <ul className="mt-5 divide-y divide-[#F3F4F6]/10 border-t border-[#F3F4F6]/10">
                {resolvedLines.map(({ line, product }) => {
                  const swatch = FINISH_SWATCHES[line.finish];
                  return (
                    <li
                      key={line.key}
                      className="flex items-start justify-between gap-3 py-3.5 text-[13.5px]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#F3F4F6]">{product.name}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#F3F4F6]/48">
                          <span
                            className="h-2 w-2 rounded-full border border-[#F3F4F6]/30"
                            style={{ backgroundColor: swatch?.chassisHex ?? '#4263FF' }}
                            aria-hidden="true"
                          />
                          <span>{swatch?.name ?? line.finish}</span>
                          <span>× {line.quantity}</span>
                        </p>
                      </div>
                      <span className="shrink-0 font-mono-tech text-[13px] tabular-nums text-[#F3F4F6]">
                        {formatUsd(product.price * line.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <dl className="mt-2 space-y-3 border-y border-[#F3F4F6]/12 py-5 text-[14px]">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#F3F4F6]/62">Total Units</dt>
                  <dd className="font-mono-tech text-[13px] tabular-nums text-[#F3F4F6]">
                    {totalUnits}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#F3F4F6]/62">Merchandise Subtotal</dt>
                  <dd
                    data-testid="checkout-summary-subtotal"
                    className="font-sans-brand text-[22px] font-semibold tracking-[-0.02em] tabular-nums text-[#F3F4F6]"
                  >
                    {formatUsd(subtotal)}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-[#F3F4F6]/62">Shipping &amp; Taxes</dt>
                  <dd className="text-right font-mono-tech text-[10.5px] leading-[1.45] uppercase tracking-[0.08em] text-[#F3F4F6]/50">
                    Calculated when payment gateway is connected
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-start gap-3 text-[12.5px] leading-[1.55] text-[#F3F4F6]/50">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#26C6DA]"
                  aria-hidden="true"
                />
                <p>
                  Zero card inputs are collected in browser memory. Final settlement occurs only
                  through a verified hosted checkout provider.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>

      <GlobalFooter nav={nav} />
    </main>
  );
}
