import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

// 增强按钮组件
interface EnhancedButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'floating';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const EnhancedButton: React.FC<EnhancedButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}) => {
  const buttonVariants = {
    idle: {
      scale: 1,
      rotateX: 0,
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    },
    hover: {
      scale: 1.05,
      rotateX: -5,
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
      transition: {
        duration: 0.3,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    },
    tap: {
      scale: 0.95,
      rotateX: 5,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
      transition: {
        duration: 0.1,
        ease: 'easeOut'
      }
    }
  };

  const glowVariants = {
    idle: { opacity: 0, scale: 0.8 },
    hover: {
      opacity: 0.6,
      scale: 1.2,
      transition: {
        duration: 0.4,
        ease: 'easeOut'
      }
    }
  };

  return (
    <motion.button
      variants={buttonVariants}
      initial="idle"
      whileHover="hover"
      whileTap="tap"
      className={`relative overflow-hidden ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
      {...props}
    >
      {/* Glow effect */}
      <motion.div
        variants={glowVariants}
        className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-lifurry-orange to-emerald-400 blur-lg opacity-0 -z-10"
      />

      {/* Shine effect on hover */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        initial={{ x: '-100%', skewX: -25 }}
        whileHover={{
          x: '100%',
          transition: {
            duration: 0.6,
            ease: 'easeOut',
            delay: 0.1
          }
        }}
      />

      {children}
    </motion.button>
  );
};

// 增强卡片组件
interface EnhancedCardProps extends HTMLMotionProps<'div'> {
  hoverable?: boolean;
  children: React.ReactNode;
}

export const EnhancedCard: React.FC<EnhancedCardProps> = ({
  hoverable = true,
  children,
  className = '',
  ...props
}) => {
  const cardVariants = {
    idle: {
      y: 0,
      rotateY: 0,
      rotateX: 0,
      scale: 1,
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    },
    hover: hoverable ? {
      y: -8,
      rotateY: 5,
      rotateX: 5,
      scale: 1.02,
      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
      transition: {
        duration: 0.4,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    } : {}
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="idle"
      whileHover="hover"
      whileInView={{
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.6,
          ease: [0.25, 0.46, 0.45, 0.94]
        }
      }}
      viewport={{ once: true, margin: "-100px" }}
      className={`transform-gpu perspective-1000 ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// 磁性交互组件
interface MagneticProps extends HTMLMotionProps<'div'> {
  strength?: number;
  children: React.ReactNode;
}

export const MagneticElement: React.FC<MagneticProps> = ({
  strength = 0.3,
  children,
  className = '',
  ...props
}) => {
  const magneticVariants = {
    idle: { x: 0, y: 0, scale: 1 },
    hover: { scale: 1.1 }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) * strength;
    const deltaY = (e.clientY - centerY) * strength;

    e.currentTarget.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.1)`;
  };

  const handleMouseLeave = (e: React.MouseEvent) => {
    e.currentTarget.style.transform = 'translate(0px, 0px) scale(1)';
  };

  return (
    <motion.div
      variants={magneticVariants}
      initial="idle"
      whileHover="hover"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`cursor-pointer transition-transform duration-300 ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// 文字分割动画组件
interface AnimatedTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  className = '',
  delay = 0
}) => {
  const words = text.split(' ');

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
        delayChildren: delay
      }
    }
  };

  const wordVariants = {
    hidden: {
      opacity: 0,
      y: 20,
      rotateX: -90
    },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`inline-flex flex-wrap ${className}`}
    >
      {words.map((word, index) => (
        <motion.span
          key={index}
          variants={wordVariants}
          className="inline-block mr-2"
          style={{ transformOrigin: 'bottom center' }}
        >
          {word}
        </motion.span>
      ))}
    </motion.div>
  );
};

// 加载动画组件
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'emerald'
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className="relative">
      <motion.div
        className={`${sizeClasses[size]} border-2 border-t-transparent rounded-full`}
        animate={{ rotate: 360 }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: 'linear'
        }}
        style={{
          borderColor: `var(--color-${color}-200)`,
          borderTopColor: 'transparent'
        }}
      />
      <motion.div
        className={`absolute inset-0 ${sizeClasses[size]} border border-t-${color}-600 rounded-full`}
        animate={{ rotate: -360 }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'linear'
        }}
      />
    </div>
  );
};