
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Ticket, Globe, Zap, Music, MapPin, Menu, X, Calendar, Play, ChevronLeft, ChevronRight, Sparkles, Train, ExternalLink } from 'lucide-react';
import FluidBackground from './components/FluidBackground';
import GradientText from './components/GlitchText';
import CustomCursor from './components/CustomCursor';
import LanguageToggle from './components/LanguageToggle';
import AIChat from './components/AIChat';
import { Resident, Language } from './types';
import { translations } from './translations';

const GUESTS: Resident[] = [
  {
    id: 'g1',
    name: { cn: '演武大虎', en: 'Yanwu Tiger', jp: 'エンムタイガー' },
    role: { cn: '力量之源', en: 'Power Source', jp: '力の源' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: '/resource/images/lifurry-yanwu.jpg', // 映射图1: 裁判服大虎
    description: {
      cn: '2013年进入Furry文化圈，通过华丽的摄影技术、极具高级感的摄影镜头，吸引到数以万计的圈内粉丝，全网粉丝超20万的兽装博主。',
      en: 'Entered the Furry circle in 2013, attracting tens of thousands of fans through gorgeous photography and high-end lenses.',
      jp: '2013年にFurry界に入り、華麗な撮影技術と高級感のあるレンズで数万人のファンを魅了。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g2',
    name: { cn: '银碳Gintan', en: 'Gintan', jp: 'ギンタン' },
    role: { cn: '节拍掌控者', en: 'Beat Master', jp: 'ビートマスター' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: '/resource/images/lifurry-yintan.jpg', // 映射图5: 夹克老虎 (镜面/特写)
    description: {
      cn: '以充满张力的舞蹈席卷全网，将街舞与兽装完美结合的顶级舞者。通过极具感染力的舞台表现，连接了无数热爱福瑞的心。',
      en: 'A top dancer who combines street dance with fursuiting, sweeping the web with high-tension performances.',
      jp: 'ストリートダンスとファースーツを融合させ、ネット上で話題のトップダンサー。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g3',
    name: { cn: '一块电鹿板', en: 'Circuit Deer', jp: '回路ジカ' },
    role: { cn: '愿力转化', en: 'Energy Sync', jp: 'エネルギー同期' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: '/resource/images/lifurry-dianlu.jpg', // 映射图2: 棕色鹿跪姿
    description: {
      cn: '其设计灵感源于科技与自然的碰撞。在狸想城中，他负责将散落的幻想转化为城市运转的愿力能量。',
      en: 'Inspired by the collision of technology and nature. Converts scattered fantasies into city energy.',
      jp: 'テクノロジーと自然の衝突からインスピレーションを得た、エネルギーの守護者。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g4',
    name: { cn: '魔法少年电池er', en: 'Battery-er', jp: '魔法少年バッテリー' },
    role: { cn: '星火守护', en: 'Star Guard', jp: '星の守護者' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: '/resource/images/lifurry-dianchi.jpg', // 映射图4: 白青色角色坐姿
    description: {
      cn: '怀揣星光与梦想的少年，每一次按下快门都是对愿望力量的精准捕捉。全网粉丝超20万的资深创作者。',
      en: 'A young man with starlight and dreams. Every shutter press is a precise capture of the power of wishes.',
      jp: '星明かりと夢を持つ少年。シャッターを切るたびに願いの力を捉えます。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g5',
    name: { cn: '果糖含量', en: 'Fructose', jp: 'フルクトース' },
    role: { cn: '甜蜜氛围', en: 'Sweet Vibe', jp: 'スイートバイブ' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: '/resource/images/lifurry-guotang.jpg', // 映射图6: 橘色女仆装狐狸
    description: {
      cn: '狸想城中最甜蜜的存在，用元气满满的笑容和精致的装扮，治愈着每一位迷失在印象世界中的人类。',
      en: 'The sweetest presence in Liffury, healing humans lost in the impression world with a vibrant smile.',
      jp: 'リフューリーで最も甘い存在。元気な笑顔で迷える人々を癒やします。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g6',
    name: { cn: '茭白柒', en: 'White Bamboo', jp: 'マコモナナ' },
    role: { cn: '雾中仙灵', en: 'Mist Spirit', jp: '霧の精霊' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: '/resource/images/lifurry-jiaobai.jpg', // 映射图3: 蓝色角/披风倚门
    description: {
      cn: '常年游走于狸想城的边缘。他通过独特的摄影视角，向世人展示了印象城市不为人知的静谧一面。',
      en: 'Roams the edges of Liffury, showing the world the unknown quiet side of the city through a unique lens.',
      jp: '街の境界線を歩む者。独自の視点で、知られざる街의 静寂を映し出します。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g7',
    name: { cn: '牵比绒kibi', en: 'Kibi', jp: 'キビ' },
    role: { cn: '绒毛使者', en: 'Fluffy Envoy', jp: 'もふもふ使者' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: '/resource/images/lifurry-qianbirong.jpg', // 映射图7: 化妆镜前反光
    description: {
      cn: '温暖与触感的代名词。作为全网极具人气的兽装博主，他将福瑞文化的治愈力传递给每一个渴求温暖的灵魂。',
      en: 'Synonymous with warmth and touch. A popular blogger who passes on the healing power of Furry culture.',
      jp: '温もりと感触の代名詞。Furry文化の癒やしの力をすべての人に伝えます。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  }
];

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('cn');
  const t = translations[lang];

  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedResident, setSelectedResident] = useState<Resident | null>(null);
  
  const [purchasingIndex, setPurchasingIndex] = useState<number | null>(null);
  const [purchasedIndex, setPurchasedIndex] = useState<number | null>(null);

  const carouselRef = useRef<HTMLDivElement>(null);

  const handlePurchase = (index: number) => {
    setPurchasingIndex(index);
    setTimeout(() => {
      setPurchasingIndex(null);
      setPurchasedIndex(index);
    }, 3500);
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen text-white selection:bg-[#4fb7b3] selection:text-black cursor-auto md:cursor-none overflow-x-hidden">
      <CustomCursor text={t.view} />
      <FluidBackground />
      
      <nav className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 md:px-8 py-6 mix-blend-difference">
        <div className="font-heading text-xl md:text-2xl font-bold tracking-tighter text-white cursor-default z-50">
          {t.title}
        </div>
        
        <div className="hidden md:flex gap-10 text-sm font-bold tracking-widest uppercase items-center">
          {Object.keys(t.nav).filter(k => k !== 'getTickets').map((key) => (
            <button 
              key={key} 
              onClick={() => scrollToSection(key)}
              className="hover:text-[#a8fbd3] transition-colors text-white cursor-pointer bg-transparent border-none"
              data-hover="true"
            >
              {(t.nav as any)[key]}
            </button>
          ))}
          <LanguageToggle current={lang} onChange={setLang} />
        </div>

        <button 
          onClick={() => scrollToSection('tickets')}
          className="hidden md:inline-block border border-white px-8 py-3 text-xs font-bold tracking-widest uppercase hover:bg-white hover:text-black transition-all duration-300 text-white cursor-pointer bg-transparent"
          data-hover="true"
        >
          {t.nav.getTickets}
        </button>

        <div className="md:hidden flex items-center gap-4 z-50">
          <LanguageToggle current={lang} onChange={setLang} />
          <button 
            className="text-white relative w-10 h-10 flex items-center justify-center"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
             {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-30 bg-[#1a1b3b]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-8 md:hidden"
          >
             {Object.keys(t.nav).filter(k => k !== 'getTickets').map((key) => (
              <button
                key={key}
                onClick={() => scrollToSection(key)}
                className="text-4xl font-heading font-bold text-white hover:text-[#a8fbd3] transition-colors uppercase bg-transparent border-none"
              >
                {(t.nav as any)[key]}
              </button>
            ))}
            <button 
              onClick={() => scrollToSection('tickets')}
              className="mt-8 border border-white px-10 py-4 text-sm font-bold tracking-widest uppercase bg-white text-black"
            >
              {t.nav.getTickets}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="relative h-[100svh] min-h-[600px] flex flex-col items-center justify-center overflow-hidden px-4">
        <motion.div 
          style={{ y, opacity }}
          className="z-10 text-center flex flex-col items-center w-full max-w-6xl pb-24 md:pb-20"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="flex items-center gap-3 md:gap-6 text-xs md:text-base font-mono text-[#fcd34d] tracking-[0.2em] md:tracking-[0.3em] uppercase mb-4 bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm border border-white/5"
          >
            <span>{t.hero.location}</span>
            <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-[#4fb7b3] rounded-full animate-pulse"/>
            <span>{t.hero.date}</span>
          </motion.div>

          <div className="relative w-full flex justify-center items-center">
            <GradientText 
              text={t.title} 
              as="h1" 
              className="text-[12vw] md:text-[10vw] leading-[0.9] font-black tracking-tighter text-center" 
            />
          </div>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="text-base md:text-2xl font-light max-w-2xl mx-auto text-white/90 leading-relaxed mt-8 drop-shadow-lg px-4"
          >
            {t.subtitle}
          </motion.p>
        </motion.div>

        <div className="absolute bottom-12 md:bottom-16 left-0 w-full py-4 md:py-6 bg-white text-black z-20 overflow-hidden border-y-4 border-black shadow-[0_0_40px_rgba(255,255,255,0.4)]">
          <motion.div 
            className="flex w-fit will-change-transform"
            animate={{ x: "-50%" }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          >
            {[0, 1].map((key) => (
              <div key={key} className="flex whitespace-nowrap shrink-0">
                {[...Array(4)].map((_, i) => (
                  <span key={i} className="text-3xl md:text-7xl font-heading font-black px-8 flex items-center gap-4 uppercase">
                    {t.title} 2025 <span className="text-black text-2xl md:text-4xl">●</span> 
                    {lang === 'cn' ? '愿力觉醒' : lang === 'en' ? 'WISH AWAKENED' : '願いの覚醒'} <span className="text-black text-2xl md:text-4xl">●</span> 
                  </span>
                ))}
              </div>
            ))}
          </motion.div>
        </div>
      </header>

      <section id="story" className="relative z-10 py-20 md:py-32 bg-black/20 backdrop-blur-sm border-t border-white/10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-6 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-16 items-center">
            <div className="lg:col-span-6">
              <h2 className="text-4xl md:text-7xl font-heading font-bold mb-6 md:mb-8 leading-tight">
                {t.story.title}
              </h2>
              <p className="text-lg md:text-xl text-gray-200 mb-8 md:mb-12 font-light leading-relaxed">
                {t.story.desc}
              </p>
              
              <div className="space-y-6 md:space-y-8">
                {[
                  { icon: Train, title: t.story.entryTitle, desc: t.story.entryDesc },
                  { icon: Globe, title: t.story.residentsTitle, desc: t.story.residentsDesc },
                ].map((feature, i) => (
                  <div key={i} className="flex items-start gap-6">
                    <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/5">
                      <feature.icon className="w-6 h-6 text-[#4fb7b3]" />
                    </div>
                    <div>
                      <h4 className="text-lg md:text-xl font-bold mb-1 md:mb-2 font-heading">{feature.title}</h4>
                      <p className="text-sm text-gray-300 max-w-md">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 relative h-[400px] md:h-[600px] w-full">
              <div className="relative h-full w-full rounded-3xl overflow-hidden border border-white/10 group shadow-2xl">
                <img 
                  src="https://images.pexels.com/photos/1010519/pexels-photo-1010519.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
                  alt="City Concept" 
                  className="h-full w-full object-cover transition-transform duration-[1.5s] group-hover:scale-110" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10">
                  <div className="text-5xl md:text-8xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/0 opacity-50">01</div>
                  <div className="text-lg md:text-xl font-bold tracking-widest uppercase mt-2 text-white">IMPRESSION CITY</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 重构的嘉宾展示区域：流动滚动 */}
      <section id="residents" className="relative z-10 py-20 md:py-40 overflow-hidden bg-black/40 border-y border-white/5">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 mb-16">
          <h2 className="text-5xl md:text-9xl font-heading font-bold uppercase tracking-tighter">
             {t.nav.residents.split(' ')[0]} <br/> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#fcd34d] via-[#4fb7b3] to-[#a8fbd3]">
                SPECIAL GUESTS
              </span>
          </h2>
        </div>

        <div className="relative flex overflow-hidden">
          <motion.div 
            className="flex gap-12 px-6 will-change-transform"
            animate={{ x: [0, -3500] }}
            transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
          >
            {[...GUESTS, ...GUESTS].map((guest, idx) => (
              <motion.div
                key={`${guest.id}-${idx}`}
                onClick={() => setSelectedResident(guest)}
                className="relative group w-[450px] h-[600px] flex-shrink-0 cursor-pointer rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-500 hover:border-[#4fb7b3]/50"
                whileHover={{ y: -10, scale: 1.02 }}
                data-hover="true"
              >
                <img src={guest.image} alt={guest.name[lang]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                
                <div className="absolute bottom-0 left-0 right-0 p-8 transform transition-transform duration-500 translate-y-4 group-hover:translate-y-0">
                  <div className="mb-2 inline-block px-3 py-1 bg-[#4fb7b3] text-black text-[10px] font-bold uppercase tracking-wider rounded-full">
                    {guest.category[lang]}
                  </div>
                  <h3 className="text-3xl font-heading font-black text-white mb-2">{guest.name[lang]}</h3>
                  <p className="text-[#a8fbd3] text-xs font-mono uppercase tracking-[0.2em] mb-4">{guest.role[lang]}</p>
                  <p className="text-gray-400 text-sm line-clamp-2 font-light opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    {guest.description[lang]}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="tickets" className="relative z-10 py-20 md:py-32 px-4 md:px-6 bg-black/30 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-20">
             <h2 className="text-5xl md:text-9xl font-heading font-bold opacity-20 text-white uppercase">{t.tickets.title}</h2>
             <p className="text-[#a8fbd3] font-mono uppercase tracking-widest -mt-3 md:-mt-8 relative z-10 text-sm md:text-base">{t.tickets.subtitle}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.tickets.tiers.map((ticket: any, i: number) => {
              const isPurchasing = purchasingIndex === i;
              const isPurchased = purchasedIndex === i;
              const isDisabled = (purchasingIndex !== null) || (purchasedIndex !== null);
              const accentClass = i === 1 ? 'bg-[#4fb7b3]/10 border-[#4fb7b3]/50' : i === 2 ? 'bg-[#fcd34d]/10 border-[#fcd34d]/50' : 'bg-white/5';

              return (
                <motion.div
                  key={i}
                  whileHover={isDisabled ? {} : { y: -20 }}
                  className={`relative p-8 md:p-10 border border-white/10 backdrop-blur-md flex flex-col min-h-[450px] transition-colors duration-300 ${accentClass} ${isDisabled && !isPurchased ? 'opacity-50 grayscale' : ''}`}
                  data-hover={!isDisabled}
                >
                  <div className="flex-1">
                    <h3 className="text-2xl font-heading font-bold mb-4 text-white">{ticket.name}</h3>
                    <div className={`text-5xl font-bold mb-8 tracking-tighter ${i === 2 ? 'text-[#fcd34d]' : i === 1 ? 'text-[#4fb7b3]' : 'text-white'}`}>
                      {ticket.price}
                    </div>
                    <p className="text-gray-300 text-sm mb-8">{ticket.desc}</p>
                    <ul className="space-y-4 text-sm text-gray-200">
                      <li className="flex items-center gap-3"><Ticket className="w-5 h-5 text-gray-400" /> {t.nav.tickets}</li>
                      <li className="flex items-center gap-3"><MapPin className="w-5 h-5 text-gray-400" /> {t.hero.location}</li>
                      {i > 0 && <li className="flex items-center gap-3 text-white"><Sparkles className="w-5 h-5 text-[#fcd34d]" /> Special Badge</li>}
                    </ul>
                  </div>
                  
                  <button 
                    onClick={() => handlePurchase(i)}
                    disabled={isDisabled}
                    className={`w-full py-4 text-sm font-bold uppercase tracking-widest border border-white/20 transition-all duration-300 mt-8 group relative overflow-hidden
                      ${isPurchased ? 'bg-[#a8fbd3] text-black border-[#a8fbd3]' : 'text-white hover:bg-white hover:text-black'}
                    `}
                  >
                    <span className="relative z-10">
                      {isPurchasing ? t.tickets.purchasing : isPurchased ? t.tickets.purchased : t.tickets.buy}
                    </span>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 py-12 bg-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
             <div className="font-heading text-3xl font-bold tracking-tighter mb-4 text-white">{t.title}</div>
             <div className="text-xs font-mono text-gray-400 uppercase">{t.footer.author}</div>
          </div>
          <p className="text-xs text-white/30 font-mono">{t.footer.demo}</p>
        </div>
      </footer>

      <AIChat lang={lang} />

      <AnimatePresence>
        {selectedResident && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedResident(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md cursor-auto"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl bg-[#1a1b3b] border border-white/10 overflow-hidden flex flex-col md:flex-row shadow-2xl rounded-3xl"
            >
              <button onClick={() => setSelectedResident(null)} className="absolute top-6 right-6 z-20 p-3 bg-white/10 rounded-full text-white hover:scale-110 transition-transform"><X /></button>
              <div className="w-full md:w-1/2 h-[400px] md:h-auto relative overflow-hidden">
                <img src={selectedResident.image} alt={selectedResident.name[lang]} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a1b3b] via-transparent to-transparent md:bg-gradient-to-r" />
              </div>
              <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-center">
                  <div className="flex items-center gap-3 text-[#4fb7b3] mb-6">
                     <Calendar className="w-4 h-4" />
                     <span className="font-mono text-xs uppercase tracking-[0.3em] font-bold">{selectedResident.category[lang]}</span>
                  </div>
                  <h3 className="text-4xl md:text-6xl font-heading font-black uppercase mb-2 text-white">{selectedResident.name[lang]}</h3>
                  <p className="text-lg text-[#a8fbd3] font-black tracking-widest uppercase mb-8">{selectedResident.role[lang]}</p>
                  <p className="text-gray-300 leading-relaxed text-lg font-light mb-10 border-l-2 border-[#4fb7b3]/30 pl-6">{selectedResident.description[lang]}</p>
                  
                  {selectedResident.bilibili && (
                    <a 
                      href={selectedResident.bilibili} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between bg-white text-black px-10 py-5 rounded-full font-bold tracking-widest uppercase transition-all duration-300 hover:bg-[#a8fbd3] w-fit"
                      data-hover="true"
                    >
                      <span>{lang === 'cn' ? '个人主页' : 'PROFILE'}</span>
                      <ExternalLink className="ml-4 w-5 h-5 group-hover:rotate-45 transition-transform" />
                    </a>
                  )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
