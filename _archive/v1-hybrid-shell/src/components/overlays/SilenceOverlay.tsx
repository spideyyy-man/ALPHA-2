import React from 'react';
import { MagneticButton } from '../ui/MagneticButton';
import { KineticText } from '../ui/KineticText';

interface SilenceOverlayProps {
  mode: 'immersive' | 'flow';
  onOpenIndex: () => void;
  onExploreFlagship: () => void;
}

export const SilenceOverlay: React.FC<SilenceOverlayProps> = ({
  mode,
  onOpenIndex,
  onExploreFlagship,
}) => {
  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-end md:justify-between px-5 sm:px-10 lg:px-16 pt-24 pb-9 md:pb-12 pointer-events-none'
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-16 pt-28 pb-16';

  return (
    <section data-overlay="silence" className={wrapperClass}>
      {/* Mobile bottom scrim keeping upper speaker crystal clear */}
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[44vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/88 to-transparent pointer-events-none -z-10"
        />
      )}

      {/* Top Architectural Margin Metadata (Desktop only, balances negative space cleanly) */}
      <div className="hidden md:flex items-center justify-between pointer-events-none">
        <div className="mono-label text-[10px] text-[#f2a33a]/90 tracking-[0.2em]">
          ALPHA · ARCHITECTURAL ACOUSTICS
        </div>
        <div className="mono-label text-[10px] text-[#f1ece2]/55 tracking-[0.18em]">
          MONOLITH 01 · GRADE-5 BILLET ALUMINUM
        </div>
      </div>

      {/* Bottom Balanced Editorial Composition Framing Centered Monolith 01 */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-md space-y-3.5 pointer-events-auto">
          <div className="md:hidden mono-label text-[10px] text-[#f2a33a]">
            ALPHA · ARCHITECTURAL ACOUSTICS
          </div>

          <h1 className="text-[#f1ece2]">
            <KineticText
              text="Sound begins"
              mode="restraint"
              as="span"
              className="block display-xl"
              scrollControlled
            />
            <KineticText
              text="in silence."
              mode="restraint"
              as="span"
              className="block serif-accent text-[clamp(2.15rem,4.4vw,3.95rem)] leading-[0.98] text-[#f2a33a] mt-1"
              scrollControlled
            />
          </h1>

          <p className="body text-[#f1ece2]/76 max-w-xs sm:max-w-sm">
            Machined metal shaped for stillness—engineered to disappear into pure
            spatial weight.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <MagneticButton
              variant="primary"
              showArrow
              onClick={onExploreFlagship}
              data-testid="silence-enter-btn"
            >
              Meet Monolith 01
            </MagneticButton>

            <MagneticButton
              variant="ghost"
              onClick={onOpenIndex}
              data-testid="silence-shop-btn"
            >
              All 8 Systems
            </MagneticButton>
          </div>
        </div>

      </div>
    </section>
  );
};
