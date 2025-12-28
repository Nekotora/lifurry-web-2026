
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

const NatureParticles = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      size: Math.random() * 5 + 3,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: Math.random() * 15 + 10,
      delay: Math.random() * 10,
      color: i % 5 === 0 ? '#fb923c' : '#34d399', // 橘黄色微粒 vs 浅绿色落叶
      rotation: Math.random() * 360,
    }));
  }, []);

  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size * 0.7,
            backgroundColor: p.color,
            borderRadius: '50% 0 50% 0', // 叶片/花蕊形状
            opacity: 0.25,
          }}
          animate={{
            x: [0, 300, 600],
            y: [0, -120, 40, -120],
            rotate: [p.rotation, p.rotation + 360],
            opacity: [0, 0.4, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "linear",
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
};

const FluidBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#fdfdf9]">
      <NatureParticles />

      {/* 模拟林间漏光 (Komorebi) */}
      <motion.div
        className="absolute top-[-20%] right-[-10%] w-[120vw] h-[80vh] bg-orange-50/20 rounded-full blur-[120px]"
        animate={{
          x: [-30, 30, -30],
          opacity: [0.1, 0.3, 0.1]
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* 苔藓绿主体晕染 */}
      <motion.div
        className="absolute bottom-[-10%] left-[-10%] w-[100vw] h-[100vw] bg-emerald-50/40 rounded-full blur-[100px]"
        animate={{
          scale: [1, 1.05, 1],
          x: [-15, 15, -15]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* 橘黄色暖光晕染 */}
      <motion.div
        className="absolute top-[30%] left-[-10%] w-[50vw] h-[50vw] bg-orange-100/10 rounded-full blur-[100px]"
        animate={{ opacity: [0.05, 0.2, 0.05] }}
        transition={{ duration: 18, repeat: Infinity }}
      />

      {/* 纸质颗粒纹理 */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none" />
    </div>
  );
};

export default FluidBackground;
