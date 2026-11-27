import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ProductItem, MaterialFinish } from '../../types';
import { ALPHA_PRODUCTS, FINISH_CONFIGS } from '../../data/productData';
import {
  X,
  Trash2,
  Heart,
  Scale,
  Sliders,
  Compass,
} from 'lucide-react';

interface CommerceOverlaysProps {
  inspectedProduct: ProductItem | null;
  onCloseInspect: () => void;
  onSync3DStage: (product: ProductItem, finish: MaterialFinish) => void;
  onConfigureInStudio: (product: ProductItem, finish: MaterialFinish) => void;
  onLocateInWorld: (index: number) => void;

  wishlistIds: string[];
  isWishlistOpen: boolean;
  onCloseWishlist: () => void;
  onToggleWishlist: (productId: string) => void;

  compareIds: string[];
  isCompareOpen: boolean;
  onCloseCompare: () => void;
  onToggleCompare: (productId: string) => void;
}

export const CommerceOverlays: React.FC<CommerceOverlaysProps> = ({
  inspectedProduct,
  onCloseInspect,
  onSync3DStage,
  onConfigureInStudio,
  onLocateInWorld,
  wishlistIds,
  isWishlistOpen,
  onCloseWishlist,
  onToggleWishlist,
  compareIds,
  isCompareOpen,
  onCloseCompare,
  onToggleCompare,
}) => {
  const [modalFinish, setModalFinish] = useState<MaterialFinish>('carbon');

  useEffect(() => {
    if (inspectedProduct) {
      setModalFinish(inspectedProduct.defaultFinish);
    }
  }, [inspectedProduct]);

  useEffect(() => {
    if (!inspectedProduct && !isCompareOpen && !isWishlistOpen) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (inspectedProduct) onCloseInspect();
      else if (isCompareOpen) onCloseCompare();
      else if (isWishlistOpen) onCloseWishlist();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    inspectedProduct,
    isCompareOpen,
    isWishlistOpen,
    onCloseInspect,
    onCloseCompare,
    onCloseWishlist,
  ]);

  const recommendedAccessory = inspectedProduct?.compatibleAccessoryIds[0]
    ? ALPHA_PRODUCTS.find(
        (p) => p.id === inspectedProduct.compatibleAccessoryIds[0]
      ) ?? null
    : null;

  const comparedProducts = ALPHA_PRODUCTS.filter((p) =>
    compareIds.includes(p.id)
  );
  const wishlistedProducts = ALPHA_PRODUCTS.filter((p) =>
    wishlistIds.includes(p.id)
  );

  return (
    <>
      {/* ========================================================= */}
      {/* 1. PRODUCT SPECIFICATION & STUDIO SYNC MODAL              */}
      {/* ========================================================= */}
      <AnimatePresence>
        {inspectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto pointer-events-auto"
            onClick={onCloseInspect}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={inspectedProduct.name}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25 }}
              data-testid="product-detail-modal"
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="studio-panel rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-white/15 space-y-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#f2a33a]">
                    {inspectedProduct.categoryLabel} // SKU:{' '}
                    {inspectedProduct.sku}
                  </span>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#f1ece2] mt-1">
                    {inspectedProduct.name}
                  </h2>
                  <p className="text-sm text-[#b8b2a6] mt-1">
                    {inspectedProduct.tagline}
                  </p>
                </div>
                <button
                  onClick={onCloseInspect}
                  data-testid="close-detail-modal"
                  aria-label="Close product details"
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-[#f1ece2] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-5 space-y-4">
                  <div className="relative h-56 rounded-xl overflow-hidden border border-white/10">
                    <img
                      src={inspectedProduct.image}
                      alt={inspectedProduct.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-black/75 text-[10px] font-mono text-[#ff8a4c]">
                      3D STAGE SYNCED TO{' '}
                      {inspectedProduct.formFactor.toUpperCase()}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#a39e93] block mb-2">
                      SELECT FINISH (SYNCS STUDIO STAGE)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {inspectedProduct.availableFinishes.map((fId) => {
                        const fObj = FINISH_CONFIGS.find((f) => f.id === fId);
                        if (!fObj) return null;
                        const active = modalFinish === fId;
                        return (
                          <button
                            key={fId}
                            onClick={() => {
                              setModalFinish(fId);
                              onSync3DStage(inspectedProduct, fId);
                            }}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-2 cursor-pointer ${
                              active
                                ? 'border-[#f2a33a] bg-[#f2a33a]/20 text-white'
                                : 'border-white/10 bg-white/[0.03] text-[#a39e93]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-white/30"
                              style={{ backgroundColor: fObj.primaryColor }}
                            />
                            <span>{fObj.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-2xl font-display font-bold text-[#f1ece2]">
                        ${inspectedProduct.price}
                      </div>
                      <div className="text-[10px] font-mono text-[#f1ece2]/50">
                        Verified MSRP · {inspectedProduct.weight}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onConfigureInStudio(inspectedProduct, modalFinish);
                        onCloseInspect();
                      }}
                      data-testid="modal-open-studio"
                      className="px-4 py-3 rounded-xl bg-[#f1ece2] hover:bg-[#f2a33a] text-[#0b0e13] text-xs font-mono font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Sliders className="w-4 h-4" />
                      <span>STUDIO</span>
                    </button>
                  </div>
                </div>

                <div className="md:col-span-7 space-y-5">
                  <p className="text-xs sm:text-sm text-[#f1ece2]/85 leading-relaxed">
                    {inspectedProduct.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        POWER OUTPUT
                      </span>
                      <span className="font-semibold text-[#f1ece2]">
                        {inspectedProduct.powerOutput}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        FREQUENCY RESPONSE
                      </span>
                      <span className="font-semibold text-[#f1ece2]">
                        {inspectedProduct.frequencyResponse}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        BATTERY / POWER
                      </span>
                      <span className="font-semibold text-[#f1ece2]">
                        {inspectedProduct.batteryLife}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        WEATHER RATING
                      </span>
                      <span className="font-semibold text-[#f2a33a]">
                        {inspectedProduct.waterproofRating}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        DIMENSIONS
                      </span>
                      <span className="font-mono text-[#f1ece2]">
                        {inspectedProduct.dimensions}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        WEIGHT
                      </span>
                      <span className="font-mono text-[#f1ece2]">
                        {inspectedProduct.weight}
                      </span>
                    </div>
                  </div>

                  {recommendedAccessory && (
                    <div className="p-3.5 rounded-xl bg-[#f2a33a]/10 border border-[#f2a33a]/30 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#f2a33a] block">
                          RECOMMENDED PAIRING
                        </span>
                        <span className="text-xs font-semibold text-[#f1ece2]">
                          {`${recommendedAccessory.name} ($${recommendedAccessory.price})`}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          const accIdx = ALPHA_PRODUCTS.findIndex(
                            (p) => p.id === recommendedAccessory.id
                          );
                          onCloseInspect();
                          if (accIdx >= 0) onLocateInWorld(accIdx);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#f2a33a] text-black text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>VIEW IN 3D</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 2. SIDE-BY-SIDE PRODUCT COMPARISON MODAL                  */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isCompareOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto pointer-events-auto"
            onClick={onCloseCompare}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Acoustic System Comparison"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              data-testid="compare-modal"
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="studio-panel rounded-2xl max-w-5xl w-full max-h-[88vh] overflow-y-auto p-6 border border-white/15 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Scale className="w-5 h-5 text-[#f2a33a]" />
                  <h2 className="font-display text-2xl font-bold text-[#f1ece2]">
                    Acoustic System Comparison ({comparedProducts.length})
                  </h2>
                </div>
                <button
                  onClick={onCloseCompare}
                  data-testid="close-compare-modal"
                  aria-label="Close comparison modal"
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-[#f1ece2] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {comparedProducts.length === 0 ? (
                <p className="text-sm text-[#a39e93] py-8 text-center">
                  Select up to 3 speakers in Sound Plaza or the Index to compare
                  specs side-by-side.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {comparedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-[#ff8a4c]">
                            {p.categoryLabel}
                          </span>
                          <button
                            onClick={() => onToggleCompare(p.id)}
                            className="text-[10px] font-mono text-[#a39e93] hover:text-white cursor-pointer"
                          >
                            REMOVE
                          </button>
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#f1ece2]">
                          {p.name}
                        </h3>
                        <div className="text-xl font-display font-bold text-[#f2a33a]">
                          ${p.price}
                        </div>

                        <dl className="space-y-1.5 text-xs pt-2 border-t border-white/10">
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              OUTPUT POWER
                            </dt>
                            <dd className="text-[#f1ece2] font-medium">
                              {p.powerOutput}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              FREQUENCY RANGE
                            </dt>
                            <dd className="text-[#f1ece2] font-medium">
                              {p.frequencyResponse}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              BATTERY / POWER
                            </dt>
                            <dd className="text-[#f1ece2] font-medium">
                              {p.batteryLife}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              WEATHER RATING
                            </dt>
                            <dd className="text-[#f2a33a] font-medium">
                              {p.waterproofRating}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              DIMENSIONS & WEIGHT
                            </dt>
                            <dd className="text-[#f1ece2] font-mono text-[11px]">
                              {p.dimensions} · {p.weight}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <button
                        onClick={() => {
                          onConfigureInStudio(p, p.defaultFinish);
                          onCloseCompare();
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#f1ece2] hover:bg-[#f2a33a] text-[#0b0e13] text-xs font-mono font-semibold transition-colors cursor-pointer"
                      >
                        CONFIGURE IN STUDIO
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 3. SAVED SYSTEMS (WISHLIST) DRAWER                        */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isWishlistOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end pointer-events-auto"
            onClick={onCloseWishlist}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Saved Systems"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              data-testid="wishlist-drawer"
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="studio-panel w-full max-w-md h-full p-6 flex flex-col justify-between border-l border-white/15 overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-[#f2a33a] fill-[#f2a33a]" />
                    <h2 className="font-display text-lg font-bold text-[#f1ece2]">
                      Saved Systems ({wishlistedProducts.length})
                    </h2>
                  </div>
                  <button
                    onClick={onCloseWishlist}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#f1ece2] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {wishlistedProducts.length === 0 ? (
                  <p className="text-xs text-[#a39e93] py-12 text-center">
                    No saved speakers yet. Tap the heart icon in Sound Plaza or
                    the Directory to bookmark systems for Studio comparison.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {wishlistedProducts.map((p) => {
                      const idx = ALPHA_PRODUCTS.findIndex(
                        (item) => item.id === p.id
                      );
                      return (
                        <div
                          key={p.id}
                          className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-display text-sm font-bold text-[#f1ece2]">
                              {p.name}
                            </div>
                            <div className="text-xs font-mono text-[#f2a33a]">
                              ${p.price} · {p.categoryLabel}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                onCloseWishlist();
                                if (idx >= 0) onLocateInWorld(idx);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#f1ece2] hover:bg-[#f2a33a] text-[#0b0e13] text-[10px] font-mono font-semibold cursor-pointer"
                            >
                              INSPECT 3D
                            </button>
                            <button
                              onClick={() => onToggleWishlist(p.id)}
                              className="p-1.5 rounded-lg bg-white/5 text-[#a39e93] hover:text-white cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
