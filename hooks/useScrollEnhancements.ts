import { useEffect, useRef, useCallback, useState } from 'react';
import { useMotionValue, useScroll, useTransform, useSpring } from 'framer-motion';

export interface ScrollState {
  scrollY: number;
  scrollProgress: number;
  isScrolling: boolean;
  scrollDirection: 'up' | 'down' | null;
}

export function useScrollEnhancements(smoothness: number = 0.1) {
  const [scrollState, setScrollState] = useState<ScrollState>({
    scrollY: 0,
    scrollProgress: 0,
    isScrolling: false,
    scrollDirection: null,
  });

  const lastScrollY = useRef(0);
  const isScrollingTimeout = useRef<NodeJS.Timeout>();

  // Smooth scroll physics
  const smoothScrollY = useMotionValue(0);
  const springScrollY = useSpring(smoothScrollY, {
    stiffness: 400,
    damping: 40,
    mass: 1
  });

  const handleScroll = useCallback(() => {
    const currentScrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? currentScrollY / maxScroll : 0;

    const direction = currentScrollY > lastScrollY.current ? 'down' :
                      currentScrollY < lastScrollY.current ? 'up' : null;

    // Update smooth scroll value
    smoothScrollY.set(currentScrollY);

    setScrollState({
      scrollY: currentScrollY,
      scrollProgress: progress,
      isScrolling: true,
      scrollDirection: direction,
    });

    lastScrollY.current = currentScrollY;

    // Clear previous timeout
    if (isScrollingTimeout.current) {
      clearTimeout(isScrollingTimeout.current);
    }

    // Set scrolling to false after scroll stops
    isScrollingTimeout.current = setTimeout(() => {
      setScrollState(prev => ({ ...prev, isScrolling: false }));
    }, 150);
  }, [smoothScrollY]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (isScrollingTimeout.current) {
        clearTimeout(isScrollingTimeout.current);
      }
    };
  }, [handleScroll]);

  return {
    scrollState,
    springScrollY,
    smoothScrollY,
  };
}

export function useParallax(speed: number = 0.5) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 1000 * speed]);
  return y;
}

export function useScrollFade(threshold: number = 0.1) {
  const { scrollY } = useScroll();
  const opacity = useTransform(
    scrollY,
    [0, threshold * window.innerHeight],
    [1, 0]
  );
  return opacity;
}

export function useScrollScale(startScale: number = 1, endScale: number = 0.8) {
  const { scrollY } = useScroll();
  const scale = useTransform(
    scrollY,
    [0, window.innerHeight],
    [startScale, endScale]
  );
  return scale;
}