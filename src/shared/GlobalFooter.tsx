import { ArrowUpRight } from 'lucide-react';
import { CATALOG_PRODUCTS } from '../catalog/products';
import { FinishId } from '../catalog/products';

export interface SiteNavigationHandlers {
  onNavigateHome: (stopIndex?: number) => void;
  onNavigateCollections: (category?: string) => void;
  onNavigateDiscover: (category?: string, query?: string) => void;
  onNavigateProduct: (productId: string) => void;
  onNavigateStudio: (productId?: string, finish?: FinishId) => void;
  onNavigateEngineering: (section?: string) => void;
  onNavigateOurWorld: (section?: string) => void;
  onNavigateCart: () => void;
  onNavigateCheckout: () => void;
  onNavigateOrders: () => void;
  onNavigateSupport: (section?: string, productId?: string) => void;
  onNavigatePrivacy: () => void;
  onNavigateTerms: () => void;
  onOpenSearch?: () => void;
}

interface GlobalFooterProps {
  nav: SiteNavigationHandlers;
}

export function GlobalFooter({ nav }: GlobalFooterProps) {
  return (
    <footer
      data-testid="global-footer"
      aria-label="ALPHA Global Footer"
      className="border-t border-[#F3F4F6]/12 bg-[#08090C] text-[#F3F4F6]"
    >
      <div className="mx-auto max-w-[1620px] px-6 py-16 md:px-12 md:py-24 lg:px-14">
        {/* Top Editorial Brand Anchor */}
        <div className="grid grid-cols-1 gap-12 border-b border-[#F3F4F6]/10 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => nav.onNavigateHome()}
              className="inline-flex items-center gap-3 font-sans-brand text-[15px] font-semibold tracking-[0.28em] text-[#F3F4F6]"
            >
              <span className="h-[1px] w-5 bg-[#F3F4F6]/70" aria-hidden="true" />
              <span>ALPHA</span>
            </button>
            <p className="font-editorial mt-5 text-[34px] leading-[1.02] tracking-[-0.02em] text-[#F3F4F6] md:text-[44px]">
              HEAR THE <span className="italic">UNSEEN.</span>
            </p>
            <p className="mt-4 max-w-[40ch] text-[14.5px] leading-[1.65] text-[#F3F4F6]/54">
              Future-facing audio instruments engineered for acoustic clarity, material honesty, and
              spatial permanence.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => nav.onNavigateCollections()}
                className="alpha-btn-monolith px-5 py-2.5 text-[13px]"
              >
                <span>Circular Spatial Gallery</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => nav.onNavigateStudio()}
                className="alpha-btn-hairline px-5 py-2.5 text-[13px]"
              >
                <span>ALPHA Studio</span>
              </button>
            </div>
          </div>

          {/* Structured Directory Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-7">
            <div>
              <h2 className="alpha-index-label text-[#F3F4F6]/44">Instruments</h2>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#F3F4F6]/70">
                {CATALOG_PRODUCTS.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => nav.onNavigateProduct(p.id)}
                      className="text-left transition-colors hover:text-[#F3F4F6]"
                    >
                      {p.shortTitle}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="alpha-index-label text-[#F3F4F6]/44">Explore</h2>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#F3F4F6]/70">
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateCollections()}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    3D Collections Orbit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateDiscover()}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Product Discovery
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateStudio()}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    ALPHA Studio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateEngineering()}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Engineering
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateOurWorld()}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Our World
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="alpha-index-label text-[#F3F4F6]/44">Commerce</h2>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#F3F4F6]/70">
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateCart()}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Cart
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateCheckout()}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Checkout
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateOrders()}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Orders
                  </button>
                </li>
                {nav.onOpenSearch && (
                  <li>
                    <button
                      type="button"
                      onClick={nav.onOpenSearch}
                      className="transition-colors hover:text-[#F3F4F6]"
                    >
                      Search Index
                    </button>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h2 className="alpha-index-label text-[#F3F4F6]/44">Support</h2>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#F3F4F6]/70">
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateSupport('help')}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Product Help
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateSupport('faq')}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    FAQ
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateSupport('contact')}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Contact
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateSupport('warranty')}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Warranty Info
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Accessibility Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/44 sm:flex-row sm:items-center">
          <p>ALPHA Audio Architecture — Eight Verified Instruments</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              data-testid="footer-privacy-link"
              onClick={nav.onNavigatePrivacy}
              className="transition-colors hover:text-[#F3F4F6]"
            >
              Privacy
            </button>
            <button
              type="button"
              data-testid="footer-terms-link"
              onClick={nav.onNavigateTerms}
              className="transition-colors hover:text-[#F3F4F6]"
            >
              Terms &amp; Accessibility
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
