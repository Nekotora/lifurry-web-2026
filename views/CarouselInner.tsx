import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Resident } from '../types';

interface CarouselInnerProps {
    guests: Resident[];
}

const CarouselInner: React.FC<CarouselInnerProps> = ({ guests }) => {
    // Infinite index to prevent flyback
    const [activeIndex, setActiveIndex] = useState(0);
    const [isReady, setIsReady] = useState(false);
    const hasInitialized = useRef(false);
    const [isMobile, setIsMobile] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.innerWidth < 1350;
        }
        return false;
    });

    // 确保组件完全挂载后再显示，防止初始错位
    useEffect(() => {
        if (guests.length > 0 && !hasInitialized.current) {
            // 使用 requestAnimationFrame 确保 DOM 已完成渲染
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setIsReady(true);
                    hasInitialized.current = true;
                });
            });
        }
    }, [guests.length]);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 1350);

        // Add listener
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        if (guests.length === 0 || !isReady) return;
        const timer = setInterval(() => {
            setActiveIndex((prev) => prev + 1);
        }, 3000);
        return () => clearInterval(timer);
    }, [guests.length, isReady]);

    const getVisibleItems = () => {
        if (guests.length === 0) return [];
        const items = [];
        // Track range from -2 to 3
        for (let i = -2; i <= 3; i++) {
            const absoluteIndex = activeIndex + i;
            const rawIndex = absoluteIndex % guests.length;
            const dataIndex = rawIndex < 0 ? rawIndex + guests.length : rawIndex;

            items.push({
                ...guests[dataIndex],
                pos: i,
                key: `guest-instance-${absoluteIndex}`
            });
        }
        return items;
    };

    // 加载占位符，防止布局抖动
    if (!isReady || guests.length === 0) {
        return (
            <div className="relative w-full h-[650px] flex items-center justify-center">
                <div className="flex gap-4 md:gap-8">
                    {[0, 1, 2].map((i) => (
                        <div
                            key={i}
                            className={`bg-gray-100 animate-pulse ${
                                isMobile
                                    ? 'w-[200px] h-[330px]'
                                    : i === 1 ? 'w-[400px] h-[580px]' : 'w-[250px] h-[480px]'
                            }`}
                            style={{ opacity: i === 1 ? 1 : 0.5 }}
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-[650px] flex items-center overflow-visible"> {/* overflow-visible for smooth card transitions */}
            <AnimatePresence initial={false} mode="popLayout">
                {getVisibleItems().map((item) => {
                    const nameText = item.name;
                    const categoryText = item.category;
                    const roleText = item.role;
                    let style: any = {};
                    let zIndex = 0;
                    let width = isMobile ? '160px' : '250px';
                    let height = isMobile ? '300px' : '480px';

                    // Logic:
                    // Pos -1: Left Edge (0%)
                    // Pos 0:  Focus (Larger). Width 400px, Height 580px.
                    // Pos 1:  Right (68%)
                    // Pos 2:  Right Edge (100%)

                    if (isMobile) {
                        // Mobile Logic: Show 2 cards (Pos 0 and Pos 1)
                        if (item.pos === -1) {
                            style = { left: '-50%', opacity: 0 };
                        } else if (item.pos === 0) {
                            // Left visible card - Moved closer to center (was 15%)
                            style = { left: '25%', opacity: 1 };
                            width = '200px';
                            height = '330px';
                            zIndex = 20;
                        } else if (item.pos === 1) {
                            // Right visible card - Moved closer to center (was 85%)
                            style = { left: '75%', opacity: 1 };
                            width = '200px'; // Same size as 0 for "2 cards view"
                            height = '330px';
                            zIndex = 20;
                        } else if (item.pos === 2) {
                            style = { left: '150%', opacity: 0 };
                        } else {
                            style = { left: '200%', opacity: 0 };
                        }
                    } else {
                        // Desktop Logic
                        if (item.pos === -2) {
                            style = { left: '-25%', opacity: 0 };
                            zIndex = 0;
                        } else if (item.pos === -1) {
                            style = { left: '0%', opacity: 1 };
                            zIndex = 10;
                        } else if (item.pos === 0) {
                            // Max card: Wider AND Taller
                            style = { left: '33%', opacity: 1 };
                            width = '400px';
                            height = '580px';
                            zIndex = 30;
                        } else if (item.pos === 1) {
                            // Moved to 66% to avoid overlap with 400px center card
                            style = { left: '66%', opacity: 1 };
                            zIndex = 20;
                        } else if (item.pos === 2) {
                            style = { left: '95%', opacity: 1 };
                            zIndex = 10;
                        } else if (item.pos === 3) {
                            style = { left: '125%', opacity: 0 };
                            zIndex = 0;
                        }
                    }

                    return (
                        <motion.div
                            key={item.key}
                            initial={false}
                            animate={{
                                left: style.left,
                                x: style.x || '-50%',
                                width: width,
                                height: height,
                                opacity: style.opacity,
                                zIndex: zIndex
                            }}
                            transition={{
                                duration: 0.8,
                                ease: [0.25, 0.1, 0.25, 1],
                                opacity: { duration: 0.4 }
                            }}
                            className="absolute top-1/2 -translate-y-1/2 flex flex-col origin-center will-change-transform"
                            style={{ zIndex }}
                        >
                            {/* Card Content - Clean, No Orange Line */}
                            <div className="relative w-full h-full bg-white shadow-xl overflow-hidden flex flex-col z-10 transition-all duration-500">
                                {/* Image Area - Responsive Ratio */}
                                <div className={`w-full relative ${isMobile ? 'h-[65%]' : 'h-[75%]'}`}>
                                    <img src={item.image} alt={nameText} className="w-full h-full object-cover" />
                                </div>

                                {/* Text Area - Responsive Ratio */}
                                <div className={`${isMobile ? 'h-[35%] p-3' : 'h-[25%] p-6'} flex flex-col justify-between bg-white relative z-10`}>
                                    <div className="flex flex-col items-start gap-1 md:gap-2">
                                        {/* Orange Tag */}
                                        {/* Tag Row: Orange 'Special Guest' + Plain 'Title' */}
                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center gap-1 md:gap-2 bg-lifurry-orange px-1.5 py-0.5 md:px-2 md:py-1">
                                                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-lifurry-black"></div>
                                                <span className="text-white text-[8px] md:text-[10px] font-bold tracking-widest leading-none">{categoryText}</span>
                                            </div>
                                            <span className="text-lifurry-black/60 text-[8px] md:text-[10px] tracking-widest leading-none">{roleText}</span>
                                        </div>

                                        <h3 className={`${isMobile ? 'text-lg' : 'text-3xl'} font-heading font-black text-lifurry-black tracking-tighter mt-0.5 md:mt-1`}>{nameText}</h3>
                                    </div>

                                    {/* Plus Decoration - Bottom Right */}
                                    <div className={`absolute bottom-2 right-2 md:bottom-4 md:right-4 text-lifurry-orange font-black ${isMobile ? 'text-lg' : 'text-2xl'} leading-none`}>+</div>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
};

export default CarouselInner;
