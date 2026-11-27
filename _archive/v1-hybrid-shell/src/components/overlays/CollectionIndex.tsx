import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Search,
  Heart,
  Scale,
  Eye,
  Compass,
} from 'lucide-react';
import { ALPHA_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/productData';
import { ProductCategory, ProductItem } from '../../types';

type IndexSortOption = 'featured' | 'price-asc' | 'price-desc';

interface CollectionIndexProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onOpenCompareModal: () => void;
  onInspectProduct: (product: ProductItem) => void;
  onLocateInWorld: (index: number) => void;
}

export const CollectionIndex: React.FC<CollectionIndexProps> = ({
  isOpen,
  onClose,
  wishlistIds,
  onToggleWishlist,
  compareIds,
  onToggleCompare,
  onOpenCompareModal,
  onInspectProduct,
  onLocateInWorld,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory>('all');
  const [sortBy, setSortBy] = useState<IndexSortOption>('featured');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ALPHA_PRODUCTS.filter((p) => {
      const catOk =
        selectedCategory === 'all' || p.category === selectedCategory;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [searchQuery, selectedCategory, sortBy]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0b0e13]/75 backdrop-blur-sm"
          />

          <motion.aside
            data-testid="index-drawer"
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl h-full bg-[#0b0e13] border-l border-[#f1ece2]/12 overflow-y-auto p-5 sm:p-7 flex flex-col gap-5"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#f1ece2]/10 pb-4">
              <div>
                <div className="mono-label text-[10px] text-[#f2a33a]">
                  ALPHA INDEX // ALL HARDWARE
                </div>
                <h2 className="text-2xl font-bold text-[#f1ece2] mt-0.5">
                  Collection Directory
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {compareIds.length >= 2 && (
                  <button
                    type="button"
                    data-testid="open-compare-modal-btn"
                    onClick={onOpenCompareModal}
                    className="px-3 py-1.5 rounded-full bg-[#4a7cf0] text-[#0b0e13] mono-label text-[10px] font-medium cursor-pointer"
                  >
                    Compare ({compareIds.length})
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close Index"
                  onClick={onClose}
                  className="p-2 rounded-full border border-[#f1ece2]/20 text-[#f1ece2] hover:bg-[#f1ece2] hover:text-[#0b0e13] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#f1ece2]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  data-testid="catalog-search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search speakers, soundbars, subs..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#121722] border border-[#f1ece2]/15 text-sm text-[#f1ece2] placeholder:text-[#f1ece2]/40 focus:outline-none focus:border-[#f2a33a]"
                />
              </div>

              <select
                data-testid="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as IndexSortOption)}
                aria-label="Sort products"
                className="px-3.5 py-2.5 rounded-xl bg-[#121722] border border-[#f1ece2]/15 mono-label text-[11px] text-[#f1ece2] focus:outline-none focus:border-[#f2a33a]"
              >
                <option value="featured">Featured Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1.5">
              {PRODUCT_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-testid={`index-filter-${cat.id}`}
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-full mono-label text-[10px] border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#f1ece2] text-[#0b0e13] border-[#f1ece2]'
                        : 'border-[#f1ece2]/15 text-[#f1ece2]/70 hover:text-[#f1ece2]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Product Rows */}
            <div className="space-y-3">
              {filtered.map((product) => {
                const originalIndex = ALPHA_PRODUCTS.findIndex(
                  (p) => p.id === product.id
                );
                const isWish = wishlistIds.includes(product.id);
                const isComp = compareIds.includes(product.id);

                return (
                  <div
                    key={product.id}
                    data-testid={`product-card-${product.id}`}
                    className="studio-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="mono-label text-[10px] text-[#f2a33a]">
                          {product.categoryLabel}
                        </span>
                        <span className="mono-label text-[10px] text-[#f1ece2]/40">
                          {product.shortSpec}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#f1ece2]">
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#f1ece2]/65">
                        {product.tagline}
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2.5">
                      <div className="text-xl font-bold text-[#f1ece2]">
                        ${product.price}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          data-testid={`locate-${product.id}`}
                          onClick={() => onLocateInWorld(originalIndex)}
                          title="Locate in 3D Exhibition"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#f2a33a]/40 text-[#f2a33a] hover:bg-[#f2a33a]/15 mono-label text-[10px] cursor-pointer"
                        >
                          <Compass className="w-3 h-3" />
                          <span>3D</span>
                        </button>

                        <button
                          type="button"
                          data-testid={`inspect-${product.id}`}
                          onClick={() => onInspectProduct(product)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#f1ece2]/20 text-[#f1ece2] hover:border-[#f1ece2] mono-label text-[10px] cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Specs</span>
                        </button>

                        <button
                          type="button"
                          data-testid={`compare-${product.id}`}
                          aria-pressed={isComp}
                          aria-label={`Compare ${product.name}`}
                          onClick={() => onToggleCompare(product.id)}
                          className={`p-1.5 rounded-full border cursor-pointer ${
                            isComp
                              ? 'border-[#4a7cf0] bg-[#4a7cf0]/20 text-[#4a7cf0]'
                              : 'border-[#f1ece2]/15 text-[#f1ece2]/70'
                          }`}
                        >
                          <Scale className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          data-testid={`wishlist-${product.id}`}
                          aria-pressed={isWish}
                          aria-label={`Save ${product.name}`}
                          onClick={() => onToggleWishlist(product.id)}
                          className={`p-1.5 rounded-full border cursor-pointer ${
                            isWish
                              ? 'border-[#f2a33a] bg-[#f2a33a]/20 text-[#f2a33a]'
                              : 'border-[#f1ece2]/15 text-[#f1ece2]/70'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${isWish ? 'fill-current' : ''}`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filtered.length === 0 && (
                <div className="py-12 text-center mono-label text-[#f1ece2]/50">
                  No acoustic systems match your filter.
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
