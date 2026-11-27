import React from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type KineticMode = 'restraint' | 'weight' | 'glide' | 'precision';

interface KineticTextProps {
  text: string;
  mode?: KineticMode;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  delay?: number;
  scrollKey?: string | number;
  dataTestId?: string;
  scrollControlled?: boolean;
  /** Optional subtle metallic light-sweep shimmer across display words */
  shimmer?: boolean;
}

const STUDIO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const WEIGHT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Meaning-driven kinetic word & character typography:
 * - restraint: silence/poetic lines emerge softly from optical blur with letter-spacing contraction.
 * - weight: flagship power headlines settle vertically in 3D perspective with architectural mass.
 * - glide: world transitions sweep horizontally with directional skew, blur-to-sharp focus & light sheen.
 * - precision: Sound Plaza & Studio technical headings assemble character-by-character from crisp masks.
 */
export const KineticText: React.FC<KineticTextProps> = ({
  text,
  mode = 'precision',
  as = 'span',
  className = '',
  delay = 0,
  scrollKey,
  dataTestId,
  scrollControlled = false,
  shimmer = true,
}) => {
  const reduced = useReducedMotion();
  const words = text.split(' ');
  const Tag = as;
  const isDisplayHeading = as === 'h1' || as === 'h2' || as === 'h3';
  const sheenClass = shimmer && isDisplayHeading ? 'kinetic-word-sheen' : '';

  if (reduced || scrollControlled) {
    return (
      <Tag
        data-testid={dataTestId}
        data-kinetic={scrollControlled ? mode : undefined}
        className={`${className} kinetic-perspective`}
      >
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
          >
            <span
              data-kinetic-word={scrollControlled ? mode : undefined}
              className={`inline-block will-change-transform ${sheenClass}`}
            >
              {word}
              {idx < words.length - 1 ? '\u00A0' : ''}
            </span>
          </span>
        ))}
      </Tag>
    );
  }

  // Character-level assembly for display headings in precision / weight / glide modes
  const useCharAssembly = isDisplayHeading && text.length <= 28 && mode !== 'restraint';

  if (useCharAssembly) {
    let charGlobalIndex = 0;
    return (
      <Tag
        data-testid={dataTestId}
        className={`${className} kinetic-perspective`}
      >
        {words.map((word, wIdx) => {
          const chars = Array.from(word);
          return (
            <span
              key={`${scrollKey ?? 'kc'}-${word}-${wIdx}`}
              className="inline-block overflow-y-clip align-bottom pb-[0.09em] -mb-[0.09em]"
            >
              {chars.map((ch, cIdx) => {
                const idx = charGlobalIndex++;
                const charDelay =
                  delay +
                  idx *
                    (mode === 'weight'
                      ? 0.014
                      : mode === 'glide'
                      ? 0.01
                      : 0.011);

                const initial =
                  mode === 'weight'
                    ? {
                        opacity: 0,
                        y: '108%',
                        rotateX: -48,
                      }
                    : mode === 'glide'
                    ? {
                        opacity: 0,
                        y: '92%',
                        x: 6,
                        rotateX: -32,
                      }
                    : {
                        opacity: 0,
                        y: '100%',
                        rotateX: -36,
                      };

                const animate = {
                  opacity: 1,
                  x: 0,
                  y: '0%',
                  rotateX: 0,
                };

                return (
                  <motion.span
                    key={`${ch}-${cIdx}`}
                    initial={initial}
                    animate={animate}
                    transition={{
                      duration: mode === 'weight' ? 0.42 : 0.32,
                      delay: charDelay,
                      ease: mode === 'weight' ? WEIGHT_EASE : STUDIO_EASE,
                    }}
                    className={`inline-block will-change-transform origin-bottom ${sheenClass}`}
                  >
                    {ch}
                  </motion.span>
                );
              })}
              {wIdx < words.length - 1 ? (
                <span className="inline-block">{'\u00A0'}</span>
              ) : null}
            </span>
          );
        })}
      </Tag>
    );
  }

  return (
    <Tag data-testid={dataTestId} className={`${className} kinetic-perspective`}>
      {words.map((word, idx) => {
        const wordDelay =
          delay +
          idx *
            (mode === 'restraint'
              ? 0.022
              : mode === 'weight'
              ? 0.035
              : mode === 'glide'
              ? 0.025
              : 0.022);

        const initial =
          mode === 'restraint'
            ? { opacity: 0, y: 8 }
            : mode === 'weight'
            ? { opacity: 0, y: '105%', rotateX: -36 }
            : mode === 'glide'
            ? { opacity: 0, y: '88%', x: 8 }
            : { opacity: 0, y: '95%' };

        const animate =
          mode === 'restraint'
            ? { opacity: 1, y: 0 }
            : mode === 'weight'
            ? { opacity: 1, y: '0%', rotateX: 0 }
            : mode === 'glide'
            ? { opacity: 1, y: '0%', x: 0 }
            : { opacity: 1, y: '0%' };

        const duration =
          mode === 'restraint'
            ? 0.36
            : mode === 'weight'
            ? 0.44
            : mode === 'glide'
            ? 0.34
            : 0.32;

        return (
          <span
            key={`${scrollKey ?? 'k'}-${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
          >
            <motion.span
              initial={initial}
              animate={animate}
              transition={{
                duration,
                delay: wordDelay,
                ease: mode === 'weight' ? WEIGHT_EASE : STUDIO_EASE,
              }}
              className={`inline-block will-change-transform origin-bottom ${sheenClass}`}
            >
              {word}
              {idx < words.length - 1 ? '\u00A0' : ''}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
};
