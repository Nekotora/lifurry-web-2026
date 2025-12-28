
import React, { useEffect, useState } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';

interface CustomCursorProps {
  text?: string;
}

const CustomCursor: React.FC<CustomCursorProps> = ({ text = 'View' }) => {
  const [isHovering, setIsHovering] = useState(false);
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  
  const springConfig = { damping: 20, stiffness: 350, mass: 0.1 }; 
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      const target = e.target as HTMLElement;
      const clickable = target.closest('button') || target.closest('a') || target.closest('[data-hover="true"]');
      setIsHovering(!!clickable);
    };
    window.addEventListener('mousemove', updateMousePosition, { passive: true });
    return () => window.removeEventListener('mousemove', updateMousePosition);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      className="fixed top-0 left-0 z-[9999] pointer-events-none mix-blend-difference flex items-center justify-center hidden md:flex will-change-transform"
      style={{ x, y, translateX: '-50%', translateY: '-50%' }}
    >
      <motion.div
        className="relative rounded-full bg-white flex items-center justify-center"
        style={{ width: 80, height: 80 }}
        animate={{ scale: isHovering ? 1.5 : 1 }}
      >
        <motion.span 
          className="z-10 text-black font-black uppercase tracking-widest text-xs whitespace-nowrap px-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovering ? 1 : 0 }}
        >
          {text}
        </motion.span>
      </motion.div>
    </motion.div>
  );
};

export default CustomCursor;
