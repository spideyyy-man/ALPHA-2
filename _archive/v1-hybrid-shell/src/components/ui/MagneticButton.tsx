import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  showArrow?: boolean;
  fillColor?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  variant = 'primary',
  showArrow = false,
  fillColor,
  className = '',
  style,
  ...props
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 80) {
      rawX.set(dx * 0.22);
      rawY.set(dy * 0.22);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  const variantClasses =
    variant === 'primary'
      ? 'bg-[#f1ece2] text-[#0b0e13] hover:text-[#0b0e13] border border-[#f1ece2]'
      : variant === 'secondary'
      ? 'bg-[#121722]/85 text-[#f1ece2] border border-[#f1ece2]/25 hover:border-[#f2a33a] hover:text-[#0b0e13]'
      : 'bg-transparent text-[#f1ece2] border border-[#f1ece2]/20 hover:border-[#f1ece2]/60 hover:text-[#0b0e13]';

  const resolvedFill =
    fillColor ?? (variant === 'primary' ? '#f2a33a' : '#f1ece2');

  return (
    <motion.button
      ref={ref}
      style={{
        x,
        y,
        ['--btn-fill-color' as string]: resolvedFill,
        ...style,
      }}
      whileTap={{ scale: 0.97 }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`btn-fill pointer-events-auto inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-full mono-label font-medium transition-colors duration-300 cursor-pointer ${variantClasses} ${className}`}
      {...(props as Record<string, unknown>)}
    >
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
        {showArrow && (
          <ArrowRight
            className={`w-3.5 h-3.5 transition-transform duration-300 ${
              hovered ? 'translate-x-1' : 'translate-x-0'
            }`}
          />
        )}
      </span>
    </motion.button>
  );
};
