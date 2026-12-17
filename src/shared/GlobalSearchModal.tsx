import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { buildSiteSearchIndex, PRODUCT_FAMILIES, SearchIndexItem } from '../catalog/siteIndex';
import { ALPHA_MOTION_CURVES } from '../motion/eases';
import { pauseSmoothScroll, resumeSmoothScroll } from '../motion/motionEngine';
import { SiteNavigationHandlers } from './GlobalFooter';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  nav: SiteNavigationHandlers;
}

const KIND_LABELS: Record<SearchIndexItem['kind'], string> = {
  product: 'Product',
  family: 'Collection',
  engineering: 'Engineering',
  world: 'Our World',
  support: 'Support',
  page: 'Destination',
};

export function GlobalSearchModal({ isOpen, onClose, nav }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo(() => buildSiteSearchIndex(), []);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return index
      .filter((item) => tokens.every((tok) => item.keywords.includes(tok)))
      .slice(0, 12);
  }, [index, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    pauseSmoothScroll();
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      window.clearTimeout(timer);
      resumeSmoothScroll();
    };
  }, [isOpen]);

  const executeSelection = (item: SearchIndexItem) => {
    onClose();
    setQuery('');
    const t = item.routeTarget;
    switch (t.type) {
      case 'product':
        nav.onNavigateProduct(t.productId);
        break;
      case 'collections':
        nav.onNavigateCollections(t.category);
        break;
      case 'discover':
        nav.onNavigateDiscover(t.category);
        break;
      case 'studio':
        nav.onNavigateStudio(t.productId);
        break;
      case 'engineering':
        nav.onNavigateEngineering(t.section);
        break;
      case 'our-world':
        nav.onNavigateOurWorld(t.section);
        break;
      case 'support':
        nav.onNavigateSupport(t.section, t.productId);
        break;
      case 'cart':
        nav.onNavigateCart();
        break;
      case 'checkout':
        nav.onNavigateCheckout();
        break;
      case 'orders':
        nav.onNavigateOrders();
        break;
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown' && results.length > 0) {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % results.length);
      } else if (e.key === 'ArrowUp' && results.length > 0) {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + results.length) % results.length);
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        executeSelection(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, isOpen, onClose, results]);

  const trimmed = query.trim();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          data-testid="global-search-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Search ALPHA"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: ALPHA_MOTION_CURVES.editorial }}
          className="fixed inset-0 z-[75] flex items-start justify-center bg-[#050608]/88 px-4 pt-16 backdrop-blur-lg sm:pt-24"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.26, ease: ALPHA_MOTION_CURVES.editorial }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden border border-[#F3F4F6]/16 bg-[#0E1015] text-[#F3F4F6] shadow-[0_32px_96px_rgba(0,0,0,0.78)] rounded-[2px]"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 border-b border-[#F3F4F6]/12 px-5 py-4">
              <Search className="h-4 w-4 shrink-0 text-[#F3F4F6]/48" />
              <input
                ref={inputRef}
                type="text"
                role="searchbox"
                data-testid="global-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search instruments, specs, finishes, engineering, or FAQ..."
                aria-label="Search ALPHA catalogue and editorial content"
                className="w-full bg-transparent text-[15.5px] text-[#F3F4F6] placeholder:text-[#F3F4F6]/38 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/48 hover:text-[#F3F4F6]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                data-testid="close-search-btn"
                onClick={onClose}
                aria-label="Close search"
                className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#F3F4F6]/14 text-[#F3F4F6]/62 hover:border-[#F3F4F6] hover:text-[#F3F4F6]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Results / Empty / No-Results */}
            <div className="max-h-[64vh] overflow-y-auto p-5">
              {!trimmed ? (
                <div className="space-y-6">
                  <div>
                    <p className="alpha-index-label text-[#F3F4F6]/44">Product Families</p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {PRODUCT_FAMILIES.filter((f) => f.id !== 'all').map((fam) => (
                        <button
                          key={fam.id}
                          type="button"
                          onClick={() => {
                            onClose();
                            nav.onNavigateDiscover(fam.id);
                          }}
                          className="flex items-center justify-between border border-[#F3F4F6]/10 bg-[#151821]/70 px-4 py-3 text-left transition-colors hover:border-[#F3F4F6]/32"
                        >
                          <div>
                            <p className="text-[14px] font-medium text-[#F3F4F6]">{fam.label}</p>
                            <p className="font-mono-tech text-[10.5px] text-[#F3F4F6]/46">
                              {fam.productIds.length} verified{' '}
                              {fam.productIds.length === 1 ? 'object' : 'objects'}
                            </p>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#F3F4F6]/48" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#F3F4F6]/10 pt-5">
                    <p className="alpha-index-label text-[#F3F4F6]/44">Direct Destinations</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {[
                        { label: '3D Spatial Gallery', act: () => nav.onNavigateCollections() },
                        { label: 'ALPHA Studio', act: () => nav.onNavigateStudio() },
                        { label: 'Engineering', act: () => nav.onNavigateEngineering() },
                        { label: 'Our World', act: () => nav.onNavigateOurWorld() },
                        { label: 'Support & FAQ', act: () => nav.onNavigateSupport() },
                      ].map((link) => (
                        <button
                          key={link.label}
                          type="button"
                          onClick={() => {
                            onClose();
                            link.act();
                          }}
                          className="alpha-btn-hairline px-3.5 py-2 text-[12.5px]"
                        >
                          {link.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : results.length === 0 ? (
                <div data-testid="search-no-results" className="py-10 text-center">
                  <p className="text-[16px] font-medium text-[#F3F4F6]">
                    No verified results for &ldquo;{trimmed}&rdquo;
                  </p>
                  <p className="mt-2 text-[13.5px] text-[#F3F4F6]/52">
                    Try searching by instrument name (Monolith, Arc, Terra, Reference Duo), finish
                    (Obsidian Titanium, Ceramic Frost, Smoked Graphite), or topic (eARC, IP67, Studio).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      nav.onNavigateDiscover();
                    }}
                    className="alpha-btn-hairline mt-5 px-4 py-2 text-[12.5px]"
                  >
                    Browse All Eight Products
                  </button>
                </div>
              ) : (
                <ul data-testid="search-results-list" className="divide-y divide-[#F3F4F6]/10">
                  {results.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => executeSelection(item)}
                          className={`flex w-full items-center gap-4 px-3 py-3.5 text-left transition-colors ${
                            isActive ? 'bg-[#F3F4F6]/8' : 'hover:bg-[#F3F4F6]/5'
                          }`}
                        >
                          {item.image && (
                            <img
                              src={item.image}
                              alt=""
                              className="h-12 w-16 shrink-0 border border-[#F3F4F6]/10 bg-[#08090C] object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#26C6DA]">
                                {KIND_LABELS[item.kind]}
                              </span>
                              {item.meta && (
                                <span className="font-mono-tech text-[10.5px] text-[#F3F4F6]/44">
                                  · {item.meta}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[15px] font-medium text-[#F3F4F6]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 line-clamp-1 text-[13px] text-[#F3F4F6]/54">
                              {item.subtitle}
                            </p>
                          </div>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-[#F3F4F6]/45" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Keyboard Footer Hint */}
            <div className="flex items-center justify-between border-t border-[#F3F4F6]/10 bg-[#08090C]/70 px-5 py-2.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F3F4F6]/40">
              <span>↑↓ Navigate · Enter Open · Esc Close</span>
              <span>Verified ALPHA Index</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
