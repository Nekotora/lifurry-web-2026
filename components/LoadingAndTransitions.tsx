import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// 增强的加载屏幕
interface EnhancedLoadingScreenProps {
  isLoading: boolean;
  progress?: number;
  message?: string;
  logo?: string;
}

export const EnhancedLoadingScreen: React.FC<EnhancedLoadingScreenProps> = ({
  isLoading,
  progress,
  message = '正在加载...',
  logo = '/images/hero_lifurry_text.png'
}) => {
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);

    return () => clearInterval(interval);
  }, [isLoading]);

  const loadingVariants = {
    initial: {
      opacity: 1,
      scale: 1
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      transition: {
        duration: 0.8,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  };

  const logoVariants = {
    initial: { opacity: 0, y: 20, scale: 0.8 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 1,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  };

  const progressBarVariants = {
    initial: { width: "0%" },
    animate: {
      width: progress ? `${progress}%` : "0%",
      transition: {
        duration: 0.5,
        ease: "easeInOut"
      }
    }
  };

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          variants={loadingVariants}
          initial="initial"
          animate="initial"
          exit="exit"
          className="fixed inset-0 z-[9999] bg-gradient-to-br from-[#fdfdf9] via-[#f8f9fa] to-emerald-50 flex flex-col items-center justify-center"
        >
          {/* Animated background particles */}
          <div className="absolute inset-0 overflow-hidden">
            {Array.from({ length: 20 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-emerald-200 rounded-full opacity-30"
                animate={{
                  x: [0, Math.random() * window.innerWidth],
                  y: [0, Math.random() * window.innerHeight],
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: Math.random() * 10 + 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: Math.random() * 2
                }}
                style={{
                  left: Math.random() * 100 + '%',
                  top: Math.random() * 100 + '%'
                }}
              />
            ))}
          </div>

          {/* Logo */}
          <motion.div
            variants={logoVariants}
            initial="initial"
            animate="animate"
            className="mb-8"
          >
            <img src={logo} alt="Lifurry" className="h-16 w-auto object-contain" />
          </motion.div>

          {/* Loading animation */}
          <div className="flex items-center space-x-2 mb-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <motion.div
                key={i}
                className="w-4 h-4 bg-emerald-600 rounded-full"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>

          {/* Progress bar */}
          {progress !== undefined && (
            <div className="w-64 h-1 bg-emerald-100 rounded-full overflow-hidden mb-4">
              <motion.div
                variants={progressBarVariants}
                initial="initial"
                animate="animate"
                className="h-full bg-gradient-to-r from-emerald-500 to-lifurry-orange rounded-full"
              />
            </div>
          )}

          {/* Loading text */}
          <motion.p
            className="text-emerald-900/70 font-zh text-lg"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            {message}{dots}
          </motion.p>

          {progress !== undefined && (
            <motion.p
              className="text-emerald-600 font-mono text-sm mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {Math.round(progress)}%
            </motion.p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// 状态转换动画容器
interface StateTransitionProps {
  children: React.ReactNode;
  state: string;
  className?: string;
}

export const StateTransition: React.FC<StateTransitionProps> = ({
  children,
  state,
  className = ''
}) => {
  const transitionVariants = {
    initial: {
      opacity: 0,
      scale: 0.95,
      y: 20
    },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    },
    exit: {
      opacity: 0,
      scale: 1.05,
      y: -20,
      transition: {
        duration: 0.3,
        ease: [0.55, 0.055, 0.675, 0.19]
      }
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={state}
        variants={transitionVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// 通知提示动画
interface ToastNotificationProps {
  isVisible: boolean;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  onClose?: () => void;
  duration?: number;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  isVisible,
  type,
  message,
  onClose,
  duration = 3000
}) => {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose?.();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const getTypeStyles = () => {
    const styles = {
      success: 'bg-emerald-500 text-white',
      error: 'bg-red-500 text-white',
      warning: 'bg-yellow-500 text-black',
      info: 'bg-blue-500 text-white'
    };
    return styles[type];
  };

  const toastVariants = {
    initial: {
      opacity: 0,
      x: 300,
      scale: 0.8
    },
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    },
    exit: {
      opacity: 0,
      x: 300,
      scale: 0.8,
      transition: {
        duration: 0.3,
        ease: [0.55, 0.055, 0.675, 0.19]
      }
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          variants={toastVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className={`fixed top-4 right-4 z-[9998] px-6 py-4 rounded-lg shadow-lg backdrop-blur-sm ${getTypeStyles()}`}
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-medium">{message}</span>
            {onClose && (
              <button
                onClick={onClose}
                className="text-current opacity-70 hover:opacity-100 transition-opacity"
              >
                ✕
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// 页面过渡包装器
interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  className = ''
}) => {
  const pageVariants = {
    initial: {
      opacity: 0,
      clipPath: 'inset(0 0 100% 0)'
    },
    animate: {
      opacity: 1,
      clipPath: 'inset(0 0 0% 0)',
      transition: {
        duration: 0.8,
        ease: [0.25, 0.46, 0.45, 0.94],
        clipPath: {
          duration: 1,
          ease: [0.76, 0, 0.24, 1]
        }
      }
    },
    exit: {
      opacity: 0,
      clipPath: 'inset(100% 0 0 0)',
      transition: {
        duration: 0.6,
        ease: [0.76, 0, 0.24, 1]
      }
    }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  );
};