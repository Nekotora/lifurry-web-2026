import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Resident } from '../types';

interface CarouselInnerProps {
    guests: Resident[];
}

const CarouselInner: React.FC<CarouselInnerProps> = ({ guests }) => {
    // Infinite index to prevent flyback
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        if (guests.length === 0) return;
        const timer = setInterval(() => {
            setActiveIndex((prev) => prev + 1);
        }, 3000);
        return () => clearInterval(timer);
    }, [guests.length]);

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

    return (
        <div className="relative w-full h-[650px] flex items-center overflow-visible"> {/* overflow-visible to handle entering/exiting nicely if container is constrained */}
            <AnimatePresence initial={false}>
                {getVisibleItems().map((item) => {
                    let style: any = {};
                    let zIndex = 0;
                    let width = '250px';
                    let height = '480px'; // Larger Default Height

                    // Logic:
                    // Pos -1: Left Edge (0%)
                    // Pos 0:  Focus (Larger). Width 400px, Height 580px.
                    // Pos 1:  Right (68%)
                    // Pos 2:  Right Edge (100%)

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

                    return (
                        <motion.div
                            key={item.key}
                            layout
                            initial={{
                                left: '125%',
                                x: '-50%',
                                width: '250px',
                                height: '480px',
                                opacity: 0
                            }}
                            animate={{
                                left: style.left,
                                x: style.x || '-50%',
                                width: width,
                                height: height,
                                opacity: style.opacity,
                                zIndex: zIndex
                            }}
                            transition={{ duration: 0.8, ease: "easeInOut" }}
                            className="absolute top-1/2 -translate-y-1/2 flex flex-col origin-center"
                        >
                            {/* Card Content - Clean, No Orange Line */}
                            <div className="relative w-full h-full bg-white shadow-xl overflow-hidden flex flex-col z-10 transition-all duration-500">
                                {/* Image Area - 75% */}
                                <div className="h-[75%] w-full relative">
                                    <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                                </div>

                                {/* Text Area - 25% */}
                                <div className="h-[25%] p-6 flex flex-col justify-between bg-white relative z-10">
                                    <div className="flex flex-col items-start gap-2">
                                        {/* Orange Tag */}
                                        {/* Tag Row: Orange 'Special Guest' + Plain 'Title' */}
                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center gap-2 bg-lifurry-orange px-2 py-1">
                                                <div className="w-2 h-2 bg-lifurry-black"></div>
                                                <span className="text-white text-[10px] font-bold tracking-widest leading-none">特邀嘉宾</span>
                                            </div>
                                            <span className="text-lifurry-black/60 text-[10px] tracking-widest leading-none">头衔</span>
                                        </div>

                                        <h3 className="text-3xl font-heading font-black text-lifurry-black tracking-tighter mt-1">{item.name}</h3>
                                    </div>

                                    {/* Plus Decoration - Bottom Right */}
                                    <div className="absolute bottom-4 right-4 text-lifurry-orange font-black text-2xl leading-none">+</div>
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
