
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { Globe, Menu, X, Calendar, Sparkles, Train, ExternalLink, Wind, User, LogIn, CheckCircle2, History, Camera, QrCode, Phone, MapPin, Store, Mic2, Megaphone, Ticket, Edit3, Image as ImageIcon, ChevronRight, FileText, ArrowRight, MessageCircle, Cat, ChevronDown, Lock, Unlock, FileSearch, Star, Settings, Cog, Radio, Heart, Plus, Minus, Palette } from 'lucide-react';
import FluidBackground from './components/FluidBackground';
import LanguageToggle from './components/LanguageToggle';
import AIChat from './components/AIChat';
import { ViewState, Language, NewsItem, Resident } from './types';
import { translations } from './translations';

// --- MOCK DATA ---

const MOCK_NEWS: NewsItem[] = [
  {
    id: 'n1',
    category: '公告',
    date: '2024.12.15',
    title: '关于2025接触季（5月）定档通知',
    excerpt: '哈雷彗星的尘埃带即将再次经过地球轨道。委员会确认，下一次愿力窗口期将于5月1日开启。请各位居民做好返程准备，清理飞行石上的苔藓。',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80'
  },
  {
    id: 'n2',
    category: '回顾',
    date: '2024.10.05',
    title: '猎户座流星雨庆典圆满落幕',
    excerpt: '超过3000名居民在旧剧场共同目睹了火流星划破夜空的瞬间。今年的庆典季愿力值达到了历史峰值，云端废墟的实体化程度提升了15%。',
    image: 'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?w=800&q=80'
  },
  {
    id: 'n3',
    category: '市集',
    date: '2024.09.20',
    title: '废墟集市摊主招募计划启动',
    excerpt: '想在石墙下开一家属于自己的魔法杂货铺吗？第12期市集摊主申请通道现已开启，寻找会发光的矿石商人与遗迹探险家。',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80'
  }
];

const GUESTS: Resident[] = [
  {
    id: 'g1',
    name: { cn: '演武大虎', en: 'Yanwu Tiger', jp: 'エンムタイガー' },
    role: { cn: '旧剧场指挥', en: 'Theater Conductor', jp: '劇場の指挥者' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: 'resource/lifurry-yanwu.jpg',
    description: {
      cn: '在被绿意覆盖的旧剧场里，他是唯一记得那架钢琴旋律的人。用镜头捕捉愿力，用快门记录永恒。',
      en: 'In the theater covered in green, he is the only one who remembers the melody of that old piano.',
      jp: '緑に覆われた旧劇場で、钢琴的メロディーを觉えている唯一の人。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g2',
    name: { cn: '银碳Gintan', en: 'Gintan', jp: 'ギンタン' },
    role: { cn: '风之使者', en: 'Wind Messenger', jp: '风の使者' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: 'resource/lifurry-yintan.jpg',
    description: {
      cn: '随着流星雨而至的顶级舞者，他的动作在草坪上划过，带起属于狸想城的温热季风。',
      en: 'A top dancer who arrives with the meteor shower, his moves carrying the warm monsoon of Liffury.',
      jp: '流星群と共に现れたトップダンサー。彼の动きはリフューリー前温かい季节风を运びます。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g3',
    name: { cn: '一块电鹿板', en: 'Circuit Deer', jp: '回路ジカ' },
    role: { cn: '石刻守护', en: 'Stone Guardian', jp: '石の守護者' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: 'resource/lifurry-dianlu.jpg',
    description: {
      cn: '守护着那些刻在古老石墙上的幻想。他负责将苔藓下的电磁波转化为城市跳动的心率。',
      en: 'Guarding the fantasies carved on old stone walls, converting waves into the city\'s pulse.',
      jp: '古い石壁に刻まれた幻想を守り、电磁波を街的鼓动に変える者。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g4',
    name: { cn: '魔法少年电池er', en: 'Battery-er', jp: '魔法少年バッテリー' },
    role: { cn: '飞行石同步', en: 'Aether Sync', jp: 'エーテル同期' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: 'resource/lifurry-dianchi.jpg',
    description: {
      cn: '寻找坠落飞行石的少年。他的镜头不仅能看清云海，还能听见流星划过空气的低鸣。',
      en: 'A young man searching for fallen flight stones. His lens hears the hum of shooting stars.',
      jp: '坠落した飞行石を探す少年。彼のレンズは流星的鸣き声を聞くことができます。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  }
];

// --- SUB-COMPONENTS (VIEWS) ---

const HomeView: React.FC<{ t: any; lang: Language; setView: (v: ViewState) => void; setSelectedResident: (r: Resident) => void }> = ({ t, lang, setView, setSelectedResident }) => {
  return (
    <div className="flex flex-col gap-0 pb-32">
      {/* Hero Section */}
      <section className="relative h-[100svh] min-h-[600px] flex flex-col items-center justify-center text-center px-6 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img src="resource/lifurry-main.jpg" alt="Background" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-white/20"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="flex items-center gap-6 text-sm md:text-lg font-mono text-emerald-900 tracking-[0.4em] uppercase mb-12 bg-white/60 px-10 py-5 rounded-full backdrop-blur-xl border border-white/50 shadow-sm"
          >
            <span className="flex items-center gap-2 font-black"><MapPin className="w-4 h-4 text-orange-400" />{t.hero.location}</span>
            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-ping"/>
            <span className="flex items-center gap-2 font-black"><Calendar className="w-4 h-4 text-orange-400" />{t.hero.date}</span>
          </motion.div>

          <h1 
            className="text-[clamp(3.5rem,10vw,12rem)] leading-[0.85] font-black tracking-tighter text-emerald-950 italic drop-shadow-lg select-none mb-12"
            style={{ WebkitTextStroke: '2px #ffffff' }}
          >
            {t.title}
          </h1>
          
          <p 
            className="text-xl md:text-3xl font-bold text-emerald-950 leading-relaxed font-zh tracking-widest mb-16"
            style={{ WebkitTextStroke: '1px #ffffff', textShadow: '0 0 10px rgba(255,255,255,0.5)' }}
          >
            {t.subtitle}
          </p>

          <button 
            onClick={() => setView('tickets')}
            className="group flex items-center gap-4 bg-emerald-900 text-white px-10 py-5 rounded-full font-heading font-black tracking-[0.2em] uppercase transition-all duration-300 hover:bg-orange-500 shadow-xl hover:scale-105"
          >
            <span>{t.home.buyNow}</span>
            <Sparkles className="w-5 h-5 text-orange-400 group-hover:rotate-45 transition-transform" />
          </button>
        </div>
      </section>

      {/* Story Preview Section (Integrated Style) */}
      <section className="py-24 px-6 border-b border-emerald-50 bg-white/40">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-end mb-12">
             <h2 className="text-4xl md:text-6xl font-heading font-black text-emerald-950 uppercase tracking-tighter">{t.home.storyTitle}</h2>
             <button onClick={() => setView('story')} className="group flex items-center gap-2 text-emerald-900 font-bold tracking-widest uppercase text-sm hover:text-orange-500 transition-colors">
               {t.home.readMore} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
             </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
             <div className="aspect-[16/9] rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white rotate-2 hover:rotate-0 transition-transform duration-500">
               <img src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200" alt="World" className="w-full h-full object-cover" />
             </div>
             <div className="space-y-6">
                <p className="text-xl md:text-2xl text-emerald-900/80 font-zh leading-relaxed italic text-justify">
                   {t.home.storyDesc}
                </p>
                <div className="flex gap-4">
                   <div className="bg-emerald-100 px-4 py-2 rounded-full text-xs font-black uppercase text-emerald-800 tracking-widest">Wish Power</div>
                   <div className="bg-orange-100 px-4 py-2 rounded-full text-xs font-black uppercase text-orange-800 tracking-widest">Cloud Ruins</div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Residents/Guests Section (Restored) */}
      <section className="py-24 overflow-hidden bg-emerald-50/20">
         <div className="max-w-[1600px] mx-auto px-10 mb-12 flex justify-between items-end">
            <h2 className="text-4xl md:text-5xl font-heading font-black text-emerald-950 uppercase tracking-tighter">
               {lang === 'cn' ? '嘉宾委员会' : 'GUEST COMMITTEE'}
            </h2>
            <div className="hidden md:block w-32 h-[2px] bg-emerald-900/10"></div>
         </div>
         
         <div className="relative flex overflow-hidden">
          <motion.div 
            className="flex gap-8 px-10 will-change-transform"
            animate={{ x: [0, -2500] }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          >
            {[...GUESTS, ...GUESTS, ...GUESTS].map((guest, idx) => (
              <motion.div
                key={`${guest.id}-${idx}`}
                onClick={() => setSelectedResident(guest)}
                className="relative group w-[220px] md:w-[360px] h-[380px] md:h-[520px] flex-shrink-0 cursor-pointer rounded-[3rem] overflow-hidden border-[4px] border-white bg-white shadow-xl shadow-emerald-900/10 transition-all duration-700 hover:-translate-y-4"
              >
                <img src={guest.image} alt={guest.name[lang]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-emerald-950/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <div className="mb-3 inline-flex items-center gap-2 px-4 py-1 bg-orange-500 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-full">
                    <Sparkles className="w-2.5 h-2.5 text-white" /> {guest.category[lang]}
                  </div>
                  <h3 className="text-2xl md:text-3xl font-heading font-black mb-2 group-hover:text-orange-400 transition-colors leading-none tracking-tighter">{guest.name[lang]}</h3>
                  <p className="text-emerald-400 text-[10px] font-mono uppercase tracking-[0.4em] mb-3 font-black">{guest.role[lang]}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Ticket Section (Restored Cards) */}
      <section className="py-24 px-6 bg-[#fdfdf9]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
             <h2 className="text-4xl md:text-5xl font-heading font-black text-emerald-950 uppercase tracking-tighter mb-4">{t.home.ticketTitle}</h2>
             <p className="text-orange-500 font-mono uppercase tracking-widest text-lg font-bold">{t.home.ticketDesc}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {t.tickets.tiers.map((ticket: any, i: number) => {
               const accentClass = i === 1 
                 ? 'border-orange-200 bg-orange-50/20 shadow-orange-900/5' 
                 : i === 2 
                   ? 'border-emerald-700 bg-emerald-50/40 ring-4 ring-emerald-100 shadow-emerald-900/10 scale-105 z-10' 
                   : 'border-emerald-50 bg-white shadow-emerald-900/5';
                
               return (
                 <div key={i} className={`relative p-8 border-[4px] backdrop-blur-3xl flex flex-col transition-all duration-500 rounded-[3rem] ${accentClass} hover:-translate-y-2`}>
                    <div className="flex-1">
                      <h3 className="text-2xl font-heading font-black text-emerald-950 uppercase italic mb-6">{ticket.name}</h3>
                      <div className="flex items-baseline gap-2 mb-6">
                         <span className={`text-5xl font-black ${i === 1 ? 'text-orange-600' : 'text-emerald-950'}`}>{ticket.price}</span>
                         {ticket.originalPrice && <span className="text-lg text-emerald-900/30 line-through font-bold">{ticket.originalPrice}</span>}
                      </div>
                      <p className="text-sm text-emerald-800/60 font-zh mb-6 border-b border-emerald-100 pb-4">{ticket.desc}</p>
                      <ul className="space-y-2">
                        {ticket.benefits.slice(0, 4).map((b: string, idx: number) => (
                           <li key={idx} className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {b}
                           </li>
                        ))}
                        {ticket.benefits.length > 4 && <li className="text-xs text-emerald-900/40 font-bold pl-5">... and more</li>}
                      </ul>
                    </div>
                    <button 
                      onClick={() => setView('tickets')}
                      className={`w-full py-4 text-xs font-black uppercase tracking-[0.3em] border-[2px] transition-all duration-300 mt-8 rounded-full ${i===2 ? 'bg-emerald-900 text-white border-emerald-900' : 'border-emerald-900 text-emerald-900 hover:bg-emerald-900 hover:text-white'}`}
                    >
                      {t.tickets.buy}
                    </button>
                 </div>
               );
            })}
          </div>
        </div>
      </section>

      {/* Archive / News Section */}
      <section className="py-24 px-6 bg-white border-t border-emerald-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-end mb-12">
             <h2 className="text-4xl font-heading font-black text-emerald-950 uppercase tracking-tighter">{t.home.newsTitle}</h2>
             <button onClick={() => setView('news')} className="text-emerald-900/50 hover:text-orange-500 transition-colors font-mono text-xs tracking-widest uppercase">
               {t.home.newsMore}
             </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {MOCK_NEWS.map((news, i) => (
               <div key={news.id} onClick={() => setView('news')} className="group cursor-pointer">
                  <div className="aspect-[4/3] rounded-[2rem] overflow-hidden mb-6 relative shadow-lg">
                     <img src={news.image} alt={news.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                     <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-emerald-900">
                        {news.category}
                     </div>
                  </div>
                  <h3 className="text-lg font-bold text-emerald-950 group-hover:text-orange-500 transition-colors line-clamp-1 mb-2">{news.title}</h3>
                  <p className="text-emerald-900/40 text-xs font-mono">{news.date}</p>
               </div>
             ))}
          </div>
        </div>
      </section>
    </div>
  );
};

// --- UNIQUE STORY COMPONENTS ---

// 1. Origin: Floating Island Layout
const StoryOrigin: React.FC<{ item: any; index: number }> = ({ item, index }) => {
  return (
    <div className="min-h-[90vh] flex flex-col items-center justify-center py-24 relative overflow-hidden">
      <div className="relative z-10 text-center max-w-4xl px-6">
        <div className="flex flex-col items-center gap-6 mb-12">
          <span className="text-9xl font-heading font-black text-emerald-900/20 select-none scale-150 absolute top-0">01</span>
          <motion.div
             initial={{ y: 20, opacity: 0 }}
             whileInView={{ y: 0, opacity: 1 }}
             viewport={{ once: true }}
             className="relative z-10"
          >
             <h2 className="text-5xl md:text-7xl font-heading font-black text-emerald-950 uppercase tracking-tighter mb-4">{item.title}</h2>
             <div className="w-24 h-1 bg-orange-500 mx-auto rounded-full" />
          </motion.div>
        </div>

        <div className="relative aspect-square w-full max-w-md mx-auto mb-16">
           <motion.div 
             animate={{ y: [0, -20, 0] }}
             transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
             className="w-full h-full rounded-full border-4 border-white shadow-2xl overflow-hidden relative z-10"
           >
              <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
           </motion.div>
           {/* Glow Effect */}
           <motion.div 
             animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
             transition={{ duration: 4, repeat: Infinity }}
             className="absolute inset-0 bg-emerald-400/30 blur-[60px] rounded-full -z-10"
           />
        </div>

        <motion.p 
           initial={{ opacity: 0 }}
           whileInView={{ opacity: 1 }}
           className="text-xl md:text-2xl font-zh text-emerald-900/80 leading-loose text-center max-w-2xl mx-auto"
        >
           {item.content}
        </motion.p>
      </div>
    </div>
  );
};

// 2. Entry: Split Archive Layout (Updated for default open + tab style)
const StoryEntry: React.FC<{ item: any; index: number }> = ({ item, index }) => {
  const [activeArchive, setActiveArchive] = useState<'aquariids' | 'orionids' | null>('aquariids');

  const toggleArchive = (id: 'aquariids' | 'orionids') => {
    setActiveArchive(activeArchive === id ? null : id);
  };

  const archives = item.archives || [];

  return (
    <div className="min-h-screen flex items-center py-24 bg-emerald-950 text-emerald-50 relative overflow-hidden clip-path-slant">
       {/* Background Streaks */}
       <div className="absolute inset-0 opacity-10">
          {[...Array(5)].map((_, i) => (
             <motion.div
               key={i}
               className="absolute h-[2px] bg-white rounded-full"
               style={{ 
                  top: `${Math.random() * 100}%`, 
                  left: '-10%', 
                  width: `${Math.random() * 300 + 100}px`,
                  rotate: '45deg' 
               }}
               animate={{ x: ['0vw', '120vw'], opacity: [0, 1, 0] }}
               transition={{ duration: Math.random() * 2 + 1, repeat: Infinity, delay: Math.random() * 2 }}
             />
          ))}
       </div>

       <div className="container mx-auto px-6 grid md:grid-cols-2 gap-16 items-start relative z-10">
          <div className="order-2 md:order-1 space-y-8 sticky top-24">
             <div className="flex items-baseline gap-4 text-orange-400">
                <span className="text-6xl font-black font-heading">02</span>
                <span className="text-sm font-mono tracking-widest uppercase">Trajectory Locked</span>
             </div>
             <h2 className="text-4xl md:text-6xl font-heading font-black text-white uppercase leading-none">{item.title}</h2>
             <p className="text-lg md:text-xl font-zh text-emerald-100/70 leading-relaxed text-justify border-l-2 border-orange-500/50 pl-6">
                {item.content}
             </p>
             
             {/* Archive Tabs */}
             <div className="pt-8">
               <div className="grid grid-cols-2 gap-4 mb-6">
                 {archives.map((arch: any) => {
                   const isActive = activeArchive === arch.id;
                   return (
                     <button
                       key={arch.id}
                       onClick={() => toggleArchive(arch.id)}
                       className={`text-left p-4 rounded-xl border-2 transition-all duration-300 relative overflow-hidden ${isActive ? 'bg-orange-500 border-orange-500 text-white' : 'bg-emerald-900/40 border-emerald-800 hover:border-orange-400/50 text-emerald-300'}`}
                     >
                       <div className="flex justify-between items-start mb-1">
                         {isActive ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4 opacity-50" />}
                         <span className="text-[9px] font-mono opacity-80 uppercase tracking-widest">{arch.date}</span>
                       </div>
                       <h4 className="font-heading font-bold text-xs uppercase leading-tight">{arch.title}</h4>
                     </button>
                   );
                 })}
               </div>

               <AnimatePresence mode="wait">
                 {activeArchive && (
                   <motion.div
                     key={activeArchive}
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -10 }}
                     className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-2xl shadow-2xl text-emerald-50 relative overflow-hidden"
                   >
                      <div className="absolute top-0 right-0 p-4 opacity-20">
                        <Star className="w-16 h-16 text-orange-400" />
                      </div>
                      <div className="text-[9px] font-mono text-orange-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Star className="w-3 h-3 fill-current" /> ARCHIVE_DECRYPTED // {activeArchive.toUpperCase()}
                      </div>
                      <div className="text-base font-zh leading-loose text-justify whitespace-pre-line">
                        {archives.find((a: any) => a.id === activeArchive)?.content}
                      </div>
                   </motion.div>
                 )}
               </AnimatePresence>
             </div>
          </div>

          <div className="order-1 md:order-2 relative">
             <div className="aspect-[3/4] rounded-tr-[5rem] rounded-bl-[5rem] overflow-hidden border-2 border-emerald-500/30 relative">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover opacity-80 mix-blend-luminosity hover:mix-blend-normal transition-all duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6">
                   <Train className="w-12 h-12 text-orange-500 mb-4" />
                   <p className="font-mono text-xs text-orange-400 tracking-[0.2em] uppercase">Departing: 2025.05.01</p>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};

// 3. Residents: Identity Card Layout (Refactored for 2 Characters)
const StoryResidents: React.FC<{ item: any; index: number }> = ({ item, index }) => {
  const characters = item.profiles || [];
  // Use distinct placeholder images for Yun Li (light) and Wu Li (dark)
  const charImages = [
    'https://images.unsplash.com/photo-1542353436-312f0e1f67ff?w=800&q=80', // Cloud/Pilot vibe
    'https://images.unsplash.com/photo-1517502166878-35c93c0082f5?w=800&q=80'  // Mist/Blueprint vibe
  ];

  return (
    <div className="min-h-screen flex items-center py-24 bg-[#f4f4ef]">
       <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-16 items-start">
             {/* Left Text */}
             <div className="w-full lg:w-1/3 space-y-8 sticky top-32 h-fit">
                <span className="text-8xl font-heading font-black text-emerald-900/10 block">03</span>
                <h2 className="text-5xl font-heading font-black text-emerald-950 uppercase tracking-tighter">{item.title}</h2>
                <div className="h-1 w-20 bg-emerald-900"></div>
                <p className="text-xl font-zh text-emerald-900/70 leading-relaxed text-justify">
                   {item.content}
                </p>
             </div>

             {/* Right Cards Collage - Refactored for 2 Cards */}
             <div className="w-full lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-10">
                {characters.map((char: any, i: number) => (
                   <div key={i} className="group perspective">
                     <motion.div
                       initial={{ opacity: 0, y: 50, rotateX: 0 }}
                       whileInView={{ opacity: 1, y: 0 }}
                       transition={{ delay: i * 0.2 }}
                       className={`relative bg-[#f0f0e8] p-6 shadow-2xl border-[1px] border-emerald-900/10 min-h-[500px] flex flex-col transition-all duration-500 group-hover:shadow-emerald-900/20 group-hover:-translate-y-2 group-hover:rotate-1`}
                       style={{ transformStyle: 'preserve-3d' }}
                     >
                        {/* Paper Texture Overlay */}
                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-multiply" />
                        
                        {/* Stamp */}
                        <div className="absolute top-4 right-4 z-10 opacity-60 mix-blend-multiply rotate-[-12deg] border-4 border-red-800 text-red-800 px-2 py-1 font-black text-[10px] uppercase tracking-widest">
                           {char.tag}
                        </div>

                        {/* Photo */}
                        <div className="aspect-[3/4] bg-white mb-6 p-2 shadow-sm rotate-1 group-hover:rotate-0 transition-transform duration-500">
                           <div className="w-full h-full overflow-hidden grayscale contrast-125 group-hover:grayscale-0 transition-all duration-700">
                              <img src={charImages[i]} alt={char.name} className="w-full h-full object-cover" />
                           </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 flex flex-col relative z-10">
                           <div className="border-b-2 border-emerald-900/20 pb-4 mb-4">
                              <h3 className="text-2xl font-heading font-black text-emerald-950 uppercase">{char.name}</h3>
                              <p className="text-orange-600 font-mono text-xs uppercase tracking-widest mt-1">{char.role}</p>
                           </div>
                           <p className="text-emerald-900/70 font-zh text-sm leading-loose italic text-justify">
                              {char.desc}
                           </p>
                        </div>
                     </motion.div>
                   </div>
                ))}
             </div>
          </div>
       </div>
    </div>
  );
};

// 4. Art: Parallax Window Layout (Steampunk)
const StoryArt: React.FC<{ item: any; index: number }> = ({ item, index }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 360]);

  return (
    <div ref={ref} className="min-h-screen relative flex items-center justify-center overflow-hidden">
       {/* Fixed Parallax Background Area */}
       <div className="absolute inset-0 z-0">
          <motion.img 
            src={item.image} 
            alt={item.title} 
            className="w-full h-full object-cover grayscale-[0.2] contrast-125 scale-110" 
            style={{ y: useTransform(scrollYProgress, [0, 1], [-100, 100]) }}
          />
          {/* Overlay to ensure text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/40 to-transparent" />
       </div>

       {/* Floating Glass Content */}
       <motion.div 
         initial={{ opacity: 0, x: -50 }}
         whileInView={{ opacity: 1, x: 0 }}
         className="relative z-10 container mx-auto px-6"
       >
          <div className="max-w-3xl text-white">
             <motion.div style={{ rotate }} className="absolute -top-24 -left-24 text-white/10 -z-10">
                <Cog className="w-64 h-64" />
             </motion.div>
             
             <span className="text-orange-400 font-mono tracking-widest uppercase mb-4 block">Aesthetics_Config_v4.0</span>
             <h2 className="text-5xl md:text-7xl font-heading font-black uppercase mb-8 leading-none drop-shadow-lg">{item.title}</h2>
             <div className="bg-black/20 backdrop-blur-md p-8 border-l-4 border-orange-500">
                <p className="font-zh text-xl md:text-2xl text-white/90 leading-relaxed shadow-black drop-shadow-md whitespace-pre-line">
                   {item.content}
                </p>
             </div>
          </div>
       </motion.div>
    </div>
  );
};

// 5. Events: Vertical Timeline Layout
const StoryEvents: React.FC<{ item: any; index: number }> = ({ item, index }) => {
  const events = item.list || [];
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleEvent = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const eventBackgrounds = [
    'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=800&q=80', // May: Nature/Mist
    'https://images.unsplash.com/photo-1533174072545-e8d4aa97edf9?w=800&q=80', // Oct: Night/Lights
    'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=800&q=80'  // Unknown: Party/Indoor
  ];

  return (
    <div className="min-h-screen bg-[#fdfdf9] py-24 relative flex flex-col justify-center overflow-hidden">
       <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-24">
             <span className="text-9xl font-heading font-black text-emerald-900/20 block -mb-10 relative z-0">05</span>
             <h2 className="text-5xl md:text-6xl font-heading font-black text-emerald-950 uppercase relative z-10">{item.title}</h2>
          </div>

          <div className="relative max-w-4xl mx-auto">
             {/* Central Line */}
             <div className="absolute left-[20px] md:left-1/2 top-0 bottom-0 w-[2px] bg-emerald-900/10 md:-translate-x-1/2" />
             
             <div className="space-y-16 md:space-y-24">
                {events.map((ev: any, i: number) => {
                   const isEven = i % 2 === 0;
                   const isExpanded = expandedId === ev.id;

                   return (
                      <div key={ev.id} className={`relative flex flex-col md:flex-row gap-8 md:gap-16 items-start md:items-center ${!isEven ? 'md:flex-row-reverse' : ''}`}>
                         
                         {/* Timeline Node (Mobile: Left, Desktop: Center) */}
                         <div className="absolute left-[11px] md:left-1/2 top-0 md:top-8 w-5 h-5 md:-translate-x-1/2 z-20 flex items-center justify-center">
                            <div className="w-3 h-3 bg-orange-500 rounded-full animate-ping absolute" />
                            <div className="w-5 h-5 bg-white border-4 border-emerald-900 rounded-full relative z-10" />
                         </div>

                         {/* Content Card */}
                         <motion.div 
                           layout
                           initial={{ opacity: 0, x: isEven ? -50 : 50 }}
                           whileInView={{ opacity: 1, x: 0 }}
                           transition={{ duration: 0.6 }}
                           className={`pl-12 md:pl-0 flex-1 w-full ${!isEven ? 'md:text-left' : 'md:text-right'}`}
                         >
                            <div className="relative">
                               <div className={`text-6xl md:text-8xl font-black font-heading text-emerald-900/5 absolute -top-10 ${!isEven ? 'left-0' : 'right-0'}`}>
                                  {ev.monthLabel}
                               </div>
                               <motion.div 
                                 layout
                                 onClick={() => toggleEvent(ev.id)}
                                 className={`p-8 bg-white border shadow-xl rounded-[2rem] cursor-pointer transition-all relative z-10 overflow-hidden ${isExpanded ? 'border-orange-400 ring-4 ring-orange-100' : 'border-emerald-100 hover:border-orange-200'} ${!isEven ? 'rounded-tl-none' : 'rounded-tr-none'}`}
                               >
                                  {/* Background Image Layer */}
                                  <div className="absolute inset-0 z-0 pointer-events-none">
                                     <img src={eventBackgrounds[i % eventBackgrounds.length]} className="w-full h-full object-cover opacity-10 transition-opacity duration-500 group-hover:opacity-20" alt="Event Vibe" />
                                     <div className="absolute inset-0 bg-gradient-to-br from-white/95 via-white/80 to-white/40" />
                                  </div>

                                  <motion.div layout="position" className="relative z-10">
                                    <div className="flex items-center gap-4 mb-4 text-emerald-900 justify-between">
                                       <div className={`flex items-center gap-3 ${!isEven ? '' : 'md:flex-row-reverse'}`}>
                                          <span className="text-3xl font-black font-mono tracking-tighter">{ev.month}</span>
                                          <div className="h-8 w-[1px] bg-emerald-200" />
                                          <span className="text-xs font-bold uppercase tracking-widest text-orange-500">{ev.subtitle}</span>
                                       </div>
                                       <div className="text-emerald-400 p-2 rounded-full bg-emerald-50/50">
                                          <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.3 }}>
                                             <ChevronDown className="w-6 h-6" />
                                          </motion.div>
                                       </div>
                                    </div>
                                    
                                    <h3 className="text-2xl font-heading font-black text-emerald-950 uppercase mb-2">{ev.title}</h3>
                                  </motion.div>
                                  
                                  <AnimatePresence>
                                    {isExpanded && (
                                      <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="overflow-hidden relative z-10"
                                      >
                                        <div className="pt-6 border-t border-emerald-50/50 mt-4">
                                          <div className={`flex flex-wrap gap-2 mb-6 text-[10px] font-mono uppercase tracking-wider ${!isEven ? 'justify-start' : 'justify-end md:justify-start'}`}>
                                             <span className="border border-emerald-200/50 px-2 py-1 rounded bg-white/50 text-emerald-800 font-bold backdrop-blur-sm">{ev.meta.theme}</span>
                                             <span className="border border-emerald-200/50 px-2 py-1 rounded bg-white/50 text-emerald-800 font-bold backdrop-blur-sm">{ev.meta.scale}</span>
                                             <span className="border border-emerald-200/50 px-2 py-1 rounded bg-white/50 text-emerald-800 font-bold backdrop-blur-sm">{ev.meta.feature}</span>
                                          </div>

                                          <p className="text-emerald-900/80 font-zh text-sm leading-loose text-justify font-medium">
                                             {ev.desc}
                                          </p>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                               </motion.div>
                            </div>
                         </motion.div>

                         {/* Empty Space for alignment */}
                         <div className="flex-1 hidden md:block" />
                      </div>
                   );
                })}
             </div>
          </div>
       </div>
    </div>
  );
};

const StoryView: React.FC<{ t: any }> = ({ t }) => {
  const images = [
    'https://images.unsplash.com/photo-1596395817757-9dbd5225381a?w=1200', // Origin
    'https://images.unsplash.com/photo-1534272107487-73b320247657?w=1200', // Entry (Comet)
    'https://images.unsplash.com/photo-1627916607164-7b5267b5056d?w=1200', // Residents (Furry/Fantasy) - Not used in new component
    'https://images.unsplash.com/photo-1615873968403-89e06185233e?w=1600', // Art (Steampunk/Ghibli) - Updated to be more scenic/industrial
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200', // Events
  ];

  const sections = [
    { ...t.story.origin, image: images[0] },
    { ...t.story.entry, image: images[1], secret: t.story.entry.secretTitle ? { title: t.story.entry.secretTitle, content: t.story.entry.secretContent } : null },
    { ...t.story.residents, image: images[2] },
    { ...t.story.art, image: images[3] },
    { ...t.story.events, image: images[4] },
  ];

  return (
    <div className="pt-0">
      {/* Intro Header */}
      <div className="h-[60vh] flex flex-col items-center justify-center text-center px-6 sticky top-0 -z-10 opacity-40">
        <h1 className="text-[12vw] font-heading font-black text-emerald-900/20 select-none leading-none tracking-tighter">ARCHIVE</h1>
      </div>

      <div className="relative z-10 bg-[#fdfdf9] rounded-t-[3rem] shadow-[0_-20px_60px_rgba(0,0,0,0.05)] pt-24 -mt-[20vh] border-t border-white">
         <div className="max-w-4xl mx-auto px-6 text-center mb-32">
            <h1 className="text-6xl md:text-8xl font-heading font-black text-emerald-950 mb-8">{t.nav.story}</h1>
            <p className="text-xl md:text-2xl text-emerald-900/60 font-zh leading-relaxed italic">{t.story.intro.content}</p>
            <div className="mt-16 animate-bounce text-orange-500 flex flex-col items-center gap-2 opacity-50">
               <span className="text-[10px] uppercase tracking-[0.3em] font-bold">Scroll to Explore</span>
               <ChevronDown />
            </div>
         </div>

         {/* Module 1: Origin */}
         <StoryOrigin item={sections[0]} index={0} />
         
         {/* Module 2: Entry */}
         <StoryEntry item={sections[1]} index={1} />

         {/* Module 3: Residents (Updated) */}
         <StoryResidents item={sections[2]} index={2} />

         {/* Module 4: Art (Updated) */}
         <StoryArt item={sections[3]} index={3} />

         {/* Module 5: Events (Updated) */}
         <StoryEvents item={sections[4]} index={4} />
         
         <div className="h-48 flex items-center justify-center bg-[#fdfdf9]">
            <p className="text-emerald-900/30 font-mono text-sm uppercase tracking-widest flex items-center gap-2">
               <CheckCircle2 className="w-4 h-4" /> End of Archive
            </p>
         </div>
      </div>
    </div>
  );
};

const NewsView: React.FC<{ t: any }> = ({ t }) => {
  return (
    <div className="max-w-5xl mx-auto px-6 pt-32 pb-32">
      <div className="mb-20">
         <h1 className="text-6xl md:text-8xl font-heading font-black text-emerald-950 mb-4">{t.news.title}</h1>
         <p className="text-emerald-900/40 font-mono tracking-widest text-lg uppercase">{t.news.subtitle}</p>
      </div>

      <div className="flex flex-col gap-12">
        {MOCK_NEWS.map((news, i) => (
          <motion.div 
            key={news.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex flex-col md:flex-row gap-8 items-stretch bg-white/60 p-6 rounded-[2.5rem] border border-emerald-50 hover:bg-white hover:shadow-xl hover:shadow-emerald-900/5 transition-all group cursor-pointer"
          >
            <div className="w-full md:w-1/3 aspect-[4/3] rounded-[2rem] overflow-hidden shrink-0">
               <img src={news.image} alt={news.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            </div>
            <div className="flex-1 flex flex-col justify-center py-4 pr-4">
               <div className="flex items-center gap-4 mb-4">
                  <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{news.category}</span>
                  <span className="text-emerald-900/30 text-xs font-mono">{news.date}</span>
               </div>
               <h3 className="text-2xl font-bold text-emerald-950 mb-4 group-hover:text-orange-500 transition-colors">{news.title}</h3>
               <p className="text-emerald-900/60 font-zh leading-relaxed line-clamp-3">{news.excerpt}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const ProfileView: React.FC<{ t: any; user: any; setUser: any; setView: (v: ViewState) => void }> = ({ t, user, setUser, setView }) => {
  const [activeTab, setActiveTab] = useState<'id' | 'tickets' | 'apps'>('id');
  const [isEditing, setIsEditing] = useState(false);
  const [tempUser, setTempUser] = useState(user);

  const tabs = [
    { id: 'id', icon: User, label: t.profile.tabs.id },
    { id: 'tickets', icon: Ticket, label: t.profile.tabs.tickets },
    { id: 'apps', icon: FileText, label: t.profile.tabs.apps },
  ];

  const handleSave = () => {
    setUser(tempUser);
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pt-32 pb-32 min-h-screen">
      <h1 className="text-5xl md:text-7xl font-heading font-black text-emerald-950 mb-12">{t.profile.title}</h1>

      <div className="flex gap-4 mb-12 overflow-x-auto pb-4 scrollbar-none">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold tracking-wider transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-emerald-900 text-white shadow-lg' 
                : 'bg-white/50 text-emerald-900/50 hover:bg-emerald-100'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white/80 backdrop-blur-xl rounded-[3rem] p-8 md:p-12 border border-emerald-50 shadow-2xl shadow-emerald-900/5 min-h-[500px]">
        {activeTab === 'id' && (
          <div className="flex flex-col md:flex-row gap-12 items-center md:items-start">
             <div className="relative group">
                <div className="w-48 h-48 md:w-64 md:h-64 rounded-[2rem] overflow-hidden border-8 border-white shadow-xl bg-emerald-100">
                   {/* Placeholder Avatar */}
                   <div className="w-full h-full flex items-center justify-center bg-emerald-200 text-emerald-900/20">
                      <User className="w-20 h-20" />
                   </div>
                </div>
                {isEditing && (
                  <button className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-[1.5rem] m-2">
                    <ImageIcon className="w-8 h-8" />
                  </button>
                )}
             </div>

             <div className="flex-1 w-full space-y-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-900/40">{t.profile.card.nameLabel}</label>
                   {isEditing ? (
                     <input 
                       value={tempUser.name} 
                       onChange={e => setTempUser({...tempUser, name: e.target.value})}
                       className="w-full text-3xl font-bold bg-emerald-50 px-4 py-2 rounded-xl text-emerald-950 outline-none focus:ring-2 ring-orange-200"
                     />
                   ) : (
                     <div className="text-4xl font-black text-emerald-950 font-heading">{user.name}</div>
                   )}
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-900/40">{t.profile.card.raceLabel}</label>
                   {isEditing ? (
                     <input 
                       value={tempUser.race} 
                       onChange={e => setTempUser({...tempUser, race: e.target.value})}
                       className="w-full text-xl font-bold bg-emerald-50 px-4 py-2 rounded-xl text-emerald-950 outline-none focus:ring-2 ring-orange-200"
                     />
                   ) : (
                     <div className="text-xl font-bold text-emerald-800 tracking-widest">{user.race}</div>
                   )}
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-900/40">{t.profile.card.bioLabel}</label>
                   {isEditing ? (
                     <textarea 
                       value={tempUser.bio} 
                       onChange={e => setTempUser({...tempUser, bio: e.target.value})}
                       className="w-full text-base bg-emerald-50 px-4 py-2 rounded-xl text-emerald-950 outline-none focus:ring-2 ring-orange-200 h-32 resize-none"
                     />
                   ) : (
                     <div className="text-lg text-emerald-900/70 font-zh italic border-l-4 border-orange-200 pl-4 py-2">{user.bio}</div>
                   )}
                </div>

                <div className="pt-4">
                  {isEditing ? (
                    <button onClick={handleSave} className="bg-orange-500 text-white px-8 py-3 rounded-full font-bold tracking-widest shadow-lg hover:bg-orange-600 transition-colors">
                      {t.profile.card.save}
                    </button>
                  ) : (
                    <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 text-emerald-900/50 hover:text-emerald-900 font-bold tracking-widest text-sm uppercase">
                      <Edit3 className="w-4 h-4" /> {t.profile.card.edit}
                    </button>
                  )}
                </div>
             </div>
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-emerald-900/30 gap-4">
             <Ticket className="w-16 h-16 opacity-50" />
             <p className="font-zh text-lg">{t.profile.tickets.empty}</p>
             <button className="text-orange-500 underline text-sm tracking-widest font-bold uppercase hover:text-orange-600">
               {t.profile.tickets.history}
             </button>
          </div>
        )}

        {activeTab === 'apps' && (
          <div className="grid gap-6">
             {[
               { id: 'market', icon: Store },
               { id: 'kol', icon: Megaphone },
               { id: 'creator', icon: Palette },
               { id: 'volunteer', icon: Heart }
             ].map(app => (
               <div key={app.id} className="flex items-center justify-between p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100 hover:border-orange-200 transition-colors">
                  <div className="flex items-center gap-6">
                     <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm text-emerald-800">
                        <app.icon className="w-8 h-8" />
                     </div>
                     <div>
                        <h3 className="text-xl font-bold text-emerald-950 mb-1">{t.profile.apps[app.id].title}</h3>
                        <p className="text-sm text-emerald-900/50 font-zh">{t.profile.apps[app.id].desc}</p>
                     </div>
                  </div>
                  <button className="px-6 py-2 bg-emerald-200/50 text-emerald-900 font-bold rounded-full text-xs uppercase tracking-widest hover:bg-emerald-900 hover:text-white transition-colors">
                    {t.profile.apps.apply}
                  </button>
               </div>
             ))}
          </div>
        )}
      </div>

      {/* Notice Section */}
      <AnimatePresence>
        {activeTab === 'id' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ delay: 0.2 }}
            className="mt-8 p-6 rounded-3xl bg-orange-50/80 border border-orange-100 flex gap-4 items-start"
          >
            <div className="p-2 bg-orange-100 rounded-full text-orange-500 mt-1">
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-sm md:text-base text-orange-900/80 font-zh leading-relaxed pt-1">
              {t.profile.notice.pre}
              <button 
                onClick={() => setView('tickets')}
                className="mx-1 font-bold underline decoration-2 underline-offset-4 decoration-orange-300 hover:text-orange-600 hover:decoration-orange-500 transition-all cursor-pointer"
              >
                {t.profile.notice.link}
              </button>
              {t.profile.notice.post}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TicketView: React.FC<{ t: any; onBuy: () => void }> = ({ t, onBuy }) => {
  const tierImages = [
    'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800&q=80', // Nature/Green
    'https://images.unsplash.com/photo-1502481851512-e9e2529bfbf9?w=800&q=80', // Warm/Orange
    'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=800&q=80'  // Night/Starry
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 pt-32 pb-32">
       {/* Event Info Header */}
       <motion.div 
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         className="bg-white/80 backdrop-blur-xl rounded-[3rem] p-8 md:p-12 shadow-2xl border border-emerald-50 mb-24 flex flex-col md:flex-row gap-12 items-center relative overflow-hidden"
       >
          <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-emerald-50/50 to-transparent -z-10" />
          
          <div className="flex-1 space-y-8 relative z-10">
             <div>
                <span className="text-orange-500 font-mono tracking-[0.2em] font-bold text-xs uppercase mb-2 block flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> {t.tickets.eventInfo.season}
                </span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black text-emerald-950 uppercase leading-none tracking-tighter mb-6">
                  {t.tickets.eventInfo.title}
                </h1>
                <p className="text-xl md:text-2xl text-emerald-800/60 font-zh italic border-l-4 border-orange-400 pl-6 leading-relaxed">
                   {t.tickets.eventInfo.quote}
                </p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100/50 hover:border-emerald-200 transition-colors">
                   <div className="flex items-center gap-3 text-emerald-900 font-bold mb-2">
                      <Calendar className="w-5 h-5 text-orange-500" />
                      <span>{t.tickets.eventInfo.date}</span>
                   </div>
                   <p className="text-sm text-emerald-900/50 font-mono pl-8">{t.tickets.eventInfo.duration}</p>
                </div>
                <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100/50 hover:border-emerald-200 transition-colors">
                   <div className="flex items-center gap-3 text-emerald-900 font-bold mb-2">
                      <MapPin className="w-5 h-5 text-orange-500" />
                      <span>{t.tickets.eventInfo.location}</span>
                   </div>
                   <p className="text-sm text-emerald-900/50 font-mono pl-8">{t.tickets.eventInfo.address}</p>
                </div>
             </div>
          </div>

          <div className="w-full md:w-5/12 aspect-[4/3] rounded-[2.5rem] overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-700 relative group border-8 border-white">
             <img src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80" alt="Hotel" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
             <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
          </div>
       </motion.div>

       <div className="text-center mb-16 md:mb-20 relative">
          <h2 className="text-4xl md:text-5xl font-heading font-black opacity-20 text-emerald-950 uppercase select-none leading-none tracking-tighter italic">{t.tickets.title}</h2>
          <p className="text-orange-500 font-mono uppercase tracking-[0.4em] -mt-5 md:-mt-6 relative z-10 text-xl md:text-3xl font-black italic">{t.tickets.subtitle}</p>
       </div>
       
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-10 items-stretch">
         {t.tickets.tiers.map((ticket: any, i: number) => {
           const accentClass = i === 1 
             ? 'border-orange-200 bg-orange-50/20 shadow-orange-900/5' 
             : i === 2 
               ? 'border-emerald-700 bg-emerald-50/40 ring-4 ring-emerald-100 shadow-emerald-900/10 scale-105 z-10' 
               : 'border-emerald-50 bg-white shadow-emerald-900/5';

           return (
             <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`relative border-[4px] backdrop-blur-3xl flex flex-col transition-all duration-500 rounded-[3.5rem] overflow-hidden ${accentClass}`}
             >
               {/* Top Gradient Image */}
               <div className="absolute top-0 left-0 right-0 h-64 z-0 pointer-events-none">
                  <img 
                    src={tierImages[i]} 
                    alt="Tier Theme" 
                    className="w-full h-full object-cover opacity-60"
                    style={{ maskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)' }}
                  />
               </div>

               <div className="relative z-10 p-8 md:p-12 flex flex-col h-full mt-8">
                 <div className="flex-1">
                   <div className="flex justify-between items-center mb-8">
                      <h3 className="text-2xl md:text-3xl font-heading font-black text-emerald-950 uppercase tracking-tighter italic drop-shadow-sm">{ticket.name}</h3>
                      {i === 2 && <span className="text-[10px] font-black uppercase px-4 py-1.5 bg-emerald-900 text-white rounded-full flex items-center gap-2 shadow-lg"><Sparkles className="w-3 h-3 text-orange-400" /> ELITE</span>}
                   </div>
                   
                   <div className="mb-10 flex flex-col gap-2">
                     <div className="flex items-baseline gap-4">
                       <span className={`text-6xl md:text-7xl font-black leading-none ${i === 1 ? 'text-orange-600' : 'text-emerald-950'}`}>
                         {ticket.price}
                       </span>
                       {ticket.priceLabel && (
                         <span className="text-[10px] font-black uppercase text-orange-500 bg-orange-100/50 px-2 py-0.5 rounded-full">
                           {ticket.priceLabel}
                         </span>
                       )}
                     </div>
                     {ticket.originalPrice && (
                       <span className="text-xl md:text-2xl font-bold text-emerald-950/20 line-through tracking-widest ml-1">
                         {ticket.originalPrice}
                       </span>
                     )}
                     <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-950/30 ml-1">/ PER COLLECTOR</span>
                   </div>
                   <p className="text-base text-emerald-800/60 mb-8 font-zh italic leading-relaxed border-b border-emerald-100 pb-6">{ticket.desc}</p>
                   <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-900/30 mb-4">WISHES & RELICS INCLUDED:</p>
                      <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
                         {ticket.benefits.map((benefit: string, bIdx: number) => (
                           <li key={bIdx} className="flex items-start gap-2 group text-sm md:text-base text-emerald-950/80 font-bold leading-tight">
                              <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${i === 2 ? 'text-orange-400' : 'text-emerald-500'}`} />
                              <span className="font-zh">{benefit}</span>
                           </li>
                         ))}
                      </ul>
                   </div>
                 </div>
                 <button onClick={onBuy} className="w-full py-5 md:py-6 text-[10px] font-black uppercase tracking-[0.5em] border-[4px] border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white transition-all duration-500 mt-12 rounded-full shadow-lg bg-white/50 backdrop-blur-sm">
                   {t.tickets.buy}
                 </button>
               </div>
             </motion.div>
           );
         })}
       </div>
    </div>
  );
};

// --- AUTH MODAL (UPDATED: FORM ON LEFT, QR ON RIGHT) ---

const AuthModal: React.FC<{ isOpen: boolean; onClose: () => void; t: any; lang: Language; onLogin: () => void }> = ({ isOpen, onClose, t, lang, onLogin }) => {
  const [showCountrySelect, setShowCountrySelect] = useState(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-yellow-950/80 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="w-full max-w-4xl bg-[#FFFDF5] rounded-[3rem] relative overflow-hidden shadow-2xl flex flex-col md:flex-row border-[8px] border-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={onClose} className="absolute top-6 right-6 z-20 text-yellow-900/40 hover:text-orange-500 transition-colors" aria-label="Close">
              <X className="w-6 h-6" />
            </button>

            {/* Left Side: Login Form (Swapped Position) */}
            <div className="w-full md:w-1/2 p-10 md:p-14 flex flex-col relative md:border-r border-yellow-100">
              <div className="mb-8">
                <h2 className="text-3xl font-heading font-black text-yellow-950 mb-2 uppercase italic tracking-tighter">{t.auth.title}</h2>
                <p className="text-sm text-yellow-900/60 font-zh italic leading-relaxed">{t.auth.desc}</p>
              </div>

              <div className="space-y-4 mb-8">
                {/* Phone Input with Country Code */}
                <div className="relative flex items-center bg-white border-2 border-yellow-300 rounded-2xl focus-within:border-yellow-500 focus-within:ring-2 focus-within:ring-yellow-200/50 transition-all overflow-visible z-20">
                   <div className="relative">
                      <button 
                        onClick={() => setShowCountrySelect(!showCountrySelect)}
                        className="flex items-center gap-1 pl-5 pr-3 text-yellow-900 font-bold text-sm border-r border-yellow-100 h-14 hover:bg-yellow-50/50 transition-colors"
                      >
                         +86 <ChevronDown size={14} className={`transition-transform duration-300 ${showCountrySelect ? 'rotate-180' : ''}`} />
                      </button>
                      
                      <AnimatePresence>
                        {showCountrySelect && (
                           <motion.div 
                             initial={{ opacity: 0, y: 10 }}
                             animate={{ opacity: 1, y: 0 }}
                             exit={{ opacity: 0, y: 10 }}
                             className="absolute top-full left-0 mt-2 w-32 bg-white border-2 border-yellow-200 rounded-xl shadow-xl overflow-hidden py-2"
                           >
                             <div className="px-4 py-2 hover:bg-yellow-50 cursor-pointer text-sm font-bold text-yellow-900 flex items-center gap-2">
                               <span>🇨🇳</span> +86
                             </div>
                           </motion.div>
                        )}
                      </AnimatePresence>
                   </div>
                   <input 
                      type="text" 
                      placeholder={t.auth.username}
                      className="w-full bg-transparent px-4 py-4 outline-none text-yellow-900 font-zh italic placeholder:text-yellow-900/30 text-lg"
                    />
                </div>

                {/* Verification Code Input with Integrated Button */}
                <div className="relative flex items-center bg-white border-2 border-yellow-300 rounded-2xl focus-within:border-yellow-500 focus-within:ring-2 focus-within:ring-yellow-200/50 transition-all z-10">
                  <input 
                    type="text" 
                    placeholder={t.auth.code}
                    className="flex-1 bg-transparent pl-6 pr-28 py-4 outline-none text-yellow-900 font-zh italic placeholder:text-yellow-900/30 text-lg"
                  />
                  <button className="absolute right-2 top-2 bottom-2 px-5 bg-yellow-400 text-yellow-950 font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-yellow-500 hover:text-white transition-all shadow-sm whitespace-nowrap">
                    {t.auth.sendCode}
                  </button>
                </div>
                
                <button 
                  onClick={() => { onLogin(); onClose(); }}
                  className="w-full bg-yellow-900 text-white py-5 rounded-full font-black tracking-[0.3em] uppercase hover:bg-orange-600 transition-all shadow-lg mt-4"
                >
                  {t.auth.submit}
                </button>
              </div>
              
              <div className="mt-auto">
                 <div className="flex items-center gap-4 mb-6">
                    <div className="h-px bg-yellow-200 flex-1"></div>
                    <span className="text-[10px] text-yellow-900/40 uppercase tracking-widest font-black">{t.auth.or}</span>
                    <div className="h-px bg-yellow-200 flex-1"></div>
                 </div>
                 <div className="flex gap-4 justify-center">
                    <button className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-yellow-100 hover:border-green-200 hover:bg-green-50 transition-all text-yellow-800 text-xs font-bold uppercase tracking-wider group">
                       <MessageCircle className="w-4 h-4 text-green-600 group-hover:scale-110 transition-transform" /> {t.auth.wechat}
                    </button>
                    <button className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-yellow-100 hover:border-blue-200 hover:bg-blue-50 transition-all text-yellow-800 text-xs font-bold uppercase tracking-wider group">
                       <Cat className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" /> {t.auth.qq}
                    </button>
                 </div>
              </div>

              {/* Powered By Footer */}
              <div className="absolute bottom-6 right-8 opacity-40">
                 <p className="text-[9px] font-mono text-yellow-950 uppercase tracking-[0.2em] font-bold">{t.auth.powered}</p>
              </div>
            </div>

            {/* Right Side: QR Code (Yellow/White Theme) (Swapped Position) */}
            <div className="w-full md:w-1/2 bg-yellow-50/50 p-10 flex flex-col items-center justify-center border-t md:border-t-0 border-yellow-100">
               <div className="bg-white p-6 rounded-3xl shadow-lg mb-6 border-4 border-yellow-200">
                  <div className="w-48 h-48 bg-yellow-900/5 flex items-center justify-center rounded-xl relative overflow-hidden group cursor-pointer">
                     <QrCode className="w-24 h-24 text-yellow-600 group-hover:scale-110 transition-transform" />
                     <div className="absolute inset-0 bg-yellow-400/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-yellow-700 font-bold uppercase tracking-widest text-xs bg-white px-3 py-1 rounded-full shadow-sm">{t.auth.scanHint}</span>
                     </div>
                  </div>
               </div>
               <div className="text-center">
                  <h3 className="text-xl font-heading font-black text-yellow-900 mb-2 uppercase tracking-tight">DIMENSION BOX</h3>
                  <p className="text-sm text-yellow-800/60 font-zh">{t.auth.scanHint}</p>
               </div>
            </div>
            
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// --- MAIN APP ---

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('cn');
  const [view, setView] = useState<ViewState>('home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState({ name: 'Traveler', race: 'Human', bio: 'Looking for the lost melody...' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedResident, setSelectedResident] = useState<Resident | null>(null);

  const t = translations[lang];

  // Navigation Items - Tickets moved before Profile
  const navItems: { id: ViewState; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'story', label: t.nav.story },
    { id: 'news', label: t.nav.news },
    { id: 'tickets', label: t.nav.tickets },
    { id: 'profile', label: t.nav.profile },
  ];

  const handlePurchase = () => {
    if (!isLoggedIn) {
      setShowAuth(true);
    } else {
      setView('profile');
    }
  };

  const renderView = () => {
    switch(view) {
      case 'home': return <HomeView t={t} lang={lang} setView={setView} setSelectedResident={setSelectedResident} />;
      case 'story': return <StoryView t={t} />;
      case 'news': return <NewsView t={t} />;
      case 'profile': return isLoggedIn ? <ProfileView t={t} user={user} setUser={setUser} setView={setView} /> : <div className="h-screen flex items-center justify-center flex-col gap-6"><p className="text-emerald-900/50 font-zh">请先登录查看居民档案</p><button onClick={() => setShowAuth(true)} className="bg-emerald-900 text-white px-8 py-4 rounded-full font-black tracking-widest shadow-xl">{t.nav.login}</button></div>;
      case 'tickets': return <TicketView t={t} onBuy={handlePurchase} />;
      default: return <HomeView t={t} lang={lang} setView={setView} setSelectedResident={setSelectedResident} />;
    }
  };

  return (
    <div className="relative min-h-screen text-emerald-950 selection:bg-orange-100 selection:text-orange-900 bg-[#fdfdf9] overflow-x-hidden">
      <FluidBackground />
      
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-[#fdfdf9]/80 backdrop-blur-xl border-b border-emerald-50 h-[80px] flex items-center">
        <div className="w-full px-6 md:px-12 flex justify-between items-center">
          
          {/* Left: Nav Items */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <button 
                key={item.id} 
                onClick={() => setView(item.id)}
                className={`text-xs font-black tracking-[0.2em] uppercase transition-all hover:text-orange-500 relative py-2 ${view === item.id ? 'text-orange-600' : 'text-emerald-900'}`}
              >
                {item.label}
                {view === item.id && <motion.div layoutId="nav-underline" className="absolute bottom-0 left-0 w-full h-[2px] bg-orange-500" />}
              </button>
            ))}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden">
             <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-emerald-900">
               {mobileMenuOpen ? <X /> : <Menu />}
             </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-4">
             <LanguageToggle current={lang} onChange={setLang} />
             {isLoggedIn ? (
               <button onClick={() => setView('profile')} className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-800 font-bold border-2 border-emerald-200">
                  <User className="w-5 h-5" />
               </button>
             ) : (
               <button onClick={() => setShowAuth(true)} className="bg-emerald-900 text-white px-5 py-2 rounded-full text-[10px] font-black tracking-widest uppercase hover:bg-orange-500 transition-colors">
                  {t.nav.login}
               </button>
             )}
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="fixed inset-0 z-[90] bg-[#fdfdf9] pt-24 px-8 md:hidden"
          >
             <div className="flex flex-col gap-8">
               {navItems.map((item) => (
                  <button 
                    key={item.id} 
                    onClick={() => { setView(item.id); setMobileMenuOpen(false); }}
                    className={`text-2xl font-black tracking-widest uppercase text-left ${view === item.id ? 'text-orange-600' : 'text-emerald-900'}`}
                  >
                    {item.label}
                  </button>
               ))}
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="pt-[80px] min-h-screen transition-all duration-500">
         <AnimatePresence mode="wait">
           <motion.div
             key={view}
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: -10 }}
             transition={{ duration: 0.3 }}
           >
             {renderView()}
           </motion.div>
         </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative py-12 bg-emerald-950 text-white text-center border-t border-emerald-900">
        <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-[1em] font-black mb-4">{t.title}</div>
        
        {/* Special Thanks Section */}
        {t.footer.thanksList && (
          <div className="mb-8 px-6">
            <p className="text-emerald-600/40 text-[10px] font-bold uppercase tracking-widest mb-4">{t.footer.specialThanksTitle}</p>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 max-w-2xl mx-auto">
              {t.footer.thanksList.map((name: string, i: number) => (
                <span key={i} className="text-emerald-500/20 text-[10px] font-mono hover:text-emerald-400/50 transition-colors cursor-default">
                  {name}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="text-emerald-400/20 font-mono text-[10px] italic tracking-[0.2em]">{t.footer.author}</p>
      </footer>

      <AIChat lang={lang} />
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} t={t} lang={lang} onLogin={() => setIsLoggedIn(true)} />

      {/* Resident Modal */}
      <AnimatePresence>
        {selectedResident && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedResident(null)}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-emerald-950/95 backdrop-blur-3xl"
          >
            <motion.div
              initial={{ scale: 0.95, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl bg-[#fdfdf9] border-[12px] md:border-[16px] border-white overflow-hidden flex flex-col md:flex-row shadow-2xl rounded-[4rem]"
            >
              <button onClick={() => setSelectedResident(null)} className="absolute top-8 right-8 z-[210] p-5 bg-orange-50 rounded-full text-orange-600 hover:bg-orange-500 hover:text-white transition-all shadow-lg group">
                <X className="group-hover:rotate-90 transition-transform" />
              </button>
              <div className="w-full md:w-1/2 h-[400px] md:h-auto relative overflow-hidden">
                <img src={selectedResident.image} alt={selectedResident.name[lang]} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#fdfdf9] via-transparent to-transparent md:bg-gradient-to-r" />
              </div>
              <div className="w-full md:w-1/2 p-10 md:p-20 flex flex-col justify-center">
                  <div className="flex items-center gap-6 text-orange-500 mb-10">
                     <Wind className="w-10 h-10 animate-pulse" />
                     <span className="font-mono text-[10px] uppercase tracking-[0.8em] font-black">{selectedResident.category[lang]}</span>
                  </div>
                  <h3 className="text-5xl md:text-[clamp(3rem,6vw,6rem)] font-heading font-black uppercase mb-6 text-emerald-950 leading-[0.85] tracking-tighter italic">{selectedResident.name[lang]}</h3>
                  <p className="text-lg md:text-2xl text-orange-500 font-black tracking-[0.3em] uppercase mb-12">{selectedResident.role[lang]}</p>
                  <p className="text-emerald-950/70 leading-relaxed text-lg md:text-xl font-light mb-16 border-l-[6px] border-orange-200 pl-10 italic font-zh">
                    {selectedResident.description[lang]}
                  </p>
                  
                  {selectedResident.bilibili && (
                    <a 
                      href={selectedResident.bilibili} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between bg-emerald-900 text-white px-12 py-6 rounded-full font-black tracking-[0.3em] uppercase transition-all duration-700 hover:bg-orange-500 w-fit shadow-lg"
                    >
                      <span className="text-xs font-heading">{lang === 'cn' ? '回应召唤' : 'RESPOND'}</span>
                      <ExternalLink className="ml-8 w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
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
