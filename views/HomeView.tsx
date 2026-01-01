import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { Language, Resident, ViewState, NewsItem } from '../types';
import { Translations } from '../i18n';
import { publicApi, Content } from '../services/api';
import { safeParseJsonObject } from '../utils/safeJson';
import { fetchPageConfig } from '../services/pageConfig';

interface HomeViewProps {
  t: Translations;
  lang: Language;
  setView: (v: ViewState) => void;
  setSelectedResident: (r: Resident) => void;
}


function contentToResident(content: Content): Resident {
  const metadata = safeParseJsonObject(content.metadata);
  return {
    id: content.id,
    name: {
      cn: content.titleCn,
      en: content.titleEn || content.titleCn,
      jp: content.titleJp || content.titleCn,
    },
    role: metadata.role || { cn: '', en: '', jp: '' },
    category: metadata.category || { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: (() => {
      if (!content.image) {
        return 'https://images.unsplash.com/photo-1542353436-312f0e1f67ff?w=800&q=80';
      }
      
      const decoded = content.image
        .replace(/&\/#x2F;/g, '//') 
        .replace(/&#x2F;/g, '/')
        .replace(/&#x27;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
      
      return decoded.startsWith('http') || decoded.startsWith('/') 
        ? decoded 
        : `/${decoded}`;
    })(),
    description: {
      cn: content.contentCn || '',
      en: content.contentEn || '',
      jp: content.contentJp || '',
    },
    bilibili: metadata.bilibili,
    weibo: metadata.weibo,
    twitter: metadata.twitter,
  };
}


function contentToNews(content: Content): NewsItem {
  const metadata = safeParseJsonObject(content.metadata);
  return {
    id: content.id,
    category: metadata.category || '公告',
    date: metadata.date || new Date(content.createdAt).toLocaleDateString('zh-CN').replace(/\//g, '.'),
    title: content.titleCn,
    excerpt: content.contentCn || '',
    image: content.image || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80',
  };
}

interface HeroConfig {
  locationCn?: string;
  locationEn?: string;
  locationJp?: string;
  dateCn?: string;
  dateEn?: string;
  dateJp?: string;
  titleCn?: string;
  titleEn?: string;
  titleJp?: string;
  subtitleCn?: string;
  subtitleEn?: string;
  subtitleJp?: string;
  backgroundImage?: string;
}

interface StoryConfig {
  titleCn?: string;
  titleEn?: string;
  titleJp?: string;
  contentCn?: string;
  contentEn?: string;
  contentJp?: string;
  image?: string;
}

interface TicketTier {
  name: string;
  price: string;
  originalPrice?: string;
  priceLabel?: string;
  desc: string;
  benefits: string[];
}

const HomeView: React.FC<HomeViewProps> = ({ t, lang, setView, setSelectedResident }) => {
  const [guests, setGuests] = useState<Resident[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [tickets, setTickets] = useState<TicketTier[]>([]);
  const [heroConfig, setHeroConfig] = useState<HeroConfig | null>(null);
  const [storyConfig, setStoryConfig] = useState<StoryConfig | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadError(null);
        
        const guestResponse = await publicApi.getGuests(50);
        if (guestResponse.success) {
          
          const loadedGuests = (guestResponse.data || []).map(contentToResident);
          setGuests(loadedGuests);
        }

        
        const newsResponse = await publicApi.getNews(10);
        if (newsResponse.success) {
          setNews((newsResponse.data || []).map(contentToNews));
        }

        
        const ticketsResponse = await publicApi.getTickets();
        if (ticketsResponse.success) {
          const loadedTickets = (ticketsResponse.data || [])
            .map((item) => {
              const metadata = safeParseJsonObject(item.metadata);
              
              let benefits: string[] = [];
              if (metadata.benefits) {
                if (Array.isArray(metadata.benefits)) {
                  benefits = metadata.benefits.map((b: any) => {
                    if (typeof b === 'string') {
                      return b;
                    } else if (b && typeof b === 'object' && b.text) {
                      return b.text;
                    }
                    return String(b);
                  });
                }
              }
              return {
                name: item.titleCn,
                price: metadata.price || '¥0',
                originalPrice: metadata.originalPrice,
                priceLabel: metadata.priceLabel,
                desc: item.contentCn || '',
                benefits: benefits,
              };
            })
            .sort((a, b) => {
              const priceA = parseInt(a.price.replace(/[^\d]/g, '')) || 0;
              const priceB = parseInt(b.price.replace(/[^\d]/g, '')) || 0;
              return priceA - priceB;
            });
          setTickets(loadedTickets);
        }

        
        try {
          const cfg = await fetchPageConfig<HeroConfig>('hero-config');
          if (cfg) setHeroConfig(cfg);
        } catch (error) {
          
        }

        
        try {
          const cfg = await fetchPageConfig<StoryConfig>('story-intro-config');
          if (cfg) setStoryConfig(cfg);
        } catch (error) {
          
        }
      } catch (error) {
        
        if (import.meta.env.DEV) {
          console.warn('加载数据失败，使用本地数据:', error);
        }
        setLoadError(error instanceof Error ? error.message : '加载数据失败');
      } finally {
        setDataLoaded(true);
      }
    };

    loadData();
  }, []);

  return (
    <div className="flex flex-col gap-0 pb-32">
      <section className="relative h-[100svh] min-h-[600px] flex flex-col items-center justify-center text-center px-6 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroConfig?.backgroundImage || "resource/lifurry-main.jpg"} 
            alt="Background" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-white/20"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center max-w-5xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="flex items-center gap-4 md:gap-8 text-base md:text-xl font-bold text-emerald-950 tracking-[0.1em] uppercase mb-8 bg-white/80 px-8 py-4 rounded-full backdrop-blur-xl border border-white/60 shadow-lg"
          >
            <span className="flex items-center gap-2 md:gap-3">
              <MapPin className="w-5 h-5 text-orange-600" />
              {heroConfig 
                ? (lang === 'cn' ? heroConfig.locationCn : lang === 'jp' ? heroConfig.locationJp : heroConfig.locationEn) || t.hero.location
                : t.hero.location
              }
            </span>
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-ping"/>
            <span className="flex items-center gap-2 md:gap-3">
              <Calendar className="w-5 h-5 text-orange-600" />
              {heroConfig 
                ? (lang === 'cn' ? heroConfig.dateCn : lang === 'jp' ? heroConfig.dateJp : heroConfig.dateEn) || t.hero.date
                : t.hero.date
              }
            </span>
          </motion.div>

          <h1 
            className="text-[clamp(3rem,8vw,10rem)] leading-[1] font-black tracking-tighter text-emerald-950 italic drop-shadow-2xl select-none mb-8 md:mb-12"
          >
            {heroConfig 
              ? (lang === 'cn' ? heroConfig.titleCn : lang === 'jp' ? heroConfig.titleJp : heroConfig.titleEn) || t.title
              : t.title
            }
          </h1>
          
          <p 
            className="text-2xl md:text-4xl font-bold text-emerald-900 leading-relaxed font-zh tracking-wide mb-12 drop-shadow-sm px-4"
          >
            {heroConfig 
              ? (lang === 'cn' ? heroConfig.subtitleCn : lang === 'jp' ? heroConfig.subtitleJp : heroConfig.subtitleEn) || t.subtitle
              : t.subtitle
            }
          </p>

          <button 
            onClick={() => setView('tickets')}
            className="group flex items-center gap-4 bg-emerald-900 text-white px-12 py-6 rounded-full font-heading font-black tracking-[0.15em] uppercase text-lg md:text-xl transition-all duration-300 hover:bg-orange-600 shadow-2xl hover:scale-105 hover:shadow-orange-500/30"
          >
            <span>{t.home.buyNow}</span>
            <Sparkles className="w-6 h-6 text-orange-400 group-hover:rotate-45 transition-transform" />
          </button>
        </div>
      </section>

      <section className="py-24 px-6 border-b border-emerald-50 bg-white/40">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-end mb-12">
             <h2 className="text-4xl md:text-6xl font-heading font-black text-emerald-950 uppercase tracking-tighter">
               {storyConfig 
                 ? (lang === 'cn' ? storyConfig.titleCn : lang === 'jp' ? storyConfig.titleJp : storyConfig.titleEn) || t.home.storyTitle
                 : t.home.storyTitle
               }
             </h2>
             <button onClick={() => setView('story')} className="group flex items-center gap-2 text-emerald-900 font-bold tracking-widest uppercase text-sm hover:text-orange-500 transition-colors">
               {t.home.readMore} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
             </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
             <div className="aspect-[16/9] rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white rotate-2 hover:rotate-0 transition-transform duration-500">
               <img 
                src={storyConfig?.image || "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200"}
                 alt="World" 
                 className="w-full h-full object-cover" 
               />
             </div>
             <div className="space-y-6">
                <p className="text-xl md:text-2xl text-emerald-900/80 font-zh leading-relaxed italic text-justify">
                   {storyConfig 
                     ? (lang === 'cn' ? storyConfig.contentCn : lang === 'jp' ? storyConfig.contentJp : storyConfig.contentEn) || t.home.storyDesc
                     : t.home.storyDesc
                   }
                </p>
                <div className="flex gap-4">
                   <div className="bg-emerald-100 px-4 py-2 rounded-full text-xs font-black uppercase text-emerald-800 tracking-widest">Wish Power</div>
                   <div className="bg-orange-100 px-4 py-2 rounded-full text-xs font-black uppercase text-orange-800 tracking-widest">Cloud Ruins</div>
                </div>
             </div>
          </div>
        </div>
      </section>

      <section className="py-24 overflow-hidden bg-emerald-50/20">
         <div className="max-w-[1600px] mx-auto px-10 mb-12 flex justify-between items-end">
            <h2 className="text-4xl md:text-5xl font-heading font-black text-emerald-950 uppercase tracking-tighter">
               {lang === 'cn' ? '嘉宾委员会' : lang === 'jp' ? 'ゲスト委員会' : 'GUEST COMMITTEE'}
            </h2>
            <div className="hidden md:block w-32 h-[2px] bg-emerald-900/10"></div>
         </div>
         
         <div className="relative flex overflow-hidden">
          <motion.div 
            className="flex gap-8 px-10 will-change-transform"
            animate={{ x: [0, -2500] }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          >
            {(() => {
              if (guests.length === 0) {
                return dataLoaded ? (
                  <div className="px-10 py-16 w-full">
                    <div className="bg-white/60 border border-emerald-100 rounded-[2rem] p-10 text-center max-w-2xl">
                      <p className="text-emerald-900/60 font-zh">暂无已发布的嘉宾内容</p>
                      <p className="mt-2 text-emerald-900/30 font-mono text-xs uppercase tracking-widest">
                        请在后台「嘉宾管理」中创建并发布（PUBLISHED）
                      </p>
                    </div>
                  </div>
                ) : null;
              }
              
              
              const repeatCount = Math.max(2, Math.ceil(10 / guests.length));
              const displayGuests = Array(repeatCount).fill(guests).flat();
              
              return displayGuests.map((guest, idx) => {
                const originalIndex = idx % guests.length;
                const originalGuest = guests[originalIndex];
                
                return (
                  <motion.div
                    key={`${originalGuest.id}-${idx}`}
                    onClick={() => setSelectedResident(originalGuest)}
                    className="relative group w-[220px] md:w-[360px] h-[380px] md:h-[520px] flex-shrink-0 cursor-pointer rounded-[3rem] overflow-hidden border-[4px] border-white bg-white shadow-xl shadow-emerald-900/10 transition-all duration-700 hover:-translate-y-4"
                  >
                    <img src={originalGuest.image} alt={originalGuest.name[lang]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-emerald-950/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                      <div className="mb-3 inline-flex items-center gap-2 px-4 py-1 bg-orange-500 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-full">
                        <Sparkles className="w-2.5 h-2.5 text-white" /> {originalGuest.category[lang]}
                      </div>
                      <h3 className="text-2xl md:text-3xl font-heading font-black mb-2 group-hover:text-orange-400 transition-colors leading-none tracking-tighter">{originalGuest.name[lang]}</h3>
                      <p className="text-emerald-400 text-[10px] font-mono uppercase tracking-[0.4em] mb-3 font-black">{originalGuest.role[lang]}</p>
                    </div>
                  </motion.div>
                );
              });
            })()}
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-6 bg-[#fdfdf9]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
             <h2 className="text-4xl md:text-5xl font-heading font-black text-emerald-950 uppercase tracking-tighter mb-4">{t.home.ticketTitle}</h2>
             <p className="text-orange-500 font-mono uppercase tracking-widest text-lg font-bold">{t.home.ticketDesc}</p>
          </div>

          {dataLoaded && tickets.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-emerald-900/50 font-zh">暂无已发布的票务档位</p>
              <p className="mt-2 text-emerald-900/30 font-mono text-xs uppercase tracking-widest">
                请在后台「票务管理」中创建并发布（PUBLISHED）
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
              {tickets.map((ticket, i) => {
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
                        {ticket.benefits.slice(0, 4).map((b, idx) => {
                          
                          const benefitText = typeof b === 'string' ? b : (b && typeof b === 'object' && b.text ? b.text : String(b));
                          return (
                            <li key={idx} className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {benefitText}
                            </li>
                          );
                        })}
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
          )}
        </div>
      </section>

      <section className="py-24 px-6 bg-white border-t border-emerald-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-end mb-12">
             <h2 className="text-4xl font-heading font-black text-emerald-950 uppercase tracking-tighter">{t.home.newsTitle}</h2>
             <button onClick={() => setView('news')} className="text-emerald-900/50 hover:text-orange-500 transition-colors font-mono text-xs tracking-widest uppercase">
               {t.home.newsMore}
             </button>
          </div>
          {loadError && (
            <div className="mb-8 rounded-2xl border border-orange-200 bg-orange-50/60 p-5 text-orange-700 text-sm font-zh">
              {loadError}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {news.slice(0, 3).map((item) => (
               <div key={item.id} onClick={() => setView('news')} className="group cursor-pointer">
                  <div className="aspect-[4/3] rounded-[2rem] overflow-hidden mb-6 relative shadow-lg">
                     <img src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                     <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-emerald-900">
                        {item.category}
                     </div>
                  </div>
                  <h3 className="text-lg font-bold text-emerald-950 group-hover:text-orange-500 transition-colors line-clamp-1 mb-2">{item.title}</h3>
                  <p className="text-emerald-900/40 text-xs font-mono">{item.date}</p>
               </div>
             ))}
          </div>
          {dataLoaded && news.length === 0 && (
            <div className="mt-10 text-center">
              <p className="text-emerald-900/50 font-zh">暂无已发布的新闻内容</p>
              <p className="mt-2 text-emerald-900/30 font-mono text-xs uppercase tracking-widest">
                请在后台「新闻管理」中创建并发布（PUBLISHED）
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomeView;
