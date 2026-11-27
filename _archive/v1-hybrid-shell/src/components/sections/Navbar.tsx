import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Scale,
  Volume2,
  VolumeX,
  Box,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { STATIONS, StationId } from '../../world/journey';

interface NavbarProps {
  station: StationId;
  soundEnabled: boolean;
  soundVolume: number;
  onChangeVolume: (val: number) => void;
  onToggleSound: () => void;
  isFallback2D: boolean;
  onToggleFallback: () => void;
  wishlistCount: number;
  onOpenWishlist: () => void;
  compareCount: number;
  onOpenCompare: () => void;
  onNavigateStation: (id: StationId) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  station,
  soundEnabled,
  soundVolume,
  onChangeVolume,
  onToggleSound,
  isFallback2D,
  onToggleFallback,
  wishlistCount,
  onOpenWishlist,
  compareCount,
  onOpenCompare,
  onNavigateStation,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navExpanded, setNavExpanded] = useState(false);
  const isExploring = station !== 'silence';

  return (
    <>
      <header
        onMouseEnter={() => setNavExpanded(true)}
        onMouseLeave={() => setNavExpanded(false)}
        className={`fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 lg:px-10 transition-all duration-500 pointer-events-none ${
          isExploring ? 'py-2.5' : 'py-4'
        }`}
      >
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
          {/* Minimal Floating Brand Mark */}
          <button
            type="button"
            onClick={() => onNavigateStation('silence')}
            className={`pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              isExploring
                ? 'bg-[#0b0e13]/45 backdrop-blur-md border border-[#f1ece2]/8 opacity-65 hover:opacity-100'
                : 'bg-transparent opacity-100'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#f2a33a]" />
            <span className="font-display font-bold tracking-[-0.03em] text-sm sm:text-base text-[#f1ece2]">
              ALPHA
            </span>
          </button>

          {/* On-Demand Translucent Station Capsule (Compacts to active chapter while exploring 3D scenes; expands on hover/focus) */}
          <nav
            aria-label="World Stations"
            onFocus={() => setNavExpanded(true)}
            className={`pointer-events-auto hidden lg:flex items-center gap-0.5 px-1.5 py-1 rounded-full transition-all duration-300 relative isolate shrink-0 ${
              isExploring && !navExpanded
                ? 'bg-[#0b0e13]/42 backdrop-blur-md border border-[#f1ece2]/10 opacity-55 hover:opacity-100'
                : 'glass-panel opacity-100'
            }`}
          >
            {STATIONS.map((st) => {
              const active = station === st.id;
              const collapsed = isExploring && !navExpanded && !active;
              return (
                <button
                  key={st.id}
                  type="button"
                  data-testid={`nav-station-${st.id}`}
                  onClick={() => onNavigateStation(st.id)}
                  className={`relative rounded-full mono-label text-[10px] whitespace-nowrap transition-all duration-300 cursor-pointer overflow-hidden ${
                    collapsed
                      ? 'max-w-0 opacity-0 px-0 py-1 pointer-events-none'
                      : active
                      ? 'max-w-[120px] opacity-100 px-3 py-1 bg-[#f1ece2]/14 text-[#f1ece2] font-medium'
                      : 'max-w-[120px] opacity-100 px-2.5 py-1 bg-transparent text-[#f1ece2]/65 hover:text-[#f1ece2]'
                  }`}
                >
                  <span>{st.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Unobtrusive Translucent Right Utility Cluster */}
          <div
            className={`pointer-events-auto flex items-center gap-1.5 px-1.5 py-1 rounded-full transition-all duration-300 ${
              isExploring
                ? 'bg-[#0b0e13]/42 backdrop-blur-md border border-[#f1ece2]/10 opacity-65 hover:opacity-100 focus-within:opacity-100'
                : ''
            }`}
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                aria-label={
                  soundEnabled
                    ? 'Mute Acoustic Engine'
                    : 'Enable Acoustic Engine'
                }
                data-testid="nav-sound-btn"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  soundEnabled
                    ? 'bg-[#f2a33a]/20 text-[#f2a33a]'
                    : 'text-[#f1ece2]/70 hover:text-[#f1ece2]'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
              </button>

              {soundEnabled && (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={soundVolume}
                  onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                  aria-label="Soundtrack Volume"
                  data-testid="nav-volume-slider"
                  className="hidden sm:block w-12 studio-slider accent-[#f2a33a]"
                />
              )}
            </div>

            <button
              type="button"
              onClick={onToggleFallback}
              aria-label="Toggle 2D Schematic View"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                isFallback2D
                  ? 'bg-[#4a7cf0]/25 text-[#4a7cf0]'
                  : 'text-[#f1ece2]/70 hover:text-[#f1ece2]'
              }`}
            >
              {isFallback2D ? (
                <Box className="w-3.5 h-3.5" />
              ) : (
                <Layers className="w-3.5 h-3.5" />
              )}
            </button>

            {compareCount > 0 && (
              <button
                type="button"
                data-testid="nav-compare-btn"
                onClick={onOpenCompare}
                aria-label="Open Product Comparison"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full mono-label text-[10px] text-[#f2a33a] cursor-pointer"
              >
                <Scale className="w-3 h-3" />
                <span>{compareCount}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="nav-wishlist-btn"
              onClick={onOpenWishlist}
              aria-label="Open Saved Systems"
              className="relative inline-flex items-center gap-1 px-2 py-1 rounded-full text-[#f1ece2]/75 hover:text-[#f1ece2] cursor-pointer"
            >
              <Heart className="w-3 h-3" />
              <span
                data-testid="wishlist-count"
                className="mono-label text-[10px]"
              >
                {wishlistCount}
              </span>
            </button>

            <button
              type="button"
              data-testid="nav-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Station Menu"
              className="lg:hidden p-1.5 rounded-full text-[#f1ece2]/80 hover:text-[#f1ece2] cursor-pointer"
            >
              <Menu className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Station Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0b0e13]/96 flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between">
              <span className="mono-label text-[#f2a33a]">ALPHA STUDIO</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close Menu"
                className="p-2 rounded-full border border-[#f1ece2]/20 text-[#f1ece2]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {STATIONS.map((st) => {
                const active = station === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigateStation(st.id);
                    }}
                    className={`flex items-baseline justify-between py-3 border-b border-[#f1ece2]/10 text-left ${
                      active ? 'text-[#f2a33a]' : 'text-[#f1ece2]'
                    }`}
                  >
                    <span className="display-l text-3xl">{st.label}</span>
                    <span className="mono-label text-xs opacity-50">
                      {st.code}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mono-label text-[#f1ece2]/45 text-[10px]">
              SCROLL OR SELECT A STATION TO TRAVEL THE RESONANCE WORLD
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
