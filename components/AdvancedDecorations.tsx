import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

// 粒子背景系统
interface ParticleSystemProps {
  particleCount?: number;
  colors?: string[];
  speed?: 'slow' | 'medium' | 'fast';
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({
  particleCount = 50,
  colors = ['#10b981', '#DF6D0A', '#34d399'],
  speed = 'medium',
  size = 'medium',
  className = ''
}) => {
  const speedMap = {
    slow: { min: 20, max: 40 },
    medium: { min: 15, max: 30 },
    fast: { min: 10, max: 20 }
  };

  const sizeMap = {
    small: { min: 1, max: 3 },
    medium: { min: 2, max: 6 },
    large: { min: 4, max: 10 }
  };

  const particles = useMemo(() => Array.from({ length: particleCount }).map((_, i) => {
    const color = colors[Math.floor(Math.random() * colors.length)];
    const particleSize = Math.random() * (sizeMap[size].max - sizeMap[size].min) + sizeMap[size].min;
    const duration = Math.random() * (speedMap[speed].max - speedMap[speed].min) + speedMap[speed].min;

    return {
      id: i,
      color,
      size: particleSize,
      duration,
      initialX: Math.random() * 100,
      initialY: Math.random() * 100,
      delay: Math.random() * 5
    };
  }), [particleCount, size, speed]);

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full opacity-60"
          style={{
            backgroundColor: particle.color,
            width: particle.size,
            height: particle.size,
            left: `${particle.initialX}%`,
            top: `${particle.initialY}%`,
          }}
          animate={{
            x: [-50, 50, -50],
            y: [-30, 30, -30],
            opacity: [0.3, 0.8, 0.3],
            scale: [0.5, 1.2, 0.5]
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: particle.delay
          }}
        />
      ))}
    </div>
  );
};

// 光束装饰效果
interface LightBeamProps {
  direction?: 'horizontal' | 'vertical' | 'diagonal';
  color?: string;
  intensity?: number;
  duration?: number;
  className?: string;
}

export const LightBeam: React.FC<LightBeamProps> = ({
  direction = 'diagonal',
  color = '#10b981',
  intensity = 0.5,
  duration = 3,
  className = ''
}) => {
  const getBeamPath = () => {
    switch (direction) {
      case 'horizontal':
        return {
          initial: { x: '-100%', y: 0 },
          animate: { x: '100vw', y: 0 }
        };
      case 'vertical':
        return {
          initial: { x: 0, y: '-100%' },
          animate: { x: 0, y: '100vh' }
        };
      case 'diagonal':
      default:
        return {
          initial: { x: '-10%', y: '110%' },
          animate: { x: '110%', y: '-10%' }
        };
    }
  };

  const beamPath = getBeamPath();

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      <motion.div
        className="absolute w-1 h-full"
        style={{
          background: `linear-gradient(to bottom, transparent, ${color}${Math.round(intensity * 100).toString(16)}, transparent)`,
          filter: 'blur(2px)',
          transformOrigin: 'center'
        }}
        initial={beamPath.initial}
        animate={beamPath.animate}
        transition={{
          duration,
          repeat: Infinity,
          ease: 'linear',
          repeatDelay: Math.random() * 5
        }}
      />
    </div>
  );
};

// 动态网格背景
interface DynamicGridProps {
  gridSize?: number;
  color?: string;
  animated?: boolean;
  className?: string;
}

export const DynamicGrid: React.FC<DynamicGridProps> = ({
  gridSize = 50,
  color = '#10b981',
  animated = true,
  className = ''
}) => {
  return (
    <div
      className={`absolute inset-0 pointer-events-none opacity-10 ${className}`}
      style={{
        backgroundImage: `
          linear-gradient(${color} 1px, transparent 1px),
          linear-gradient(90deg, ${color} 1px, transparent 1px)
        `,
        backgroundSize: `${gridSize}px ${gridSize}px`,
      }}
    >
      {animated && (
        <motion.div
          className="absolute inset-0"
          animate={{
            backgroundPosition: ['0px 0px', `${gridSize}px ${gridSize}px`]
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear'
          }}
          style={{
            backgroundImage: `
              linear-gradient(${color} 1px, transparent 1px),
              linear-gradient(90deg, ${color} 1px, transparent 1px)
            `,
            backgroundSize: `${gridSize}px ${gridSize}px`,
          }}
        />
      )}
    </div>
  );
};

// 渐变光晕效果
interface GlowOrbProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  intensity?: number;
  position?: { x: number; y: number };
  animated?: boolean;
  className?: string;
}

export const GlowOrb: React.FC<GlowOrbProps> = ({
  size = 'medium',
  color = '#10b981',
  intensity = 0.5,
  position = { x: 50, y: 50 },
  animated = true,
  className = ''
}) => {
  const sizeMap = {
    small: 100,
    medium: 200,
    large: 400
  };

  const orbSize = sizeMap[size];

  return (
    <motion.div
      className={`absolute pointer-events-none ${className}`}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: 'translate(-50%, -50%)',
        width: orbSize,
        height: orbSize,
        background: `radial-gradient(circle, ${color}${Math.round(intensity * 40).toString(16)} 0%, transparent 70%)`,
        filter: 'blur(20px)',
      }}
      animate={animated ? {
        scale: [0.9, 1.15, 0.9],
        opacity: [0.3, 0.7, 0.3]
      } : {}}
      transition={animated ? {
        duration: 3.5,
        repeat: Infinity,
        ease: 'easeInOut'
      } : {}}
    />
  );
};

// 装饰性几何形状
interface DecorativeShapeProps {
  shape: 'triangle' | 'circle' | 'square' | 'diamond';
  size?: number;
  color?: string;
  rotation?: number;
  animated?: boolean;
  className?: string;
}

export const DecorativeShape: React.FC<DecorativeShapeProps> = ({
  shape,
  size = 20,
  color = '#10b981',
  rotation = 0,
  animated = true,
  className = ''
}) => {
  const getShapeStyles = () => {
    const baseStyles = {
      width: size,
      height: size,
      backgroundColor: color,
    };

    switch (shape) {
      case 'triangle':
        return {
          ...baseStyles,
          backgroundColor: 'transparent',
          borderLeft: `${size / 2}px solid transparent`,
          borderRight: `${size / 2}px solid transparent`,
          borderBottom: `${size}px solid ${color}`,
          width: 0,
          height: 0
        };
      case 'circle':
        return {
          ...baseStyles,
          borderRadius: '50%'
        };
      case 'diamond':
        return {
          ...baseStyles,
          transform: `rotate(45deg) rotate(${rotation}deg)`
        };
      case 'square':
      default:
        return {
          ...baseStyles,
          transform: `rotate(${rotation}deg)`
        };
    }
  };

  return (
    <motion.div
      className={`absolute ${className}`}
      style={getShapeStyles()}
      animate={animated ? {
        rotate: [rotation, rotation + 360],
        scale: [0.9, 1.15, 0.9]
      } : {}}
      transition={animated ? {
        duration: 6,
        repeat: Infinity,
        ease: 'linear'
      } : {}}
    />
  );
};

// 组合装饰背景
interface DecorationLayerProps {
  children?: React.ReactNode;
  effects?: Array<'particles' | 'grid' | 'beams' | 'orbs'>;
  theme?: 'emerald' | 'orange' | 'mixed';
  intensity?: 'light' | 'medium' | 'heavy';
  className?: string;
}

export const DecorationLayer: React.FC<DecorationLayerProps> = ({
  children,
  effects = ['particles', 'orbs'],
  theme = 'mixed',
  intensity = 'medium',
  className = ''
}) => {
  const getThemeColors = () => {
    const themes = {
      emerald: ['#10b981', '#34d399', '#6ee7b7'],
      orange: ['#DF6D0A', '#fb923c', '#fdba74'],
      mixed: ['#10b981', '#DF6D0A', '#34d399', '#fb923c']
    };
    return themes[theme];
  };

  const getIntensitySettings = () => {
    const settings = {
      light: { particles: 20, orbs: 1, beams: 1 },
      medium: { particles: 40, orbs: 2, beams: 2 },
      heavy: { particles: 80, orbs: 3, beams: 4 }
    };
    return settings[intensity];
  };

  const colors = getThemeColors();
  const settings = getIntensitySettings();

  return (
    <div className={`relative ${className}`}>
      {/* Background effects layer */}
      <div className="absolute inset-0 overflow-hidden">
        {effects.includes('grid') && (
          <DynamicGrid color={colors[0]} className="opacity-20" />
        )}

        {effects.includes('particles') && (
          <ParticleSystem
            particleCount={settings.particles}
            colors={colors}
            speed="medium"
            size="medium"
          />
        )}

        {effects.includes('beams') && (
          <>
            {Array.from({ length: settings.beams }).map((_, i) => (
              <LightBeam
                key={`beam-${i}`}
                color={colors[i % colors.length]}
                duration={3 + i}
                intensity={0.3}
                direction={i % 2 === 0 ? 'diagonal' : 'horizontal'}
              />
            ))}
          </>
        )}

        {effects.includes('orbs') && (
          <>
            {Array.from({ length: settings.orbs }).map((_, i) => (
              <GlowOrb
                key={`orb-${i}`}
                color={colors[i % colors.length]}
                size={i % 2 === 0 ? 'medium' : 'large'}
                position={{
                  x: Math.random() * 100,
                  y: Math.random() * 100
                }}
                intensity={0.4}
              />
            ))}
          </>
        )}
      </div>

      {/* Content layer */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};