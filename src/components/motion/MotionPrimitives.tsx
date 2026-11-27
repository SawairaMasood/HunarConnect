import { motion, useReducedMotion } from 'motion/react';
import React, { useEffect, useRef, useState } from 'react';

/**
 * Custom desktop pointer with directional arrow accent and smooth spring/lerp tracking.
 * Strictly disabled on touch devices and when prefers-reduced-motion is enabled.
 */
export const CustomCursor: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<'default' | 'cta' | 'card'>('default');
  const [visible, setVisible] = useState(false);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const pos = useRef({ x: -100, y: -100, targetX: -100, targetY: -100, angle: -45 });

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const dx = e.clientX - pos.current.targetX;
      const dy = e.clientY - pos.current.targetY;
      if (Math.hypot(dx, dy) > 1.5) {
        pos.current.angle = (Math.atan2(dy, dx) * 180) / Math.PI + 45;
      }
      pos.current.targetX = e.clientX;
      pos.current.targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('[data-cursor], a, button');
      const cursorType = interactive?.getAttribute('data-cursor');
      if (cursorType === 'card') {
        setMode('card');
      } else if (cursorType === 'cta' || interactive?.tagName === 'A' || interactive?.tagName === 'BUTTON') {
        setMode('cta');
      } else {
        setMode('default');
      }
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      pos.current.x += (pos.current.targetX - pos.current.x) * 0.22;
      pos.current.y += (pos.current.targetY - pos.current.y) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [prefersReduced]);

  if (!enabled || !visible) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[9999] pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div
        className={`flex items-center justify-center rounded-full transition-all duration-200 ${
          mode === 'cta'
            ? 'w-10 h-10 bg-[#FF705E]/20 border border-[#FF705E] scale-110'
            : mode === 'card'
            ? 'w-11 h-11 bg-[#DCD2F3]/20 border border-[#DCD2F3]'
            : 'w-7 h-7 bg-[#FFCA70]/10 border border-[#FFCA70]/60'
        }`}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="none"
          className={`transition-transform duration-200 ${
            mode === 'cta' ? 'scale-110 text-[#FF705E]' : mode === 'card' ? 'text-[#DCD2F3]' : 'text-[#FFCA70]'
          }`}
        >
          <path
            d="M3 13L13 3M13 3H6.5M13 3V9.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  ariaLabel,
}) => {
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.14;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.14;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      data-cursor="cta"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={prefersReduced ? undefined : { x: offset.x, y: offset.y }}
      whileTap={prefersReduced ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className={className}
    >
      {children}
    </motion.button>
  );
};

export const RevealOnScroll: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.52, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const HeroParallaxLayer: React.FC<{
  children: React.ReactNode;
  depth?: number;
  className?: string;
}> = ({ children, depth = 18, className = '' }) => {
  const prefersReduced = useReducedMotion();
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let rafId = 0;
    const state = { tx: 0, ty: 0, cx: 0, cy: 0 };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      state.tx = nx * depth;
      state.ty = ny * depth;
    };

    const tick = () => {
      state.cx += (state.tx - state.cx) * 0.08;
      state.cy += (state.ty - state.cy) * 0.08;
      if (layerRef.current) {
        layerRef.current.style.transform = `translate3d(${state.cx.toFixed(2)}px, ${state.cy.toFixed(2)}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
    };
  }, [depth, prefersReduced]);

  return (
    <div ref={layerRef} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
};

export const FloatingBackground: React.FC<{
  variant?: 'dark' | 'light' | 'hero' | 'lavender' | 'peach' | 'mint';
}> = ({ variant = 'dark' }) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {variant === 'hero' && (
        <>
          {/* Layered luminous aurora blooms */}
          <div className="absolute -top-32 right-[4%] w-[30rem] h-[30rem] rounded-full bg-[#FF705E]/16 blur-3xl animate-hc-aurora" />
          <div className="absolute top-[18%] right-[22%] w-80 h-80 rounded-full bg-[#FFCA70]/11 blur-3xl animate-hc-float" />
          <div className="absolute top-[42%] -left-28 w-[26rem] h-[26rem] rounded-full bg-[#DCD2F3]/12 blur-3xl animate-hc-float-reverse" />
          <div className="absolute -bottom-24 left-[36%] w-72 h-72 rounded-full bg-[#A9DCC9]/10 blur-3xl animate-hc-float" />

          {/* Translucent geometric orbital rings & polygons */}
          <HeroParallaxLayer depth={-22} className="absolute inset-0">
            <svg
              className="hidden md:block absolute -top-24 -right-24 w-[620px] h-[620px] opacity-[0.14]"
              viewBox="0 0 600 600"
              fill="none"
            >
              <circle cx="300" cy="300" r="245" stroke="#DCD2F3" strokeWidth="1" strokeDasharray="6 10" />
              <circle cx="300" cy="300" r="185" stroke="#FFCA70" strokeWidth="0.9" strokeOpacity="0.65" />
              <polygon
                points="300,90 482,195 482,405 300,510 118,405 118,195"
                stroke="#FF705E"
                strokeWidth="0.8"
                strokeOpacity="0.5"
              />
            </svg>
            <div className="hidden sm:block absolute top-28 left-[6%] w-16 h-16 rounded-2xl border border-[#DCD2F3]/12 bg-[#352044]/25 rotate-12 backdrop-blur-[2px] animate-hc-float" />
            <div className="hidden lg:block absolute bottom-24 left-[18%] w-10 h-10 rounded-full border border-[#FFCA70]/25 bg-[#FFCA70]/5 animate-hc-float-reverse" />
            <div className="hidden lg:block absolute top-36 left-[46%] w-6 h-6 rotate-45 border border-[#A9DCC9]/30 bg-[#A9DCC9]/8 animate-hc-float" />
          </HeroParallaxLayer>
        </>
      )}

      {variant === 'dark' && (
        <>
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#FF705E]/12 blur-3xl animate-hc-float" />
          <div className="absolute top-1/2 -left-24 w-80 h-80 rounded-full bg-[#DCD2F3]/10 blur-3xl animate-hc-float-reverse" />
          <div className="absolute -bottom-24 right-1/3 w-72 h-72 rounded-full bg-[#FFCA70]/10 blur-3xl animate-hc-float" />
        </>
      )}

      {variant === 'light' && (
        <>
          <div className="absolute -top-20 right-10 w-80 h-80 rounded-full bg-[#DCD2F3]/36 blur-3xl animate-hc-float" />
          <div className="absolute bottom-0 -left-16 w-72 h-72 rounded-full bg-[#FFCA70]/18 blur-3xl animate-hc-float-reverse" />
        </>
      )}

      {variant === 'lavender' && (
        <>
          <div className="absolute -top-20 right-12 w-80 h-80 rounded-full bg-[#DCD2F3]/55 blur-3xl animate-hc-float" />
          <div className="absolute bottom-4 left-[8%] w-64 h-64 rounded-full bg-[#FF705E]/10 blur-3xl animate-hc-float-reverse" />
        </>
      )}

      {variant === 'peach' && (
        <>
          <div className="absolute -top-20 right-[10%] w-80 h-80 rounded-full bg-[#FF705E]/14 blur-3xl animate-hc-float" />
          <div className="absolute -bottom-16 left-[12%] w-72 h-72 rounded-full bg-[#FFCA70]/22 blur-3xl animate-hc-float-reverse" />
        </>
      )}

      {variant === 'mint' && (
        <>
          <div className="absolute -top-16 right-[14%] w-80 h-80 rounded-full bg-[#A9DCC9]/38 blur-3xl animate-hc-float" />
          <div className="absolute bottom-0 left-[6%] w-72 h-72 rounded-full bg-[#DCD2F3]/26 blur-3xl animate-hc-float-reverse" />
        </>
      )}
    </div>
  );
};

export const AnimatedGradientBackground: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className = '',
  children,
}) => {
  return (
    <div className={`relative overflow-hidden hc-surface-plum hc-grain ${className}`}>
      <FloatingBackground variant="dark" />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export const FloatingArrow: React.FC<{
  className?: string;
  color?: string;
  direction?: 'right' | 'up-right' | 'down-right';
  size?: number;
}> = ({ className = '', color = '#FF705E', direction = 'up-right', size = 28 }) => {
  const prefersReduced = useReducedMotion();
  const rotation =
    direction === 'right' ? 'rotate-45' : direction === 'down-right' ? 'rotate-90' : '';

  return (
    <motion.div
      aria-hidden="true"
      animate={prefersReduced ? undefined : { y: [0, -7, 0], x: [0, 3, 0] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      className={`pointer-events-none select-none ${rotation} ${className}`}
    >
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path
          d="M6 26L26 6M26 6H12M26 6V20"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
};

export const AnimatedSkillBadge: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  accent?: string;
  onClick?: () => void;
}> = ({ icon, title, subtitle, accent = '#FF705E', onClick }) => {
  return (
    <motion.button
      type="button"
      data-cursor="card"
      onClick={onClick}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22 }}
      className="group w-full text-left rounded-2xl border border-[#24152F]/10 bg-white/90 p-5 hover:border-[#352044]/35 hover:shadow-lg hover:shadow-[#24152F]/5 transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
          style={{ backgroundColor: `${accent}22`, color: '#24152F' }}
        >
          {icon}
        </div>
        <span className="text-[#24152F]/40 group-hover:text-[#FF705E] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          ↗
        </span>
      </div>
      <div className="mt-4 font-display font-bold text-[#24152F] text-base group-hover:text-[#352044]">
        {title}
      </div>
      {subtitle && <p className="mt-1 text-xs text-[#5A5363] line-clamp-2">{subtitle}</p>}
    </motion.button>
  );
};
