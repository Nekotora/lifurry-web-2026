import React, { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { Language, Resident, ViewState, NewsItem } from '../types';
import { Translations } from '../i18n';
import { publicApi, Content } from '../services/api';
import { safeParseJsonObject } from '../utils/safeJson';
import { fetchPageConfig } from '../services/pageConfig';
import CarouselInner from './CarouselInner';

const SECTION_COUNT = 5;

interface HomeViewProps {
  t: Translations;
  lang: Language;
  setView: (v: ViewState) => void;
  setSelectedResident: (r: Resident) => void;
  setShowAuth?: (show: boolean) => void;
  onOpenChat?: () => void;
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

const HomeView: React.FC<HomeViewProps> = ({ t, lang, setView, setSelectedResident, setShowAuth, onOpenChat }) => {
  const [guests, setGuests] = useState<Resident[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [tickets, setTickets] = useState<TicketTier[]>([]);
  const [heroConfig, setHeroConfig] = useState<HeroConfig | null>(null);
  const [storyConfig, setStoryConfig] = useState<StoryConfig | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hoveredPass, setHoveredPass] = useState<number | null>(null);
  const [activeNewsIndex, setActiveNewsIndex] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scrollTop = container.scrollTop;
    const sectionHeight = container.clientHeight;
    const newActiveSection = Math.round(scrollTop / sectionHeight);

    if (newActiveSection !== activeSection && newActiveSection >= 0 && newActiveSection < SECTION_COUNT) {
      setActiveSection(newActiveSection);
    }
  }, [activeSection]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  const scrollToSection = useCallback((index: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const sectionHeight = container.clientHeight;
    container.scrollTo({
      top: index * sectionHeight,
      behavior: 'smooth'
    });
  }, []);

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
          // ignore
        }

        try {
          const cfg = await fetchPageConfig<StoryConfig>('story-intro-config');
          if (cfg) setStoryConfig(cfg);
        } catch (error) {
          // ignore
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
    <div
      ref={scrollContainerRef}
      className="h-screen overflow-y-scroll snap-y-mandatory hide-scrollbar bg-white font-sans text-lifurry-black"
    >
      {/* Left Navigation Indicator - Fixed Position */}
      <div className="fixed left-8 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-6">
        {Array.from({ length: SECTION_COUNT }).map((_, index) => {
          const isActive = index === activeSection;
          return (
            <button
              key={index}
              className="relative w-10 h-10 flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
              onClick={() => scrollToSection(index)}
              aria-label={`Go to section ${index + 1}`}
            >
              {/* Animated Circle - Only visible on active */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{
                      scale: [1, 1.1, 1],
                      opacity: 1,
                      rotate: [0, 360]
                    }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{
                      scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                      rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                      opacity: { duration: 0.3 }
                    }}
                  >
                    <img
                      src="/images/被选中十字圈.png"
                      alt=""
                      className="w-16 h-16 object-contain"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Cross Icon */}
              <motion.img
                src={isActive ? "/images/被选中十字.png" : "/images/十字.png"}
                alt={isActive ? "Current section" : "Go to section"}
                className="w-5 h-5 object-contain relative z-10"
                animate={{
                  scale: isActive ? 1.1 : 1,
                }}
                transition={{ duration: 0.3 }}
              />
            </button>
          );
        })}
      </div>

      {/* Hero Section - Full Screen */}
      <section className="relative w-full h-screen snap-start overflow-hidden">
        {/* Background Layer */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroConfig?.backgroundImage || "/images/banner背景.png"}
            alt="Hero Background"
            className="w-full h-full object-cover object-bottom"
          />
        </div>

        {/* Content Layer */}
        <div className="relative z-10 w-full h-full max-w-[1920px] mx-auto px-6 md:px-12 pt-[100px] flex flex-col justify-between pb-12">

          {/* Main Visual - Right Aligned */}
          <div className="flex flex-col items-end pr-10 md:pr-20 mt-10 md:mt-20">
            <div className="flex flex-col items-end gap-6">
              <motion.img
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                src="/images/hero_title.png"
                alt="2026 Contact Season"
                className="w-auto h-[140px] md:h-[220px] object-contain"
              />

              <div className="flex flex-col items-end gap-4">
                <motion.button
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setView('tickets')}
                >
                  <img src="/images/btn_ticket.png" alt="Buy Tickets" className="h-14 md:h-16 w-auto object-contain" />
                </motion.button>

                <motion.button
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAuth?.(true)}
                >
                  <img src="/images/btn_login.png" alt="Resident Login" className="h-14 md:h-16 w-auto object-contain" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Elements - Absolute Positioning */}
        {/* Left: Social Icons & Ticker */}
        <div className="absolute bottom-10 left-10 md:left-16 flex flex-col gap-6 items-start z-20">
          {/* Layer 1: Social Icons */}
          <div className="flex items-center gap-8 pl-1">
            {[
              { name: 'Weibo', src: '/images/social_weibo.png' },
              { name: 'Douyin', src: '/images/social_douyin.png' },
              { name: 'Bilibili', src: '/images/social_bilibili.png' },
              { name: 'QQ', src: '/images/social_qq.png' }
            ].map((social) => (
              <button
                key={social.name}
                className="hover:scale-110 transition-transform hover:opacity-80"
              >
                <img src={social.src} alt={social.name} className="h-10 w-auto object-contain" />
              </button>
            ))}
          </div>

          {/* Layer 2: Branding Logo */}
          <div className="w-64 md:w-80 -ml-3">
            <img src="/images/hero_lifurry_text.png" alt="Lifurry" className="w-full h-auto object-contain" />
          </div>

          {/* Layer 3: Ticker - Figma: 378x39 */}
          <div className="relative mt-3 group cursor-default" style={{ width: '378px', height: '39px' }}>
            {/* Ticker Decoration/Head - acts as the background */}
            <div className="absolute inset-0 z-10">
              <img src="/images/ticker_deco.png" alt="Notification" className="w-full h-full object-fill" />
            </div>

            {/* Scrolling Text Container - positioned on top of the decoration */}
            <div className="absolute top-1/2 left-[70px] -translate-y-1/2 h-6 flex items-center overflow-hidden z-20" style={{ width: 'calc(100% - 90px)' }}>
              <div className="w-full h-full overflow-hidden relative flex items-center">
                <motion.div
                  animate={{ x: [0, -600] }}
                  transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                  className="flex gap-8 whitespace-nowrap absolute left-0"
                >
                  {[1, 2, 3, 4].map((i) => (
                    <span key={i} className="text-white text-[11px] font-mono font-bold tracking-[0.15em] uppercase opacity-95 inline-block">
                      SPECIAL COMMUNICATION \\\
                    </span>
                  ))}
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Floating Button with Dot Pattern */}
        <div className="absolute bottom-12 right-6 md:right-12 z-20 flex items-center justify-center w-32 h-32" style={{ top: '697px' }}>
          {/* Dot Pattern Background */}
          <div className="absolute inset-0 flex items-center justify-center opacity-80 pointer-events-none">
            <img src="/images/bg_dots.png" alt="" className="w-full h-full object-contain scale-150 transform translate-y-4 translate-x-4" />
          </div>

          {/* Floating Button */}
          <button
            className="relative z-10 hover:scale-105 transition-transform cursor-pointer"
            onClick={() => onOpenChat?.()}
          >
            <img src="/images/btn_float.png" alt="Chat" className="w-[88px] h-auto object-contain drop-shadow-xl" />
          </button>
        </div>

        {/* Center Bottom Arrow & Text */}
        <div className="absolute left-1/2 bottom-8 -translate-x-1/2 z-20 flex flex-col items-center gap-3">
          <motion.img
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1 }}
            src="/images/arrow_text.png"
            alt="Discover"
            className="h-6 w-auto object-contain brightness-0 invert opacity-90"
          />
          <div className="animate-bounce">
            <img src="/images/arrow_down.png" alt="Scroll Down" className="w-10 h-auto object-contain" />
          </div>
        </div>
      </section>

      {/* About Lixiangcheng Section - Full Screen Page 2 */}
      <section className="relative w-full h-screen snap-start overflow-hidden bg-white">
        <div className="w-full h-full max-w-[1400px] mx-auto px-8 md:px-16 py-8 flex items-start pt-24 translate-y-[5%]">
          <div className="flex flex-col md:flex-row gap-12 items-start w-full">
            {/* Left Content - moved up with items-start and pt-24 */}
            <div className="w-full md:w-1/2 flex flex-col gap-5 relative">
              {/* Title with 3 modules: 关于狸想城.png, 关于狸想城2.png, 关于狸想城3.png */}
              <div className="flex items-start gap-4 flex-nowrap">
                <img src="/images/关于狸想城.png" alt="关于狸想城" className="h-12 md:h-14 object-contain flex-shrink-0" style={{ width: '365px', height: '68px' }} />
                <img src="/images/关于狸想城2.png" alt="Decoration" className="h-16 object-contain mt-2 opacity-70 flex-shrink-0" style={{ width: '64px', height: '64px' }} />
                <img src="/images/关于狸想城3.png" alt="Dots Pattern" className="h-6 object-contain mt-2 flex-shrink-0" style={{ width: '380px', height: '61px' }} />
              </div>

              {/* WELCOME badge */}
              <img src="/images/welcome.png" alt="WELCOME!" className="h-7 w-fit object-contain" />

              {/* Description text */}
              <p className="text-lifurry-black/60 text-base md:text-lg leading-relaxed max-w-md" style={{ height: '120px' }}>
                星空，一切愿望的起始之地，亦是我们的诞生之地。每当夜空中划过一颗流星，都将有 数不清的新生命在理想的幻境中诞生。这些愿望建造起层层高楼，构筑起你我的血肉。
              </p>

              {/* Button - using image */}
              <button
                onClick={() => setView('story')}
                className="mt-2 hover:scale-105 transition-transform"
              >
                <img src="/images/btn_read_settings.png" alt="阅读完整设定" className="h-12 w-auto object-contain" style={{ width: '238px', height: '84px' }} />
              </button>
            </div>

            {/* Right Content - Character Illustration */}
            <div className="w-full md:w-1/2 relative flex justify-center items-start">
              {/* Container for the illustration composition */}
              <div className="relative" style={{ width: '598px', height: '552px' }}>

                {/* Orange background shape - Layer 1 - this is the reference point */}
                <img
                  src="/images/主页2主体.png"
                  alt="Background"
                  className="absolute top-0 left-0 w-[460px] h-auto object-contain z-[1]"
                  style={{ maxHeight: '437px', left: '0px', top: '220px' }}
                />

                {/* Green decorative block - Layer 0 (behind orange, aligned with orange bottom) */}
                {/* The green shape TOP aligns with orange BOTTOM, extends right past orange */}
                <img
                  src="/images/主页2主体右下.png"
                  alt=""
                  className="absolute w-[253px] h-auto object-contain z-0"
                  style={{ inset: '511px -35px 115px 320px' }}
                />

                {/* Character overlay - Layer 2 (on top of orange) */}
                <img
                  src="/images/云狸 1.png"
                  alt="云狸"
                  className="absolute w-[391px] h-auto object-contain z-[2]"
                  style={{ top: '181px', left: '44px', width: '437px' }}
                />

                {/* Star decoration with dashed line - top left of right panel */}
                <img
                  src="/images/star_decoration.png"
                  alt=""
                  className="absolute z-20 w-[167px] h-[159px] object-contain"
                  style={{ top: '514px', left: '-148px' }}
                />

                {/* Star decoration with dashed line - bottom right of right panel */}
                <img
                  src="/images/star_decoration.png"
                  alt=""
                  className="absolute z-20 w-[138px] h-auto object-contain"
                  style={{ inset: '230px -35px 23px 457px', width: '158px' }}
                />

                {/* Bottom left info area - Layer 3 */}
                <div className="absolute flex flex-col gap-1.5 z-20" style={{ bottom: '69px', left: '37px', top: '665px' }}>
                  {/* INFO label and orange blocks row */}
                  <div className="flex items-center gap-1.5">
                    <img src="/images/Frame 78.png" alt="" className="h-5 object-contain" />
                    <img src="/images/INFO.png" alt="INFO" className="h-3.5 object-contain" />
                    <img src="/images/Frame 83.png" alt="" className="h-4 object-contain" />
                  </div>

                  {/* System.World text */}
                  <img src="/images/SYSTEM.World (search).png" alt="SYSTEM.World" className="h-3 object-contain opacity-70" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guest Committee Section - Full Screen Page 3 - Scrolling Cards */}
      <section
        key="guest-committee-section"
        className="relative w-full h-screen snap-start bg-white overflow-hidden"
        data-cursor-section="guest-committee"
      >
        {/* Scaled Container to match "90% zoom" look at 100% 
            Math: 100% / 0.9 = 111.111%. 
            By making container larger and scaling down, we simulate a viewport zoom.
        */}
        <div className="relative origin-top-left" style={{ width: '111.111%', height: '111.111%', transform: 'scale(0.9) translateY(10%)' }}>

          <img
            src="/images/sucai3/右侧栏.png"
            alt=""
            className="absolute right-[15%] top-0 h-full w-auto object-cover z-10 opacity-80 mix-blend-multiply"
            style={{
              paddingLeft: '88px',
              paddingRight: '88px',
              height: '686px',
              width: '178px',
              marginTop: '70px',
              marginBottom: '70px',
              marginLeft: '-2px',
              marginRight: '-2px'
            }}
          />

          {/* Grid Background - Adjusted height to 1/3, squashed not cropped, darker & saturated */}
          <div className="absolute bottom-0 left-0 right-0 h-[33%] pointer-events-none z-0">
            <img
              src="/images/sucai3/透视网格背景.png"
              alt=""
              className="w-full h-full object-fill object-bottom opacity-80 brightness-90 saturate-200"
            />
          </div>

          {/* Top Right: Guest Committee Composite */}
          <div
            key="guest-committee-container"
            className="absolute right-[5%] top-[15%] flex flex-col items-start gap-1 z-20 pointer-events-none"
          >
            {/* Top: Large Title "嘉宾委员会" (Restored) */}
            <img
              src="/images/sucai3/嘉宾委员会.png"
              alt="Guest Committee"
              className="h-16 md:h-20 object-contain"
              style={{ width: '220px' }}
            />

            <div className="flex items-start gap-1.5 mt-1 pl-1">
              <div className="flex flex-col gap-1.5">
                {/* Square (Guest Committee 2) - Larger */}
                <img
                  src="/images/sucai3/嘉宾委员会2.png"
                  alt=""
                  className="w-16 h-16 object-contain"
                />

                {/* Text (Guest Committee 4) - Below Square */}
                <img
                  src="/images/sucai3/嘉宾委员会4.png"
                  alt="ALL PAWS ON DECK"
                  className="w-16 h-auto object-contain opacity-60"
                />
              </div>

              {/* Shapes (Guest Committee 3) - Right of 2, Same Height */}
              <img
                src="/images/sucai3/嘉宾委员会3.png"
                alt=""
                className="h-16 w-auto object-contain"
              />
            </div>
          </div>

          {/* Bottom Right Decoration (Decoration.png) - Positioned at bottom right of sidebar image */}
          <div
            className="absolute right-[12%] z-20"
            data-cursor-element-id="cursor-bottom-right-decoration"
            style={{ top: '716px' }}
          >
            <img
              src="/images/sucai3/装饰.png"
              className="h-4 object-contain"
              alt="Decoration"
              data-cursor-element-id="cursor-decoration-img"
              style={{ width: '93px', height: '40px' }}
            />
          </div>

          {/* Bottom Left Decoration (Access Code) */}
          <div
            className="absolute left-[18%] bottom-[15%] z-20"
          >
            <div className="flex items-center gap-2">
              <span className="text-lifurry-orange text-xs font-bold">&gt;</span>
              <img
                src="/images/sucai3/_ ACCESS CODE_ [RESIDENTS] ACCEPTED.png"
                alt="ACCESS CODE"
                className="h-3 object-contain opacity-70"
              />
            </div>
          </div>

          {/* Carousel Container - Constrained Width (Asymmetric Layout) */}
          <div className="absolute top-32 left-1/2 -translate-x-1/2 w-[55%] max-w-[1250px] h-[650px] flex items-center justify-center pointer-events-none">
            {/* Left Blocking Bar - Adjusted to overlap leftmost card */}
            <img
              src="/images/sucai3/左侧阻挡条.png"
              alt=""
              className="absolute -left-12 top-1/2 -translate-y-1/2 h-[540px] w-auto object-contain z-20 pointer-events-none"
              style={{ maxWidth: 'none' }}
            />

            {/* Carousel Track - Overflow Hidden Clips the 'Half Visible' cards */}
            <div className="relative w-full h-full z-10 flex items-center overflow-hidden pointer-events-auto">
              <div className="absolute w-full h-full flex items-center">
                {/*
                    Carousel Guests list
                 */}
                {(() => {
                  const guestsList = [
                    { img: '/resource/lifurry-main.jpg', name: '一个名字' },
                    { img: '/resource/lifurry-guotang.jpg', name: '一个名字' },
                    { img: '/resource/lifurry-yanwu.jpg', name: '一个名字' },
                    { img: '/resource/lifurry-yintan.jpg', name: '一个名字' },
                    { img: '/resource/lifurry-main.jpg', name: '一个名字' },
                    { img: '/resource/lifurry-guotang.jpg', name: '一个名字' },
                  ];

                  // Component to handle the rotation state
                  return <CarouselInner guests={guestsList} />;
                })()}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Entry Pass Section - Full Screen Page 4 */}
      <section className="relative w-full h-screen snap-start bg-white overflow-hidden">
        {/* Grid Background - Same as Page 3 */}
        <div className="absolute bottom-0 left-0 right-0 h-[33%] pointer-events-none z-0">
          <img
            src="/images/sucai3/透视网格背景.png"
            alt=""
            className="w-full h-full object-fill object-bottom opacity-80 brightness-90 saturate-200"
          />
        </div>

        {/* Content Container - Shifted up 10% REMOVED to effectively move DOWN 10% */}
        <div className="relative w-full h-full max-w-[1920px] mx-auto">

          {/* Header Area */}
          <div className="absolute top-[20%] left-[18%] flex items-center gap-4 z-20">
            {/* Title */}
            <img
              src="/images/sucai4/入城通行证.png"
              alt="Entry Pass Banner"
              className="h-14 md:h-18 object-contain"
            />
            {/* Title Right Decoration */}
            <img
              src="/images/sucai4/入城通行证2.png"
              alt="Decoration"
              className="h-12 md:h-14 object-contain"
            />
          </div>

          {/* Ticket Center Button */}
          <div className="absolute top-[20%] right-[18%] z-20">
            <button
              className="hover:scale-105 transition-transform"
              onClick={() => setView('tickets')}
            >
              <img
                src="/images/sucai4/前往票务中心按钮.png"
                alt="Ticket Center"
                className="h-12 md:h-14 object-contain"
              />
            </button>
          </div>

          {/* Center Cards */}
          <div className="absolute top-[60%] left-1/2 -translate-x-1/2 -translate-y-[55%] flex items-center justify-center gap-8 md:gap-16 z-30">
            {[
              { title: "普票", price: "298", desc: "基础入场与全套周边物料包" },
              { title: "赞助", price: "688", desc: "包含普票所有权益及进阶专属装备" },
              { title: "顶赞", price: "998", desc: "包含普票所有权益及进阶专属装备" }
            ].map((item, index) => {
              const isSelected = hoveredPass === index;
              return (
                <div
                  key={index}
                  className="relative flex flex-col items-center gap-6 cursor-pointer flex-shrink-0 group"
                  onMouseEnter={() => setHoveredPass(index)}
                  onMouseLeave={() => setHoveredPass(null)}
                  onClick={() => setView('tickets')}
                >
                  {/* Card Visual Container */}
                  <div
                    className={`
                      relative transition-all duration-300
                      w-[300px] md:w-[350px]
                      ${isSelected ? 'scale-105 z-10' : 'scale-100 opacity-90'}
                    `}
                  >
                    {/* Layer 0: Background Card Image */}
                    <img
                      src={isSelected ? "/images/sucai4/选中卡片.png" : "/images/sucai4/未选中卡片.png"}
                      alt="Card Background"
                      className="w-full h-auto object-contain drop-shadow-2xl"
                    />

                    {/* Layer 1: Dynamic Content Overlay */}
                    <div className="absolute inset-0 flex flex-col pt-[5%] px-[5%] pb-[12%]">
                      {/* Image Container - Masked */}
                      <div className="w-full aspect-[4/3] relative overflow-hidden rounded-tl-[40px] md:rounded-tl-[50px]">
                        <img
                          src="/images/sucai4/卡片内图片1.png"
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Content Section */}
                      <div className="mt-4 flex flex-col gap-1 px-2">
                        <h3 className="text-2xl font-black text-lifurry-black">{item.title}</h3>
                        <p className="text-xs text-gray-400 font-medium leading-relaxed truncate">{item.desc}</p>

                        <div className="mt-2 flex items-baseline gap-1">
                          <span className={`text-lg font-bold ${isSelected ? 'text-lifurry-orange' : 'text-gray-400'}`}>¥</span>
                          <span className={`text-3xl font-black ${isSelected ? 'text-lifurry-orange' : 'text-gray-500'}`}>
                            {item.price}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer Dot - Centered below the card */}
                  <img
                    src={isSelected ? "/images/sucai4/被选中卡片底部效果.png" : "/images/sucai4/未被选中卡片底部效果.png"}
                    alt="status"
                    className={`
                       object-contain transition-all duration-300
                       ${isSelected ? 'h-5 md:h-6' : 'h-3 md:h-4'}
                    `}
                  />
                </div>
              );
            })}
          </div>

          {/* Decorations */}

          {/* Material 2 (Decoration 02) - Centered and smaller */}
          <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 z-10 pointer-events-none" style={{ width: '1919px' }}>
            <img
              src="/images/sucai4/装饰块02.png"
              alt="Decoration 02"
              className="h-[40px] md:h-[60px] w-auto object-contain"
            />
          </div>

          {/* Material 1 (Decoration 01) - Centered and shifted up above Material 2 */}
          <div className="absolute bottom-[16%] left-1/2 -translate-x-1/2 z-20 pointer-events-none" style={{ height: '50px', marginLeft: '-597px', marginRight: '-597px', marginTop: '-50px', marginBottom: '-50px' }}>
            <img
              src="/images/sucai4/装饰块01.png"
              alt="Decoration 01"
              className="w-[120px] h-auto object-contain opacity-90"
            />
          </div>

          {/* Access Code - Bottom Right */}
          <div className="absolute bottom-[5%] right-[5%] z-20">
            <img
              src="/images/sucai4/access_code_new.png"
              alt="Access Code"
              className="h-3 object-contain opacity-70"
            />
          </div>



        </div>
      </section>

      {/* Recent News Section - Full Screen Page 5 - Below Entry Pass */}
      <section className="relative w-full h-screen snap-start bg-white overflow-hidden flex flex-col justify-center">
        <div className="relative w-full h-full max-w-[1600px] mx-auto px-12 pt-20 pb-12 flex flex-col">
          {/* Header Row */}
          <div className="flex items-center gap-6 mb-8 relative z-20">
            {/* Title Group 123 from left to right */}
            <div className="flex items-center gap-4 h-16">
              <img src="/images/sucai5/近期动态.png" alt="Recent News" className="h-full w-auto object-contain" />
              <img src="/images/sucai5/近期动态2.png" alt="Decoration" className="h-full w-auto object-contain p-2" />
              <img src="/images/sucai5/近期动态3.png" alt="Subtitle" className="h-[58px] w-auto object-contain self-center" />
            </div>

            {/* Read All Button - Top Right */}
            <div className="ml-auto">
              <button className="hover:scale-105 transition-transform">
                <img src="/images/sucai5/查看全部快报按钮.png" alt="View All" className="h-12 w-auto object-contain" />
              </button>
            </div>
          </div>

          <div className="flex gap-16 flex-grow relative z-20">
            {/* Left Column - Featured Content (60%) */}
            <div className="w-[60%] relative h-[660px] flex items-center pl-[29px] pr-[29px] -ml-4 -mr-4 mt-[-26px] mb-[-26px]">

              {/* Layer 1: The L-Shape Border Image */}
              <div className="relative h-[85%] z-0">
                <img
                  src="/images/sucai5/左侧边框.png"
                  alt="Border"
                  className="h-[489px] w-[266px] object-contain p-0 mx-[4px] my-[-7px]"
                />
                {/* Left Bottom Decor */}
                <div className="absolute -left-8 bottom-0">
                  <img
                    src="/images/sucai5/左下角小装饰.png"
                    alt=""
                    className="w-[224px] h-[43px] object-contain opacity-100 mx-[37px] my-[-23px]"
                  />
                </div>
              </div>

              {/* Layer 2: The Content (Embedded/Overlapping) */}
              <div className="absolute left-[32%] top-1/2 -translate-y-[45%] z-10 flex flex-col w-[601px] h-[641px] -mt-[34px] -mb-[34px] -ml-[93px] -mr-[93px] px-0">

                {/* Date Header */}
                <div className="text-lifurry-orange font-bold text-lg mb-2 mr-2 h-8">
                  &gt; {news[activeNewsIndex]?.date || '2026/01/12'}
                </div>

                {/* Photo */}
                <div className="w-[562px] h-[336px] rounded-lg overflow-hidden bg-gray-100 shadow-lg mb-6 group cursor-pointer pt-0 pb-0 mt-[2px] ml-[-11px]">
                  <img
                    src="/images/sucai5/暂用图.png"
                    alt="News Featured"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 mx-[3px] my-0"
                    style={{ width: '560px', height: '341px' }}
                  />
                </div>

                {/* Controls & Title Area - "Embedded" */}
                {/* Positioned to overlap the bottom horizontal part of the L-shape if needed */}
                <div className="flex bg-white/0 rounded-xl p-2 ml-[12px] mr-[12px] my-[10px]">
                  <div className="flex flex-col gap-4 w-full">

                    <div className="flex items-start gap-4">
                      {/* Toggle Button */}
                      <div className="flex-shrink-0 relative w-[182px] h-[49px] hover:scale-105 transition-transform cursor-pointer mt-[-20px] mb-[-20px]">
                        <img
                          src="/images/sucai5/左右条目切换按钮.png"
                          alt="Toggle"
                          className="w-[154px] h-full object-contain object-left px-[5px] mt-[6px] mb-[6px] ml-[-13px] mr-[-13px]"
                        />
                        <div
                          className="absolute left-0 top-0 w-1/2 h-full"
                          onClick={() => setActiveNewsIndex((prev) => (prev - 1 + Math.max(1, news.length)) % Math.max(1, news.length))}
                          title="Previous"
                        ></div>
                        <div
                          className="absolute right-0 top-0 w-1/2 h-full"
                          onClick={() => setActiveNewsIndex((prev) => (prev + 1) % Math.max(1, news.length))}
                          title="Next"
                        ></div>
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Title */}
                        <h3 className="text-3xl font-black text-lifurry-orange leading-none w-[439px] h-[45px] ml-[-55px] mr-[-55px]">
                          {news[activeNewsIndex]?.title || '特别礼遇标题标题你好'}
                        </h3>

                        {/* Description */}
                        <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mt-2 ml-[-58px] mr-[-16px]">
                          {news[activeNewsIndex]?.excerpt || '一些描述...'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - News List (40%) */}
            <div className="w-[40%] flex flex-col gap-5 pt-8 relative z-20">
              {(news.length > 0 ? news.slice(0, 4) : [1, 2, 3, 4]).map((item, idx) => {
                // Mock data if news is empty (for visualization)
                const newsItem = typeof item === 'number' ? {
                  title: '标题标题标题标题标题标题',
                  excerpt: '正文缩略版正文缩略版正文缩略版正文缩略版...'
                } : item;

                return (
                  <div
                    key={idx}
                    className="relative w-full h-[100px] group cursor-pointer"
                    onClick={() => typeof item !== 'number' && setActiveNewsIndex(idx)}
                  >
                    <img
                      src="/images/sucai5/快报条条背景.png"
                      alt="Background"
                      className="absolute inset-0 w-full h-full object-contain md:object-fill drop-shadow-sm"
                    />
                    <div className="relative z-10 px-8 py-5 flex flex-col justify-center h-full">
                      <h4 className="font-bold text-lg text-lifurry-black group-hover:text-lifurry-orange transition-colors truncate w-[90%]">
                        {newsItem.title}
                      </h4>
                      <p className="text-xs text-gray-400 mt-1 truncate w-[85%]">
                        {newsItem.excerpt}
                      </p>
                    </div>
                    {/* Orange Bar Helper (Active State Visualization) - Optional depending on design */}
                    {typeof item !== 'number' && idx === activeNewsIndex && (
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-lifurry-orange z-20" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Right Decor */}
          <div className="absolute bottom-8 right-12 z-20 flex flex-col items-end gap-1">
            <img src="/images/sucai5/右下角小装饰.png" alt="Decoration" className="h-10 object-contain" />

          </div>

        </div>
      </section>


    </div>
  );
};

export default HomeView;
