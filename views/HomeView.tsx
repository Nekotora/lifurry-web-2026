import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
  useSpring,
} from "framer-motion";
import { CheckCircle2, ArrowRight, Star } from "lucide-react";
import { Language, Resident, ViewState, NewsItem } from "../types";
import { Translations } from "../i18n";
import { publicApi, Content } from "../services/api";
import { safeParseJsonObject } from "../utils/safeJson";
import { fetchPageConfig } from "../services/pageConfig";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
  ParallaxBackground,
  FloatingElement,
} from "../components/ScrollAnimations";
import {
  EnhancedCard,
  MagneticElement,
} from "../components/EnhancedInteractions";
import CarouselInner from "./CarouselInner";
import { PageFlipContainer } from "../components/PageFlipContainer";

const SECTION_COUNT = 5;

interface HomeViewProps {
  t: Translations;
  lang: Language;
  setView: (v: ViewState) => void;
  setSelectedResident: (r: Resident) => void;
  setShowAuth?: (show: boolean) => void;
  onOpenChat?: () => void;
  onSectionChange?: (section: number) => void;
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
    role: metadata.role || { cn: "", en: "", jp: "" },
    category: metadata.category || {
      cn: "特邀嘉宾",
      en: "Special Guest",
      jp: "特別ゲスト",
    },
    image: (() => {
      if (!content.image) {
        return "https://images.unsplash.com/photo-1542353436-312f0e1f67ff?w=800&q=80";
      }

      const decoded = content.image
        .replace(/&\/#x2F;/g, "//")
        .replace(/&#x2F;/g, "/")
        .replace(/&#x27;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");

      return decoded.startsWith("http") || decoded.startsWith("/")
        ? decoded
        : `/${decoded}`;
    })(),
    description: {
      cn: content.contentCn || "",
      en: content.contentEn || "",
      jp: content.contentJp || "",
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
    category: metadata.category || "公告",
    date:
      metadata.date ||
      new Date(content.createdAt)
        .toLocaleDateString("zh-CN")
        .replace(/\//g, "."),
    title: content.titleCn,
    excerpt: content.contentCn || "",
    image:
      content.image ||
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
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

const DEFAULT_GUESTS: Resident[] = [
  {
    id: "guest-placeholder-1",
    name: { cn: "一个名字", en: "一个名字", jp: "一个名字" },
    role: { cn: "头衔", en: "头衔", jp: "头衔" },
    category: { cn: "特邀嘉宾", en: "特邀嘉宾", jp: "特邀嘉宾" },
    image: "/resource/lifurry-main.jpg",
    description: { cn: "", en: "", jp: "" },
  },
  {
    id: "guest-placeholder-2",
    name: { cn: "一个名字", en: "一个名字", jp: "一个名字" },
    role: { cn: "头衔", en: "头衔", jp: "头衔" },
    category: { cn: "特邀嘉宾", en: "特邀嘉宾", jp: "特邀嘉宾" },
    image: "/resource/lifurry-guotang.jpg",
    description: { cn: "", en: "", jp: "" },
  },
  {
    id: "guest-placeholder-3",
    name: { cn: "一个名字", en: "一个名字", jp: "一个名字" },
    role: { cn: "头衔", en: "头衔", jp: "头衔" },
    category: { cn: "特邀嘉宾", en: "特邀嘉宾", jp: "特邀嘉宾" },
    image: "/resource/lifurry-yanwu.jpg",
    description: { cn: "", en: "", jp: "" },
  },
  {
    id: "guest-placeholder-4",
    name: { cn: "一个名字", en: "一个名字", jp: "一个名字" },
    role: { cn: "头衔", en: "头衔", jp: "头衔" },
    category: { cn: "特邀嘉宾", en: "特邀嘉宾", jp: "特邀嘉宾" },
    image: "/resource/lifurry-yintan.jpg",
    description: { cn: "", en: "", jp: "" },
  },
  {
    id: "guest-placeholder-5",
    name: { cn: "一个名字", en: "一个名字", jp: "一个名字" },
    role: { cn: "头衔", en: "头衔", jp: "头衔" },
    category: { cn: "特邀嘉宾", en: "特邀嘉宾", jp: "特邀嘉宾" },
    image: "/resource/lifurry-main.jpg",
    description: { cn: "", en: "", jp: "" },
  },
  {
    id: "guest-placeholder-6",
    name: { cn: "一个名字", en: "一个名字", jp: "一个名字" },
    role: { cn: "头衔", en: "头衔", jp: "头衔" },
    category: { cn: "特邀嘉宾", en: "特邀嘉宾", jp: "特邀嘉宾" },
    image: "/resource/lifurry-guotang.jpg",
    description: { cn: "", en: "", jp: "" },
  },
];

const DEFAULT_TICKETS: TicketTier[] = [
  {
    name: "普票",
    price: "298",
    desc: "基础入场与全套周边物料包",
    benefits: [],
  },
  {
    name: "赞助",
    price: "688",
    desc: "包含普票所有权益及进阶专属装备",
    benefits: [],
  },
  {
    name: "顶赞",
    price: "998",
    desc: "包含普票所有权益及进阶专属装备",
    benefits: [],
  },
];

const DEFAULT_NEWS: NewsItem[] = [
  {
    id: "news-placeholder-1",
    category: "公告",
    date: "2026/01/12",
    title: "特别礼遇标题标题你好",
    excerpt: "一些描述...",
    image: "/images/sucai5/暂用图.png",
  },
  {
    id: "news-placeholder-2",
    category: "公告",
    date: "2026/01/12",
    title: "标题标题标题标题标题标题",
    excerpt: "正文缩略版正文缩略版正文缩略版正文缩略版...",
    image: "/images/sucai5/暂用图.png",
  },
  {
    id: "news-placeholder-3",
    category: "公告",
    date: "2026/01/12",
    title: "标题标题标题标题标题标题",
    excerpt: "正文缩略版正文缩略版正文缩略版正文缩略版...",
    image: "/images/sucai5/暂用图.png",
  },
  {
    id: "news-placeholder-4",
    category: "公告",
    date: "2026/01/12",
    title: "标题标题标题标题标题标题",
    excerpt: "正文缩略版正文缩略版正文缩略版正文缩略版...",
    image: "/images/sucai5/暂用图.png",
  },
];

const DEFAULT_STORY_TEXT =
  "星空，一切愿望的起始之地,亦是我们的诞生之地。每当夜空中划过一颗流星，都将有 数不清的新生命在理想的幻境中诞生。这些愿望建造起层层高楼，构筑起你我的血肉。";

const MouseTrackingCharacter: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const offsetX = useTransform(mouseX, [-1, 1], [-8, 8]);
  const offsetY = useTransform(mouseY, [-1, 1], [-8, 8]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = (e.clientX - centerX) / (rect.width / 2);
      const deltaY = (e.clientY - centerY) / (rect.height / 2);

      mouseX.set(Math.max(-1, Math.min(1, deltaX)));
      mouseY.set(Math.max(-1, Math.min(1, deltaY)));
    },
    [mouseX, mouseY],
  );

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    animate(mouseX, 0, { duration: 0.5, ease: "easeOut" });
    animate(mouseY, 0, { duration: 0.5, ease: "easeOut" });
  }, [mouseX, mouseY]);

  return (
    <>
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        role="presentation"
        className="absolute pointer-events-auto"
        style={{
          width: "120%",
          height: "120%",
          top: "-10%",
          left: "-10%",
          zIndex: 3,
        }}
      />
      <FloatingElement intensity="light" duration={4}>
        <motion.img
          src="/images/云狸 1.png"
          alt="云狸"
          className="absolute z-[2] object-contain pointer-events-none"
          style={{
            width: "73%",
            top: "-32px",
            left: "6%",
            x: offsetX,
            y: offsetY,
          }}
        />
      </FloatingElement>
    </>
  );
};

const HomeView: React.FC<HomeViewProps> = ({
  t,
  lang,
  setView,
  setSelectedResident,
  setShowAuth,
  onOpenChat,
  onSectionChange,
}) => {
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
  const [prevSection, setPrevSection] = useState(0);
  const [displayedSection, setDisplayedSection] = useState(0);

  // Mouse parallax state for hero background
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const heroMouseX = useMotionValue(0);
  const heroMouseY = useMotionValue(0);

  // Spring animation for smooth mouse follow
  const springConfig = { stiffness: 50, damping: 20 };
  const heroX = useSpring(heroMouseX, springConfig);
  const heroY = useSpring(heroMouseY, springConfig);

  /* Scroll logic replaced by PageFlipContainer */
  const scrollToSection = useCallback((index: number) => {
    setActiveSection(index);
  }, []);

  useEffect(() => {
    setPrevSection(activeSection);
    onSectionChange?.(activeSection);

    const timer = setTimeout(() => {
      setDisplayedSection(activeSection);
    }, 300);

    return () => clearTimeout(timer);
  }, [activeSection, onSectionChange]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobileDevice(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isMobileDevice) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      const xPct = (e.clientX / window.innerWidth - 0.5) * 30;
      const yPct = (e.clientY / window.innerHeight - 0.5) * 30;
      heroMouseX.set(xPct);
      heroMouseY.set(yPct);
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isMobileDevice, heroMouseX, heroMouseY]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadError(null);

        const guestResponse = await publicApi.getGuests(50);
        if (guestResponse.success) {
          const loadedGuests = (guestResponse.data || []).map(
            contentToResident,
          );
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
                    if (typeof b === "string") {
                      return b;
                    } else if (b && typeof b === "object" && b.text) {
                      return b.text;
                    }
                    return String(b);
                  });
                }
              }
              return {
                name: item.titleCn,
                price: metadata.price || "¥0",
                originalPrice: metadata.originalPrice,
                priceLabel: metadata.priceLabel,
                desc: item.contentCn || "",
                benefits: benefits,
              };
            })
            .sort((a, b) => {
              const priceA = parseInt(a.price.replace(/[^\d]/g, "")) || 0;
              const priceB = parseInt(b.price.replace(/[^\d]/g, "")) || 0;
              return priceA - priceB;
            });
          setTickets(loadedTickets);
        }

        try {
          const cfg = await fetchPageConfig<HeroConfig>("hero-config");
          if (cfg) setHeroConfig(cfg);
        } catch (error) {
          // ignore
        }

        try {
          const cfg = await fetchPageConfig<StoryConfig>("story-intro-config");
          if (cfg) setStoryConfig(cfg);
        } catch (error) {
          // ignore
        }
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn("加载数据失败，使用本地数据:", error);
        }
        setLoadError(error instanceof Error ? error.message : "加载数据失败");
      } finally {
        setDataLoaded(true);
      }
    };

    loadData();
  }, []);

  const displayGuests = guests.length > 0 ? guests : DEFAULT_GUESTS;
  const displayTickets = tickets.length > 0 ? tickets : DEFAULT_TICKETS;
  const displayNews = news.length > 0 ? news : DEFAULT_NEWS;
  const getStoryText = () => {
    if (!storyConfig) return DEFAULT_STORY_TEXT;
    const langKey =
      lang === "en" ? "contentEn" : lang === "jp" ? "contentJp" : "contentCn";
    return (
      (storyConfig as any)[langKey] ||
      storyConfig.contentCn ||
      DEFAULT_STORY_TEXT
    );
  };

  useEffect(() => {
    if (activeNewsIndex >= displayNews.length) {
      setActiveNewsIndex(0);
    }
  }, [activeNewsIndex, displayNews.length]);

  return (
    <>
      {/* Left Navigation Indicator - Fixed Position (Hidden on mobile) */}
      <div className="hidden md:flex fixed left-8 top-1/2 -translate-y-1/2 z-50 flex-col items-center gap-6">
        {Array.from({ length: SECTION_COUNT }).map((_, index) => {
          const isActive = index === activeSection;
          return (
            <button
              key={index}
              type="button"
              className="relative w-10 h-10 flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
              onClick={() => scrollToSection(index)}
              aria-label={`Go to section ${index + 1}`}
            >
              <AnimatePresence initial={false} mode="wait">
                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{
                      scale: [1, 1.1, 1],
                      opacity: 1,
                      rotate: [0, 360],
                    }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{
                      layout: { duration: 0.3, ease: "easeInOut" },
                      scale: {
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                      rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                      opacity: { duration: 0.2 },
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

              <motion.img
                src={
                  displayedSection === index
                    ? "/images/被选中十字.png"
                    : "/images/十字.png"
                }
                alt={
                  displayedSection === index
                    ? "Current section"
                    : "Go to section"
                }
                className="w-5 h-5 object-contain relative z-10"
              />
            </button>
          );
        })}
      </div>

      <PageFlipContainer
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        sectionCount={SECTION_COUNT}
      >
        {/* Hero Section - Full Screen */}
        <section className="relative w-full h-dvh min-h-0 max-h-dvh snap-start overflow-hidden flex-shrink-0">
          {/* Background Layer */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            <motion.img
              src={heroConfig?.backgroundImage || "/images/banner背景.png"}
              alt="Hero Background"
              className="w-full h-full object-cover object-[70%_100%] md:object-bottom"
              style={{
                x: isMobileDevice ? 0 : heroX,
                y: isMobileDevice ? 0 : heroY,
                scale: 1.15,
              }}
              animate={{
                scale: [1.15, 1.2, 1.15],
              }}
              transition={{
                scale: {
                  duration: 20,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                },
              }}
            />
          </div>

          {/* Content Layer */}
          <div className="relative z-10 w-full h-full max-w-[1920px] mx-auto px-6 md:px-12 pt-[18vh] md:pt-[110px] flex flex-col justify-start md:justify-between pb-12 pointer-events-none">
            {/* Main Visual - Right Aligned (Mobile: Top center/right) */}
            <div className="flex flex-col items-center md:items-end w-full md:pr-20 mt-4 md:mt-8 pointer-events-auto">
              <div className="flex flex-col items-center md:items-end gap-6 md:gap-6">
                <motion.img
                  initial={false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                  src="/images/hero_title.png"
                  alt="2026 Contact Season"
                  className="w-[90%] max-w-[420px] md:w-auto h-auto md:h-[280px] object-contain"
                />
                <div className="flex flex-col items-center md:items-end gap-6 md:gap-4 mt-6 md:mt-0">
                  <motion.button
                    initial={false}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    onClick={() => setView("tickets")}
                  >
                    <img
                      src="/images/btn_ticket.png"
                      alt="Buy Tickets"
                      className="h-14 md:h-16 w-auto object-contain"
                    />
                  </motion.button>

                  {setShowAuth && (
                    <motion.button
                      initial={false}
                      animate={{ opacity: 1, x: 0 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 25,
                      }}
                      onClick={() => setShowAuth(true)}
                    >
                      <img
                        src="/images/btn_login.png"
                        alt="Resident Login"
                        className="h-14 md:h-16 w-auto object-contain"
                      />
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Elements */}
          {/* Left: Social Icons & Ticker (Mobile: Bottom Left/Adjusted) */}
          <div className="absolute bottom-20 md:bottom-10 left-6 md:left-16 flex flex-col gap-4 md:gap-6 items-start z-20 pointer-events-auto scale-90 md:scale-100 origin-bottom-left">
            {/* Layer 1: Social Icons */}
            <div className="flex items-center gap-6 md:gap-8 pl-1">
              {[
                { name: "Weibo", src: "/images/social_weibo.png" },
                { name: "Douyin", src: "/images/social_douyin.png" },
                { name: "Bilibili", src: "/images/social_bilibili.png" },
                { name: "QQ", src: "/images/social_qq.png" },
              ].map((social) => (
                <button
                  key={social.name}
                  className="hover:scale-110 transition-transform hover:opacity-80"
                >
                  <img
                    src={social.src}
                    alt={social.name}
                    className="h-8 md:h-10 w-auto object-contain"
                  />
                </button>
              ))}
            </div>

            {/* Layer 2: Branding Logo */}
            <div className="w-60 md:w-[420px] -ml-2 md:-ml-3">
              <img
                src="/images/hero_lifurry_text.png"
                alt="Lifurry"
                className="w-full h-auto object-contain"
              />
            </div>

            {/* Layer 3: Ticker */}
            <div
              className="relative mt-2 md:mt-3 group cursor-default"
              style={{ width: "300px", maxWidth: "100%", height: "39px" }}
            >
              <div className="absolute inset-0 z-10">
                <img
                  src="/images/ticker_deco.png"
                  alt="Notification"
                  className="w-full h-full object-fill"
                />
              </div>
              <div
                className="absolute top-1/2 left-[60px] md:left-[70px] -translate-y-1/2 h-6 flex items-center overflow-hidden z-20"
                style={{ width: "calc(100% - 80px)" }}
              >
                <div className="w-full h-full overflow-hidden relative flex items-center">
                  <motion.div
                    animate={{ x: [0, -600] }}
                    transition={{
                      duration: 15,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="flex gap-8 whitespace-nowrap absolute left-0"
                  >
                    {[1, 2, 3, 4].map((i) => (
                      <span
                        key={i}
                        className="text-white text-[11px] font-mono font-bold tracking-[0.15em] uppercase opacity-95 inline-block"
                      >
                        SPECIAL COMMUNICATION \\\ WITH
                      </span>
                    ))}
                  </motion.div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Floating Button (Mobile: Bottom Right, smaller) */}
          <div className="absolute bottom-20 md:bottom-24 right-4 md:right-12 z-20 flex items-center justify-center w-24 h-24 md:w-32 md:h-32 pointer-events-auto">
            <div className="absolute inset-0 flex items-center justify-center opacity-80 pointer-events-none">
              <img
                src="/images/bg_dots.png"
                alt=""
                className="w-full h-full object-contain scale-150 transform translate-y-3 translate-x-3 md:translate-y-4 md:translate-x-4"
              />
            </div>
            <button
              className="relative z-10 hover:scale-105 transition-transform cursor-pointer"
              onClick={() => onOpenChat?.()}
            >
              <img
                src="/images/btn_float.png"
                alt="Chat"
                className="w-[60px] md:w-[88px] h-auto object-contain drop-shadow-xl"
              />
            </button>
          </div>

          {/* Center Bottom Arrow (Mobile: Smaller, slightly higher) */}
          <div className="absolute left-1/2 bottom-4 md:bottom-8 -translate-x-1/2 z-20 flex flex-col items-center gap-2 md:gap-3 pointer-events-none">
            <motion.img
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 1 }}
              src="/images/arrow_text.png"
              alt="Discover"
              className="h-4 md:h-6 w-auto object-contain brightness-0 invert opacity-90"
            />
            <div className="animate-bounce">
              <img
                src="/images/arrow_down.png"
                alt="Scroll Down"
                className="w-8 md:w-10 h-auto object-contain"
              />
            </div>
          </div>
        </section>

        {/* About Lixiangcheng Section - Full Screen Page 2 */}
        <section className="relative w-full h-dvh min-h-0 max-h-dvh snap-start overflow-hidden bg-white flex-shrink-0">
          <div className="w-full h-full max-w-[1400px] mx-auto px-6 md:px-16 flex items-center justify-center">
            <div className="flex flex-col md:flex-row gap-2 md:gap-8 items-center md:items-start w-full h-full md:h-auto overflow-hidden md:overflow-visible pt-[15vh] md:pt-0 pb-[10vh] md:pb-0 justify-between md:justify-start">
              {/* Left Content */}
              <ScrollReveal
                direction="left"
                delay={0.2}
                className="w-full md:w-1/2 flex flex-col gap-3 md:gap-5 relative items-center md:items-start text-center md:text-left flex-shrink-0"
              >
                {/* Title with 3 modules: 关于狸想城.png, 关于狸想城2.png, 关于狸想城3.png */}
                <StaggerContainer
                  staggerDelay={0.2}
                  className="flex items-start gap-2 md:gap-4 flex-nowrap scale-90 md:scale-100 origin-center md:origin-left"
                >
                  <StaggerItem>
                    <img
                      src="/images/关于狸想城.png"
                      alt="关于狸想城"
                      className="h-12 md:h-14 object-contain flex-shrink-0"
                      style={{ maxWidth: "60vw", height: "auto" }}
                    />
                  </StaggerItem>
                  <StaggerItem>
                    <img
                      src="/images/关于狸想城2.png"
                      alt="Decoration"
                      className="h-14 md:h-16 object-contain mt-1 md:mt-2 opacity-70 flex-shrink-0"
                    />
                  </StaggerItem>
                  <StaggerItem>
                    <img
                      src="/images/关于狸想城3.png"
                      alt="Dots Pattern"
                      className="h-4 md:h-6 object-contain mt-2 md:mt-2 flex-shrink-0 hidden md:block"
                    />
                  </StaggerItem>
                </StaggerContainer>

                {/* WELCOME badge */}
                <ScrollReveal
                  direction="fade"
                  delay={0.4}
                  className="w-full flex justify-center md:justify-start"
                >
                  <img
                    src="/images/welcome.png"
                    alt="WELCOME!"
                    className="h-6 md:h-7 w-fit object-contain"
                  />
                </ScrollReveal>

                {/* Description text */}
                <ScrollReveal direction="up" delay={0.6}>
                  <p className="text-lifurry-black/60 text-sm md:text-lg leading-relaxed max-w-md px-4 md:px-0 h-auto md:h-[120px] line-clamp-3 md:line-clamp-none">
                    {getStoryText()}
                  </p>
                </ScrollReveal>

                {/* Button - using image */}
                <ScrollReveal direction="scale" delay={0.8}>
                  <MagneticElement strength={0.2}>
                    <button
                      onClick={() => setView("story")}
                      className="mt-2 md:mt-2 hover:scale-105 transition-transform"
                    >
                      <img
                        src="/images/btn_read_settings.png"
                        alt="阅读完整设定"
                        className="h-12 md:h-12 w-auto object-contain"
                        style={{ maxWidth: "240px" }}
                      />
                    </button>
                  </MagneticElement>
                </ScrollReveal>
              </ScrollReveal>

              {/* Right Content - Character Illustration */}
              <ScrollReveal
                direction="right"
                delay={0.3}
                className="w-full md:w-1/2 relative flex justify-center items-center mt-2 md:mt-0 flex-grow min-h-0"
              >
                {/* Container for the illustration composition - Responsive Scaling */}
                <div className="relative w-[300px] h-[280px] md:w-[520px] md:h-[480px] scale-75 md:scale-100 origin-center md:origin-top">
                  {/* Orange background shape - Layer 1 */}
                  <ParallaxBackground speed={0.2}>
                    <img
                      src="/images/主页2主体.png"
                      alt="Background"
                      className="absolute z-[1] object-contain"
                      style={{
                        width: "77%", // 400/520
                        left: "0%",
                        top: "29%", // 140/480
                      }}
                    />
                  </ParallaxBackground>

                  {/* Green decorative block - Layer 0 */}
                  <img
                    src="/images/主页2主体右下.png"
                    alt=""
                    className="absolute z-0 object-contain"
                    style={{
                      width: "42%",
                      top: "83%",
                      left: "54%",
                    }}
                  />

                  <MouseTrackingCharacter />

                  {/* Star decoration - bottom left */}
                  <img
                    src="/images/star_decoration.png"
                    alt=""
                    className="absolute z-20 w-[27%] object-contain"
                    style={{
                      top: "86%",
                      left: "-23%",
                    }}
                  />

                  {/* Star decoration - top right */}
                  <img
                    src="/images/star_decoration.png"
                    alt=""
                    className="absolute z-20 w-[25%] object-contain"
                    style={{
                      top: "31%",
                      left: "77%",
                    }}
                  />

                  {/* Bottom left info area - Responsive positioning */}
                  <div className="absolute flex flex-col gap-1 z-20 bottom-[-3%] left-[5%] md:bottom-[-20%] md:left-[18%]">
                    {/* INFO label and orange blocks row */}
                    <div className="flex items-center gap-1.5 transform scale-75 md:scale-100 origin-left">
                      <img
                        src="/images/Frame 78.png"
                        alt=""
                        className="h-5 object-contain"
                      />
                      <img
                        src="/images/INFO.png"
                        alt="INFO"
                        className="h-3.5 object-contain"
                      />
                      <img
                        src="/images/Frame 83.png"
                        alt=""
                        className="h-4 object-contain"
                      />
                    </div>

                    {/* System.World text */}
                    <img
                      src="/images/SYSTEM.World (search).png"
                      alt="SYSTEM.World"
                      className="h-3 object-contain opacity-70 scale-75 md:scale-100 origin-left"
                    />
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Guest Committee Section - Full Screen Page 3 - Scrolling Cards */}
        <section
          key="guest-committee-section"
          className="relative w-full h-dvh min-h-0 max-h-dvh snap-start bg-white overflow-hidden flex-shrink-0"
          data-cursor-section="guest-committee"
        >
          {/* Scaled Container - Responsive Scaling */}
          <div className="relative w-full h-full md:origin-top-left md:w-[111.111%] md:scale-90">
            <img
              src="/images/sucai3/右侧栏.png"
              alt=""
              className="absolute right-[-20%] md:right-[15%] top-0 md:top-[5%] h-full w-auto object-cover z-10 opacity-80 mix-blend-multiply scale-50 md:scale-100 origin-top-right md:origin-top-right"
              style={{
                paddingLeft: "88px",
                paddingRight: "88px",
                height: "686px",
                width: "178px",
                marginTop: "70px",
                marginBottom: "70px",
                marginLeft: "-2px",
                marginRight: "-2px",
              }}
            />

            {/* Grid Background - Adjusted height */}
            <div className="absolute bottom-0 md:-bottom-[10%] left-0 right-0 h-[25%] md:h-[33%] pointer-events-none z-0">
              <img
                src="/images/sucai3/透视网格背景.png"
                alt=""
                className="w-full h-full object-fill object-bottom opacity-80 brightness-90 saturate-200"
              />
            </div>

            {/* Top Right: Guest Committee Composite (Mobile: Centered and Lower) */}
            <div
              key="guest-committee-container"
              className="absolute left-1/2 -translate-x-1/2 top-[14%] md:left-auto md:translate-x-0 md:right-[5%] md:top-[33%] flex flex-col items-center md:items-start gap-1 z-20 pointer-events-none scale-100 md:scale-100 origin-top"
            >
              {/* Top: Large Title "嘉宾委员会" (Restored) */}
              <img
                src="/images/sucai3/嘉宾委员会.png"
                alt="Guest Committee"
                className="h-24 md:h-20 object-contain w-auto min-w-[240px] md:min-w-0 md:w-[220px]"
              />

              <div className="hidden md:flex items-start gap-1.5 mt-1 pl-1">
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

            {/* Bottom Right Decoration (Decoration.png) */}
            <div
              className="absolute right-4 bottom-24 md:right-[12%] md:bottom-[10%] z-20"
              data-cursor-element-id="cursor-bottom-right-decoration"
            >
              <img
                src="/images/sucai3/装饰.png"
                className="h-3 md:h-4 object-contain"
                alt="Decoration"
                data-cursor-element-id="cursor-decoration-img"
                style={{ width: "93px", height: "40px" }}
              />
            </div>

            {/* Bottom Left Decoration (Access Code) */}
            <div className="absolute left-6 bottom-24 md:left-[18%] md:bottom-[12%] z-20">
              <div className="flex items-center gap-2">
                <img
                  src="/images/sucai3/_ ACCESS CODE_ [RESIDENTS] ACCEPTED.png"
                  alt="ACCESS CODE"
                  className="h-2.5 md:h-3 object-contain opacity-70"
                />
              </div>
            </div>

            {/* Carousel Container - Constrained Width (Asymmetric Layout) */}
            <div className="absolute top-[50%] md:top-[53%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-full md:w-[55%] px-0 md:px-0 max-w-[1250px] h-[400px] md:h-[580px] flex items-center justify-center pointer-events-none scale-100 md:scale-100">
              {/* Left Blocking Bar - REMOVED per user request */}

              {/* Carousel Track */}
              <div className="relative w-full h-full z-10 flex items-center overflow-hidden pointer-events-auto">
                <div className="absolute w-full h-full flex items-center">
                  {/*
                    Carousel Guests list
                 */}
                  {(() => {
                    return <CarouselInner guests={displayGuests} lang={lang} />;
                  })()}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Entry Pass Section - Full Screen Page 4 */}
        <section className="relative w-full h-dvh min-h-0 max-h-dvh snap-start bg-white overflow-hidden flex-shrink-0">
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
            {/* Header Area - HIDDEN on Mobile */}
            <div className="hidden md:flex absolute md:top-[20%] md:left-[18%] md:flex-row md:w-auto gap-4 z-20">
              {/* Title Group */}
              <div className="flex items-center gap-2 md:gap-4 scale-75 md:scale-100 origin-center md:origin-left">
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
                  className="h-10 md:h-14 object-contain"
                />
              </div>

              {/* Ticket Center Button */}
              <div className="ml-auto pointer-events-auto">
                <button
                  className="hover:scale-105 transition-transform"
                  onClick={() => setView("tickets")}
                >
                  <img
                    src="/images/sucai4/前往票务中心按钮.png"
                    alt="Ticket Center"
                    className="h-14 object-contain"
                  />
                </button>
              </div>
            </div>

            {/* Center Cards - Vertical column on Mobile, fits screen */}
            <StaggerContainer
              className="absolute top-[54%] -translate-y-1/2 md:top-[55%] lg:top-[58%] left-1/2 -translate-x-1/2 md:-translate-y-1/2 flex flex-col md:flex-row flex-nowrap items-center justify-center gap-2 md:gap-16 z-30 w-full px-4 md:px-0 scale-75 md:scale-100 origin-center h-auto"
              staggerDelay={0.15}
            >
              {displayTickets.map((item, index) => {
                const isSelected = hoveredPass === index;
                return (
                  <StaggerItem key={index}>
                    <EnhancedCard
                      hoverable={true}
                      className={`
                          relative flex flex-col items-center gap-2 md:gap-6 cursor-pointer flex-shrink-0 group origin-center
                          ${isSelected ? "z-10" : "z-0"}
                        `}
                      onMouseEnter={() => setHoveredPass(index)}
                      onMouseLeave={() => setHoveredPass(null)}
                      onClick={() => setView("tickets")}
                      style={{ width: "auto" }}
                    >
                      {/* Card Visual Container */}
                      <div
                        className={`
                            relative transition-all duration-300
                            w-[280px] max-w-[80vw] md:w-[350px] md:max-w-none
                            ${isSelected ? "scale-105 z-10" : "scale-100 opacity-90"}
                          `}
                      >
                        {/* Layer 0: Background Card Image */}
                        <img
                          src={
                            isSelected
                              ? "/images/sucai4/选中卡片.png"
                              : "/images/sucai4/未选中卡片.png"
                          }
                          alt="Card Background"
                          className="w-full h-auto object-contain drop-shadow-2xl"
                        />

                        {/* Layer 1: Dynamic Content Overlay */}
                        <div className="absolute inset-0 flex flex-col pt-[5%] px-[5%] pb-[12%]">
                          {/* Image Container - Masked */}
                          <div className="w-full aspect-[4/3] relative overflow-hidden rounded-tl-[30px] md:rounded-tl-[50px]">
                            <img
                              src="/images/sucai4/卡片内图片1.png"
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Content Section */}
                          <div className="mt-2 md:mt-4 flex flex-col gap-1 px-2">
                            <div className="flex flex-row md:flex-col justify-between md:justify-start items-center md:items-start w-full">
                              <h3 className="text-xl md:text-2xl font-black text-lifurry-black">
                                {item.name}
                              </h3>

                              {/* Mobile Price: Inline */}
                              <div className="flex md:hidden items-baseline gap-1">
                                <span
                                  className={`text-sm font-bold ${isSelected ? "text-lifurry-orange" : "text-gray-400"}`}
                                >
                                  ¥
                                </span>
                                <span
                                  className={`text-xl font-black ${isSelected ? "text-lifurry-orange" : "text-gray-500"}`}
                                >
                                  {item.price}
                                </span>
                              </div>
                            </div>

                            <p className="text-[10px] md:text-xs text-gray-400 font-medium leading-relaxed truncate text-left">
                              {item.desc}
                            </p>

                            {/* Desktop Price: Below */}
                            <div className="hidden md:flex mt-1 md:mt-2 items-baseline gap-1">
                              <span
                                className={`text-base md:text-lg font-bold ${isSelected ? "text-lifurry-orange" : "text-gray-400"}`}
                              >
                                ¥
                              </span>
                              <span
                                className={`text-2xl md:text-3xl font-black ${isSelected ? "text-lifurry-orange" : "text-gray-500"}`}
                              >
                                {item.price}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Footer Dot - Centered below the card */}
                      <img
                        src={
                          isSelected
                            ? "/images/sucai4/被选中卡片底部效果.png"
                            : "/images/sucai4/未被选中卡片底部效果.png"
                        }
                        alt="status"
                        className={`
                           object-contain transition-all duration-300 hidden md:block
                           ${isSelected ? "h-4 md:h-6" : "h-2 md:h-3 md:h-4"}
                        `}
                      />
                    </EnhancedCard>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>

            {/* Decorations */}

            {/* Decorations - Hidden on Mobile to ensure card visibility */}
            {/* Material 2 (Decoration 02) */}
            <div
              className="hidden md:block absolute bottom-[10%] left-1/2 -translate-x-1/2 z-10 pointer-events-none"
              style={{ width: "1919px" }}
            >
              <img
                src="/images/sucai4/装饰块02.png"
                alt="Decoration 02"
                className="h-[60px] w-auto object-contain"
              />
            </div>

            {/* Material 1 (Decoration 01) */}
            <div
              className="hidden md:block absolute bottom-[16%] left-1/2 -translate-x-1/2 z-20 pointer-events-none"
              style={{
                height: "50px",
                marginLeft: "-597px",
                marginRight: "-597px",
                marginTop: "-50px",
                marginBottom: "-50px",
              }}
            >
              <img
                src="/images/sucai4/装饰块01.png"
                alt="Decoration 01"
                className="w-[120px] h-auto object-contain opacity-90"
              />
            </div>

            {/* Access Code - Bottom Right */}
            <div className="hidden md:block absolute bottom-[5%] right-[5%] z-20">
              <img
                src="/images/sucai4/access_code_new.png"
                alt="Access Code"
                className="h-3 object-contain opacity-70"
              />
            </div>
          </div>
        </section>

        {/* Recent News Section - Full Screen Page 5 - Below Entry Pass */}
        <section className="relative w-full h-dvh min-h-0 max-h-dvh snap-start bg-white overflow-hidden flex flex-col justify-center flex-shrink-0">
          <div className="relative w-full h-full max-w-[1600px] mx-auto px-6 md:px-12 pt-24 md:pt-20 pb-4 md:pb-12 flex flex-col">
            {/* Header Row - Responsive - Centered on Mobile */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="flex flex-col items-center md:flex-row md:items-center gap-2 md:gap-6 mb-4 md:mb-8 relative z-20"
            >
              {/* Title Group - Centered, hide extras on mobile */}
              <div className="flex items-center justify-center gap-2 md:gap-4 h-auto md:h-16 shrink-0">
                <motion.img
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                  src="/images/sucai5/近期动态.png"
                  alt="Recent News"
                  className="h-12 md:h-full w-auto object-contain"
                />
                <motion.img
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                  src="/images/sucai5/近期动态2.png"
                  alt="Decoration"
                  className="hidden md:block h-full w-auto object-contain p-2"
                />
                <motion.img
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.3, delay: 0.25 }}
                  src="/images/sucai5/近期动态3.png"
                  alt="Subtitle"
                  className="hidden md:block h-[58px] w-auto object-contain self-center"
                />
              </div>

              {/* Read All Button - Below Title on Mobile */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.3, delay: 0.35 }}
                className="md:ml-auto static mt-2 md:mt-0"
              >
                <button className="hover:scale-105 transition-transform">
                  <img
                    src="/images/sucai5/查看全部快报按钮.png"
                    alt="View All"
                    className="h-10 md:h-12 w-auto object-contain"
                  />
                </button>
              </motion.div>
            </motion.div>

            <div className="flex flex-col md:flex-row gap-4 md:gap-16 flex-grow relative z-20 overflow-y-auto md:overflow-visible">
              {/* Left Column - Featured Content (Visible Image on Mobile) */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.45, ease: "easeOut" }}
                className="flex w-full md:w-[60%] relative h-[240px] md:h-[660px] items-center md:pl-[29px] md:pr-[29px] md:-ml-4 md:-mr-4 mt-0 md:mt-[-26px] mb-0 md:mb-[-26px] scale-100 md:scale-100 origin-top shrink-0"
              >
                {/* Layer 1: The L-Shape Border Image (Hidden on small mobile if needed, or scaled) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.3, delay: 0.6 }}
                  className="relative h-[85%] z-0 hidden md:block"
                >
                  <img
                    src="/images/sucai5/左侧边框.png"
                    alt="Border"
                    className="h-[489px] w-[266px] object-contain p-0 mx-[4px] my-[-7px]"
                  />
                  {/* Left Bottom Decor */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.3, delay: 0.75 }}
                    className="absolute -left-8 bottom-0"
                  >
                    <img
                      src="/images/sucai5/左下角小装饰.png"
                      alt=""
                      className="w-[224px] h-[43px] object-contain opacity-100 mx-[37px] my-[-23px]"
                    />
                  </motion.div>
                </motion.div>

                {/* Layer 2: The Content (Embedded/Overlapping - Responsive) */}
                <div className="relative md:absolute md:left-[32%] top-0 md:top-1/2 md:-translate-y-[45%] z-10 flex flex-col w-full md:w-[601px] h-auto md:h-[641px] md:-mt-[34px] md:-mb-[34px] md:-ml-[93px] md:-mr-[93px] px-0 items-center md:items-start">
                  {/* Date Header - Hidden on Mobile */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.3, delay: 0.65 }}
                    className="hidden md:block text-lifurry-orange font-bold text-lg mb-1 md:mb-2 mr-0 md:mr-2 h-8 w-full text-left md:text-right px-4 md:px-0"
                  >
                    &gt; {displayNews[activeNewsIndex]?.date || "2026/01/12"}
                  </motion.div>

                  {/* Photo - Responsive sizing */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.4, delay: 0.7 }}
                    className="w-full md:w-[562px] aspect-video md:h-[336px] rounded-lg overflow-hidden bg-gray-100 shadow-lg mb-4 md:mb-6 group cursor-pointer pt-0 pb-0 mt-[2px] ml-0 md:ml-[-11px]"
                  >
                    <img
                      src={
                        displayNews[activeNewsIndex]?.image ||
                        "/images/sucai5/暂用图.png"
                      }
                      alt="News Featured"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 mx-0 md:mx-[3px] my-0"
                    />
                  </motion.div>

                  {/* Controls & Title Area - "Embedded" - HIDDEN on Mobile per user request */}
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.3, delay: 0.85 }}
                    className="hidden md:flex bg-white/0 rounded-xl p-2 ml-0 md:ml-[12px] mr-0 md:mr-[12px] my-[10px] w-full"
                  >
                    <div className="flex flex-col gap-2 md:gap-4 w-full">
                      <div className="flex flex-col md:flex-row items-start gap-4">
                        {/* Toggle Button */}
                        <div className="flex-shrink-0 relative w-[182px] h-[49px] hover:scale-105 transition-transform cursor-pointer mt-0 md:mt-[-20px] mb-0 md:mb-[-20px] self-start">
                          <img
                            src="/images/sucai5/左右条目切换按钮.png"
                            alt="Toggle"
                            className="w-[154px] h-full object-contain object-left px-[5px] mt-[6px] mb-[6px] ml-[-13px] mr-[-13px]"
                          />
                          <div
                            className="absolute left-0 top-0 w-1/2 h-full"
                            onClick={() =>
                              setActiveNewsIndex(
                                (prev) =>
                                  (prev - 1 + Math.max(1, displayNews.length)) %
                                  Math.max(1, displayNews.length),
                              )
                            }
                            title="Previous"
                          ></div>
                          <div
                            className="absolute right-0 top-0 w-1/2 h-full"
                            onClick={() =>
                              setActiveNewsIndex(
                                (prev) =>
                                  (prev + 1) % Math.max(1, displayNews.length),
                              )
                            }
                            title="Next"
                          ></div>
                        </div>

                        <div className="flex-1 min-w-0 w-full pl-4 md:pl-0">
                          {/* Title - Responsive width/height removal */}
                          <div className="overflow-hidden w-full md:w-[439px] h-auto md:h-[45px] ml-0 md:ml-[-55px] mr-0 md:mr-[-55px]">
                            <AnimatePresence mode="wait">
                              <motion.h3
                                key={`title-${activeNewsIndex}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                                className="text-xl md:text-3xl font-black text-lifurry-orange leading-tight md:leading-none"
                              >
                                {displayNews[activeNewsIndex]?.title ||
                                  "特别礼遇标题标题你好"}
                              </motion.h3>
                            </AnimatePresence>
                          </div>

                          {/* Description */}
                          <div className="overflow-hidden mt-2 ml-0 md:ml-[-58px] mr-0 md:mr-[-16px]">
                            <AnimatePresence mode="wait">
                              <motion.p
                                key={`desc-${activeNewsIndex}`}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -15 }}
                                transition={{
                                  duration: 0.4,
                                  ease: "easeOut",
                                  delay: 0.1,
                                }}
                                className="text-gray-500 text-xs leading-relaxed line-clamp-3 md:line-clamp-2"
                              >
                                {displayNews[activeNewsIndex]?.excerpt ||
                                  "一些描述..."}
                              </motion.p>
                            </AnimatePresence>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              {/* Right Column - News List (Responsive Width) */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.6, ease: "easeOut" }}
                className="w-full md:w-[40%]"
              >
                <StaggerContainer
                  className="flex flex-col gap-3 md:gap-5 pt-0 md:pt-8 relative z-20 pb-20 md:pb-0"
                  staggerDelay={0.1}
                >
                  {displayNews.slice(0, 4).map((item, idx) => {
                    const newsItem = item;

                    return (
                      <StaggerItem
                        key={idx}
                        className={`${idx > 1 ? "hidden md:block" : ""}`}
                      >
                        <EnhancedCard
                          hoverable={false}
                          className={`relative w-full h-[80px] md:h-[100px] group cursor-pointer flex-shrink-0`}
                          onClick={() => setActiveNewsIndex(idx)}
                        >
                          <img
                            src="/images/sucai5/快报条条背景.png"
                            alt="Background"
                            className="absolute inset-0 w-full h-full object-fill drop-shadow-sm"
                          />
                          <div className="relative z-10 pl-6 pr-4 md:px-8 py-3 md:py-5 flex flex-col justify-center h-full">
                            <h4 className="font-bold text-sm md:text-lg text-lifurry-black group-hover:text-lifurry-orange transition-colors truncate w-full">
                              {newsItem.title}
                            </h4>
                            <p className="text-[11px] md:text-xs text-gray-400 mt-0.5 md:mt-1 truncate w-full">
                              {newsItem.excerpt}
                            </p>
                          </div>
                          {/* Orange Bar Helper (Active State Visualization) - Optional depending on design */}
                          {idx === activeNewsIndex && (
                            <motion.div
                              className="absolute left-0 top-0 bottom-0 w-1.5 bg-lifurry-orange z-20"
                              layoutId="activeIndicator"
                              transition={{
                                duration: 0.3,
                                ease: [0.25, 0.46, 0.45, 0.94],
                              }}
                            />
                          )}
                        </EnhancedCard>
                      </StaggerItem>
                    );
                  })}
                </StaggerContainer>
              </motion.div>
            </div>

            {/* Bottom Right Decor - Hidden on Mobile */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.3, delay: 1.0, ease: "easeOut" }}
              className="hidden md:flex absolute bottom-8 right-12 z-20 flex-col items-end gap-1"
            >
              <img
                src="/images/sucai5/右下角小装饰.png"
                alt="Decoration"
                className="h-10 object-contain"
              />
            </motion.div>
          </div>
        </section>
      </PageFlipContainer>
    </>
  );
};

export default HomeView;
