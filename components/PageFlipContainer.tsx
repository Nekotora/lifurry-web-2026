import React, { useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PageFlipContainerProps {
    children: ReactNode;
    activeSection: number;
    onSectionChange: (index: number) => void;
    sectionCount: number;
}

export const PageFlipContainer: React.FC<PageFlipContainerProps> = ({
    children,
    activeSection,
    onSectionChange,
    sectionCount
}) => {
    const [isScrolling, setIsScrolling] = useState(false);
    const touchStartY = useRef(0);
    const scrollTimeout = useRef<NodeJS.Timeout>();

    // Debounce/Throttle helper to prevent rapid firing
    const handleScrollAction = useCallback((direction: 'up' | 'down') => {
        if (isScrolling) return;

        if (direction === 'down' && activeSection < sectionCount - 1) {
            setIsScrolling(true);
            onSectionChange(activeSection + 1);
        } else if (direction === 'up' && activeSection > 0) {
            setIsScrolling(true);
            onSectionChange(activeSection - 1);
        }

        // Unlock scrolling after transition duration
        // The CSS transition duration should match this
        clearTimeout(scrollTimeout.current);
        scrollTimeout.current = setTimeout(() => {
            setIsScrolling(false);
        }, 600); // 0.6s buffer for animation
    }, [activeSection, sectionCount, isScrolling, onSectionChange]);

    // Handle Wheel Events
    useEffect(() => {
        const handleWheel = (e: WheelEvent) => {
            // Prevent default scrolling only if we are taking action
            // But for full page hijack, we usually want to prevent default almost always to stop jitter
            e.preventDefault();

            const threshold = 30; // Sensitivity threshold
            if (Math.abs(e.deltaY) > threshold) {
                if (e.deltaY > 0) {
                    handleScrollAction('down');
                } else {
                    handleScrollAction('up');
                }
            }
        };

        window.addEventListener('wheel', handleWheel, { passive: false });
        return () => window.removeEventListener('wheel', handleWheel);
    }, [handleScrollAction]);

    // Handle Touch Events
    useEffect(() => {
        const handleTouchStart = (e: TouchEvent) => {
            touchStartY.current = e.touches[0].clientY;
            // Don't prevent default here to allow clicking buttons etc
        };

        const handleTouchMove = (e: TouchEvent) => {
            // If we want complete hijack, we might prevent default on move
            // e.preventDefault(); 
        };

        const handleTouchEnd = (e: TouchEvent) => {
            const touchEndY = e.changedTouches[0].clientY;
            const diff = touchStartY.current - touchEndY;
            const threshold = 50;

            if (Math.abs(diff) > threshold) {
                if (diff > 0) { // Dragged Up -> Scroll Down
                    handleScrollAction('down');
                } else { // Dragged Down -> Scroll Up
                    handleScrollAction('up');
                }
            }
        };

        window.addEventListener('touchstart', handleTouchStart, { passive: true });
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('touchend', handleTouchEnd, { passive: true });

        return () => {
            window.removeEventListener('touchstart', handleTouchStart);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
        };
    }, [handleScrollAction]);

    return (
        <div className="fixed inset-0 overflow-hidden bg-black z-0">
            <div
                className="w-full h-full transition-transform duration-[500ms] ease-in-out"
                style={{ transform: `translateY(-${activeSection * 100}dvh)` }}
            >
                {children}
            </div>
        </div>
    );
};
