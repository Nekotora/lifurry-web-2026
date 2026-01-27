import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Sparkles, CheckCircle2, RefreshCw } from 'lucide-react';
import { Translations } from '../i18n';
import { publicApi, Content } from '../services/api';
import { safeParseJsonObject } from '../utils/safeJson';
import { fetchPageConfig } from '../services/pageConfig';

interface TicketViewProps {
  t: Translations;
  onBuy: () => void;
}

interface TicketTier {
  name: string;
  price: string;
  originalPrice?: string;
  priceLabel?: string;
  desc: string;
  benefits: string[];
  image?: string;
}

interface EventInfo {
  season: string;
  title: string;
  quote: string;
  date: string;
  duration: string;
  location: string;
  address: string;
  image?: string;
}


function contentToTicket(content: Content): TicketTier & { benefitTypes?: string[] } {
  const metadata = safeParseJsonObject(content.metadata);
  
  let benefits: string[] = [];
  let benefitTypes: string[] = [];
  if (metadata.benefits) {
    if (Array.isArray(metadata.benefits)) {
      metadata.benefits.forEach((b: any) => {
        if (typeof b === 'string') {
          benefits.push(b);
          benefitTypes.push('basic'); 
        } else if (b && typeof b === 'object' && b.text) {
          benefits.push(b.text);
          benefitTypes.push(b.type || 'basic'); 
        } else {
          benefits.push(String(b));
          benefitTypes.push('basic');
        }
      });
    }
  }
  
  return {
    name: content.titleCn,
    price: metadata.price || '¥0',
    originalPrice: metadata.originalPrice,
    priceLabel: metadata.priceLabel,
    desc: content.contentCn || '',
    benefits: benefits,
    image: content.image,
    benefitTypes: benefitTypes.length > 0 ? benefitTypes : undefined,
  };
}

const TicketView: React.FC<TicketViewProps> = ({ t, onBuy }) => {
  const [tickets, setTickets] = useState<TicketTier[]>([]);
  const [eventInfo, setEventInfo] = useState<EventInfo>(t.tickets.eventInfo);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const tierImages = [
    'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800&q=80',
    'https://images.unsplash.com/photo-1502481851512-e9e2529bfbf9?w=800&q=80',
    'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=800&q=80'
  ];

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        
        const ticketsResponse = await publicApi.getTickets();
        if (ticketsResponse.success) {
          const loadedTickets = (ticketsResponse.data || [])
            .map(contentToTicket)
            .sort((a, b) => {
              
              const priceA = parseInt(a.price.replace(/[^\d]/g, '')) || 0;
              const priceB = parseInt(b.price.replace(/[^\d]/g, '')) || 0;
              return priceA - priceB;
            });
          setTickets(loadedTickets as TicketTier[]);
        } else {
          setTickets([]);
        }

        
        const loadedEventInfo = await fetchPageConfig<Partial<EventInfo>>('event-info');
        if (loadedEventInfo) {
          setEventInfo({ ...t.tickets.eventInfo, ...loadedEventInfo });
        }
      } catch (error) {
        console.error('加载票务数据失败:', error);
        setTickets([]);
        setLoadError(error instanceof Error ? error.message : '加载票务数据失败');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [t.tickets]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-32 flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  const hasEventInfo = Object.values(eventInfo).some(
    (value) => typeof value === 'string' && value.trim() !== ''
  );

  return (
    <div className="max-w-7xl mx-auto px-6 pt-32 pb-32">
       {loadError && (
         <div className="mb-8 rounded-2xl border border-orange-200 bg-orange-50/60 p-5 text-orange-700 text-sm font-zh">
           {loadError}
         </div>
       )}
       {hasEventInfo && (
         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="bg-white/80 backdrop-blur-xl rounded-[3rem] p-8 md:p-12 shadow-2xl border border-emerald-50 mb-24 flex flex-col md:flex-row gap-12 items-center relative overflow-hidden"
         >
            <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-emerald-50/50 to-transparent -z-10" />
            
            <div className="flex-1 space-y-8 relative z-10">
               <div>
                  <span className="text-orange-500 font-mono tracking-[0.2em] font-bold text-xs uppercase mb-2 block flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> {eventInfo.season}
                  </span>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black text-emerald-950 uppercase leading-none tracking-tighter mb-6">
                    {eventInfo.title}
                  </h1>
                  <p className="text-xl md:text-2xl text-emerald-800/60 font-zh italic border-l-4 border-orange-400 pl-6 leading-relaxed">
                     {eventInfo.quote}
                  </p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100/50 hover:border-emerald-200 transition-colors">
                     <div className="flex items-center gap-3 text-emerald-900 font-bold mb-2">
                        <Calendar className="w-5 h-5 text-orange-500" />
                        <span>{eventInfo.date}</span>
                     </div>
                     <p className="text-sm text-emerald-900/50 font-mono pl-8">{eventInfo.duration}</p>
                  </div>
                  <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100/50 hover:border-emerald-200 transition-colors">
                     <div className="flex items-center gap-3 text-emerald-900 font-bold mb-2">
                        <MapPin className="w-5 h-5 text-orange-500" />
                        <span>{eventInfo.location}</span>
                     </div>
                     <p className="text-sm text-emerald-900/50 font-mono pl-8">{eventInfo.address}</p>
                  </div>
               </div>
            </div>

            <div className="w-full md:w-5/12 aspect-[4/3] rounded-[2.5rem] overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-700 relative group border-8 border-white">
               <img 
                 src={eventInfo.image || "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800&q=80"}
                 alt="Hotel"
                 className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" 
               />
               <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
            </div>
         </motion.div>
       )}

       <div className="text-center mb-16 md:mb-20 relative">
          <h2 className="text-4xl md:text-5xl font-heading font-black opacity-20 text-emerald-950 uppercase select-none leading-none tracking-tighter italic">{t.tickets.title}</h2>
          <p className="text-orange-500 font-mono uppercase tracking-[0.4em] -mt-5 md:-mt-6 relative z-10 text-xl md:text-3xl font-black italic">{t.tickets.subtitle}</p>
       </div>
       
       {tickets.length === 0 ? (
         <div className="py-20 text-center">
           <p className="text-emerald-900/50 font-zh">暂无已发布的票务档位</p>
           <p className="mt-2 text-emerald-900/30 font-mono text-xs uppercase tracking-widest">
             请在后台「票务管理」中创建并发布（PUBLISHED）
           </p>
         </div>
       ) : (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-10 items-stretch">
           {tickets.map((ticket, i) => {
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
               <div className="absolute top-0 left-0 right-0 h-64 z-0 pointer-events-none">
                  <img 
                    src={ticket.image || tierImages[i] || tierImages[0]} 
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
                         {ticket.benefits.map((benefit, bIdx) => {
                           
                           const benefitText = typeof benefit === 'string' ? benefit : (benefit && typeof benefit === 'object' && benefit.text ? benefit.text : String(benefit));
                           
                           
                           const ticketWithTypes = ticket as any;
                           const benefitType = ticketWithTypes.benefitTypes?.[bIdx];
                           const isPremium = benefitType === 'premium';
                           
                           return (
                             <li key={bIdx} className="flex items-start gap-2 group text-sm md:text-base text-emerald-950/80 font-bold leading-tight">
                                <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                                  isPremium 
                                    ? 'text-amber-500' 
                                    : (i === 2 ? 'text-orange-400' : 'text-emerald-500')
                                }`} />
                                <span className="font-zh">{benefitText}</span>
                             </li>
                           );
                         })}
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
       )}
    </div>
  );
};

export default TicketView;
