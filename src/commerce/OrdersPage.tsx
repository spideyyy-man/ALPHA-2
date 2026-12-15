import { useMemo, useRef } from 'react';
import {
  ArrowRight,
  Compass,
  HelpCircle,
  Lock,
  Package,
  Server,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useEditorialMotion } from '../motion/useEditorialMotion';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';
import { getServiceConfigurationStatus } from './commerceGateway';

export interface OrdersPageProps {
  nav: SiteNavigationHandlers;
}

const VERIFIED_ORDER_SCHEMA_FIELDS = [
  {
    index: '01',
    field: 'Order Reference',
    source: 'Server-issued upon settled payment',
    detail:
      'Immutable confirmation code generated exclusively by the commerce backend after payment processor settlement — never synthesized in browser state.',
  },
  {
    index: '02',
    field: 'Configured Products & Finishes',
    source: 'Catalog SKU & finish snapshot',
    detail:
      'Exact ALPHA instrument models, SKUs, anodized or ceramic finish selections, and unit quantities locked at checkout.',
  },
  {
    index: '03',
    field: 'Verified Amount',
    source: 'Payment provider ledger',
    detail:
      'Authorized and settled USD merchandise subtotal, calculated shipping carrier fee, and regional tax total confirmed by the payment gateway.',
  },
  {
    index: '04',
    field: 'Fulfillment Status',
    source: 'Warehouse & carrier webhooks',
    detail:
      'Live assembly, quality inspection, dispatch timestamps, and insured courier tracking milestones synchronized from fulfillment operations.',
  },
] as const;

export function OrdersPage({ nav }: OrdersPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  useEditorialMotion(rootRef);

  const { ordersConfigured, checkoutConfigured } = useMemo(
    () => getServiceConfigurationStatus(),
    []
  );

  return (
    <main
      ref={rootRef}
      data-testid="orders-page"
      className="min-h-screen bg-[#08090C] pt-24 text-[#F3F4F6]"
    >
      <div className="mx-auto max-w-[1620px] px-6 pb-24 pt-8 md:px-12 md:pt-12 lg:px-14">
        {/* Header */}
        <header className="pb-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="fx-hero-item alpha-index-label text-[#26C6DA]">
                03 / Commerce — Order History &amp; Confirmation Architecture
              </p>
              <h1 className="fx-hero-item font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#F3F4F6] md:text-[56px]">
                Order <span className="italic">Records</span>
              </h1>
              <p className="fx-hero-item mt-3 max-w-[58ch] text-[14.5px] leading-[1.65] text-[#F3F4F6]/62">
                Order confirmations and fulfillment histories require authenticated server persistence.
                ALPHA 2.0 does not fabricate order records or display mock confirmation IDs in browser
                storage.
              </p>
            </div>

            <div className="fx-hero-item flex flex-wrap items-center gap-3">
              <span
                data-testid="orders-backend-status"
                className={`inline-flex items-center gap-2 rounded-[2px] border px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] ${
                  ordersConfigured
                    ? 'border-[#C9EF69]/45 bg-[#C9EF69]/10 text-[#C9EF69]'
                    : 'border-[#F3F4F6]/18 bg-[#0E1015] text-[#F3F4F6]/70'
                }`}
              >
                <Server className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {ordersConfigured
                    ? 'Orders API Endpoint Set · Sign-In Required'
                    : 'Orders Backend Not Connected'}
                </span>
              </span>
            </div>
          </div>
          <div aria-hidden="true" className="fx-line-draw mt-8 h-[1px] w-full bg-[#F3F4F6]/12" />
        </header>

        {/* Primary Honest Empty / Unconnected Status Panel */}
        <section
          data-testid="orders-empty-boundary"
          aria-labelledby="orders-status-heading"
          className="fx-hero-item mt-4 border border-[#F3F4F6]/12 bg-[#0E1015] p-8 md:p-12"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-[#26C6DA]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span className="alpha-index-label">Authenticated Backend Boundary</span>
              </div>
              <h2
                id="orders-status-heading"
                className="font-editorial mt-3 text-[32px] leading-[1.06] text-[#F3F4F6] md:text-[42px]"
              >
                No live order records exist to display in this build.
              </h2>
              <p className="mt-4 max-w-[58ch] text-[15px] leading-[1.68] text-[#F3F4F6]/64">
                {ordersConfigured
                  ? 'An order API endpoint is present, but no customer authentication session is active in this client. Sign in through your deployed identity provider to retrieve verified order history.'
                  : 'No customer authentication provider or order backend (VITE_ALPHA_ORDERS_API_URL) is connected in this local build. Consequently, no live order records exist to display and zero placeholder or simulated orders are shown.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  data-testid="orders-goto-cart-btn"
                  onClick={nav.onNavigateCart}
                  className="alpha-btn-monolith px-6 py-3 text-[13.5px]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View Cart</span>
                </button>

                <button
                  type="button"
                  data-testid="orders-goto-checkout-btn"
                  onClick={nav.onNavigateCheckout}
                  className="alpha-btn-hairline px-6 py-3 text-[13.5px]"
                >
                  <span>Checkout Boundary</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="orders-goto-support-btn"
                  onClick={() => nav.onNavigateSupport('help')}
                  className="alpha-btn-hairline px-6 py-3 text-[13.5px]"
                >
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Support</span>
                </button>

                <button
                  type="button"
                  data-testid="orders-goto-discover-btn"
                  onClick={() => nav.onNavigateDiscover()}
                  className="alpha-btn-hairline px-6 py-3 text-[13.5px]"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Discover Instruments</span>
                </button>
              </div>
            </div>

            {/* Live Environment Diagnostic Table */}
            <div className="border border-[#F3F4F6]/12 bg-[#08090C] p-6 lg:col-span-5">
              <p className="alpha-index-label text-[#F3F4F6]/44">Service Boundary Status</p>
              <dl className="mt-4 divide-y divide-[#F3F4F6]/10 font-mono-tech text-[11.5px]">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#F3F4F6]/58">VITE_ALPHA_ORDERS_API_URL</dt>
                  <dd className={ordersConfigured ? 'text-[#C9EF69]' : 'text-[#F3F4F6]/50'}>
                    {ordersConfigured ? 'CONFIGURED' : 'NOT SET'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#F3F4F6]/58">VITE_ALPHA_CHECKOUT_API_URL</dt>
                  <dd className={checkoutConfigured ? 'text-[#C9EF69]' : 'text-[#F3F4F6]/50'}>
                    {checkoutConfigured ? 'CONFIGURED' : 'NOT SET'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#F3F4F6]/58">Customer Auth Session</dt>
                  <dd className="text-[#F3F4F6]/50">NONE</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#F3F4F6]/58">Simulated Orders Policy</dt>
                  <dd className="text-[#26C6DA]">DISABLED</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Verified Order Record Specification (Architecture Reference) */}
        <section
          aria-labelledby="orders-schema-heading"
          className="fx-reveal mt-12 border border-[#F3F4F6]/12 bg-[#0E1015] p-8 md:p-10"
        >
          <div className="flex flex-col justify-between gap-3 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="alpha-index-label text-[#26C6DA]">
                Connected Backend Contract · Schema Preview Only
              </p>
              <h2
                id="orders-schema-heading"
                className="mt-1.5 font-sans-brand text-[24px] font-semibold tracking-[-0.02em] text-[#F3F4F6]"
              >
                Verified Fields Displayed Once Connected
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/48">
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              <span>0 Active Records</span>
            </span>
          </div>
          <div aria-hidden="true" className="fx-line-draw h-[1px] w-full bg-[#F3F4F6]/10" />

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {VERIFIED_ORDER_SCHEMA_FIELDS.map((item) => (
              <article
                key={item.index}
                className="rounded-[2px] border border-[#F3F4F6]/10 bg-[#08090C] p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#26C6DA]">
                    Field {item.index}
                  </span>
                  <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#F3F4F6]/44">
                    {item.source}
                  </span>
                </div>
                <h3 className="mt-3 font-sans-brand text-[18px] font-semibold tracking-[-0.015em] text-[#F3F4F6]">
                  {item.field}
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#F3F4F6]/58">{item.detail}</p>
              </article>
            ))}
          </div>

          <div className="mt-6 flex items-start gap-3 border-t border-[#F3F4F6]/10 pt-5 text-[13px] leading-[1.6] text-[#F3F4F6]/54">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#26C6DA]"
              aria-hidden="true"
            />
            <p>
              Need an official studio quote or purchase invoice before connecting a live payment
              gateway? Assemble your instruments in the cart, proceed to checkout, and export the
              verified JSON configuration summary for direct handoff to ALPHA Concierge via Support.
            </p>
          </div>
        </section>
      </div>

      <GlobalFooter nav={nav} />
    </main>
  );
}
