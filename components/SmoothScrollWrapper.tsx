import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useScrollEnhancements } from '../hooks/useScrollEnhancements';

interface SmoothScrollWrapperProps {
  children: React.ReactNode;
  disabled?: boolean;
}

export const SmoothScrollWrapper: React.FC<SmoothScrollWrapperProps> = ({
  children,
  disabled = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollState, springScrollY } = useScrollEnhancements();

  // Create smooth scroll progress indicator
  const scrollProgress = useTransform(
    springScrollY,
    [0, 1000],
    [0, 1]
  );

  // Enhance CSS scroll behavior
  useEffect(() => {
    if (disabled) return;

    // Enable hardware acceleration and smooth scrolling
    document.documentElement.style.scrollBehavior = 'smooth';
    document.body.style.scrollBehavior = 'smooth';

    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
      document.body.style.scrollBehavior = 'auto';
    };
  }, [disabled]);

  if (disabled) {
    return <>{children}</>;
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Smooth Scroll Progress Indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-lifurry-orange to-emerald-500 z-50 origin-left"
        style={{
          scaleX: scrollProgress,
          opacity: scrollState.isScrolling ? 0.8 : 0.3,
        }}
        transition={{
          opacity: { duration: 0.3 },
        }}
      />

      {/* Enhanced cursor follower for scroll state */}
      <motion.div
        className="fixed top-4 right-4 z-50 pointer-events-none"
        animate={{
          opacity: scrollState.isScrolling ? 1 : 0,
          scale: scrollState.isScrolling ? 1 : 0.8,
        }}
        transition={{ duration: 0.2 }}
      >
        <div className="bg-black/20 backdrop-blur-sm rounded-full px-3 py-1">
          <span className="text-xs font-mono text-white/80">
            {Math.round(scrollState.scrollProgress * 100)}%
          </span>
        </div>
      </motion.div>

      {children}
    </div>
  );
};