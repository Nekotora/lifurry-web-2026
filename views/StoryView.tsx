import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Translations } from '../i18n';
import { publicApi } from '../services/api';
import type {
  WorldviewTabsConfig,
  IdealCityConfig,
  MeteorShowerConfig,
  ResidentPageConfig,
  PassportConfig,
  GeographyConfig,
  GeographyLocation,
} from './admin/pages/types';
import { getDefaultWorldviewConfig } from './admin/pages/types';

interface StoryViewProps {
  t: Translations;
}

/* ================================================================
   Constants
   ================================================================ */

const TABS = [
  { label: '理想城', number: 'NO_01' },
  { label: '流星雨', number: 'NO_02' },
  { label: '居民', number: 'NO_03' },
  { label: '通行证', number: 'NO_04' },
  { label: '地理', number: 'NO_05' },
] as const;

// 默认的介绍文字（如果后台没有配置）
const DEFAULT_INTRO_TEXT =
  '狸想城是一座只存在于"印象"中的城市，传说那里充满着奇幻的生物、有趣的故事、神秘的未知。在人类都市中，少有人知道狸想城的存在，而真正去过狸想城的人类更是寥寥无几。';

// 默认内容（用于后台未配置时的兜底显示）
const DEFAULT_IDEAL_CITY_CONTENT = '狸想城是一座基于"愿望力量"的城市，起初只是一座漂浮在虚空中的孤岛，一切都只停留于"零散的幻想"。但随着人类世界中越来越多充满梦想的人出现，他们在印象世界所制造的"愿力"也越来越强，狸想城也逐渐变得清晰可见。\n哈雷彗星每次接近太阳时，都会喷射出大量尘埃和碎石，逐渐在轨道上形成一条广阔的"尘埃带"。地球每年在5月和10月穿越这片区域时，这些微小颗粒进入大气层并燃烧，便在夜空中化作规模宏大的流星雨。\n而人类若想进入狸想城，就必须把握住每年"愿望力量"最为集中的窗口期，也正是对应这两场流星雨——10月的猎户座流星雨，以及5月的宝瓶座η流星雨。（至于原因，猜测是每当流星雨来临时许愿的人很多）\n得到电子/纸质邀请函的居民可以前往集合地点，搭乘一辆布满青苔的列车进入到狸想城的世界。但切记要在窗口期内返回，否则将会永远困在印象的世界中。';

const DEFAULT_METEOR_PARAGRAPHS = [
  '猎户座流星雨出现在每年10月，是一场活跃周期从10月上旬持续到11月上旬的流星雨，通常在10月21日前后达到极大。它的母体同样是哈雷彗星。流星的辐射点位于猎户座附近，因此得名。在理想条件下，这场流星雨的理论极大天顶流量通常在每小时15到25颗之间，而在部分年份中，受彗星尘埃密度影响，流量甚至可能短暂上升到每小时40颗以上。猎户座流星雨的一个显著特征是速度极快，流星进入地球大气层时的速度约为每秒66公里，是已知流星雨中速度最快的类型之一。正因为速度极高，它往往能产生明亮的火流星，并留下持续数秒甚至十几秒的烟痕，给人一种猛烈、锋利、仿佛撕裂夜空的视觉感受。最佳观测时间通常在后半夜到清晨，尤其是凌晨两点之后。',
  '宝瓶座η流星雨发生在每年5月，活跃期大致从4月中旬持续到5月下旬，极大期多出现在5月5日前后。它同样源自哈雷彗星留下的尘埃带，流星的辐射点位于宝瓶座η星附近。与猎户座流星雨一样，这些流星进入大气层时的速度也接近每秒66公里，因此亮度高、轨迹长，火流星出现的比例较大。在北半球，宝瓶座η流星雨在极大期的理论流量通常为每小时20到30颗，而在南半球，由于辐射点高度更高，观测条件更好，流量可达到每小时40到60颗。它的最佳观测时间集中在黎明前的几个小时，往往伴随着天空逐渐泛白的过程，因此常被描述为"在晨光中划过夜空"的流星雨，给人一种苏醒、启程和希望将至的感觉。',
];

const DEFAULT_RESIDENT_INTRO = '比起喧闹的环境，雾狸更倾向于独处的环境。\n他的工作通常都在幕后进行，包括调查人类的居住环境、为整个城市规划、策展、确保接触季和庆典可以正常举行。';

const DEFAULT_PASSPORT_CONTENT = '通行证是进入狸想城的必要证件，参与接触季与庆典季的人类需要佩戴证件进入会场。任何美术风格和设定完善度达标的作品都可以在lifury.com上申请成为狸想城居民，成为居民后即可通过网站购买狸想城通行证。';

const DEFAULT_GEOGRAPHY_INTRO = '狸想城的大门，位于狸想城的地面层，这里有着纪念开拓者们的雄狮纪念碑，迎接狸想城游客与新居民的登岛中心，以及高大雄伟的石桥城电梯。';

const DEFAULT_LOCATIONS: GeographyLocation[] = [
  { id: 'loc-1', name: '纪念碑区', thumbnail: '/sucai/910.png', mainImage: '/sucai/911.png' },
  { id: 'loc-2', name: '登岛中心', thumbnail: '/sucai/910.png', mainImage: '/sucai/911.png' },
  { id: 'loc-3', name: '石桥城电梯', thumbnail: '/sucai/910.png', mainImage: '/sucai/911.png' },
];

const TRANSITION = { duration: 0.35, ease: 'easeInOut' } as const;

/* ================================================================
   Shared Sub-components
   ================================================================ */

/** 4-pointed smooth-ray star */
const StarIcon: React.FC<{ color: string; size?: number }> = ({ color, size = 25 }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" fill="none">
    <path
      d="M13 0C14.5 9 17 11.5 26 13C17 14.5 14.5 17 13 26C11.5 17 9 14.5 0 13C9 11.5 11.5 9 13 0Z"
      fill={color}
    />
  </svg>
);

/** Orange divider */
const OrangeDivider: React.FC<{ width?: number | string }> = ({ width = 425 }) => (
  <div
    className="h-1 bg-lifurry-orange"
    style={{ width: typeof width === 'number' ? width : width }}
  />
);

/** Tilted polaroid photo frame */
const TiltedPhoto: React.FC<{
  rotation?: number;
  w?: number;
  h?: number;
  src?: string;
  style?: React.CSSProperties;
}> = ({ rotation = 0, w = 258, h = 345, src, style }) => (
  <div
    className="overflow-hidden flex-shrink-0 bg-gray-100"
    style={{
      width: w,
      height: h,
      transform: `rotate(${rotation}deg)`,
      border: '8px solid #fff',
      boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
      ...style,
    }}
  >
    {src && <img src={src} alt="" className="w-full h-full object-cover" />}
  </div>
);

/* ================================================================
   Sidebar
   ================================================================ */

const SidebarItem: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, isActive, onClick }) => {
  const color = isActive ? '#7de8d2' : '#df6d0a';

  return (
    <button
      onClick={onClick}
      className="relative cursor-pointer outline-none"
      style={{ width: 160, height: 100 }}
    >
      {/* Star wrapper */}
      <div className="absolute" style={{ left: 0, top: 35, width: 60, height: 60 }}>
        <AnimatePresence>
          {isActive && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute rounded-full bg-white"
              style={{
                width: 45,
                height: 45,
                left: 7.5,
                top: 7.5,
                boxShadow:
                  '0 0 10px 10px rgba(125,232,210,0.5), 0 0 6px 6px rgba(255,224,46,0.35)',
              }}
            />
          )}
        </AnimatePresence>
        <div className="absolute z-10" style={{ left: 14, top: 14 }}>
          <StarIcon color={color} size={32} />
        </div>
      </div>

      {/* Diagonal line */}
      <div
        className="absolute"
        style={{
          left: 30,
          top: 65,
          width: 140,
          height: 0,
          borderTop: `2px dashed ${color}`,
          transform: 'rotate(-30deg)',
          transformOrigin: '0 0',
        }}
      />

      {/* Label */}
      <span
        className="absolute font-bold whitespace-nowrap"
        style={{
          left: 68,
          top: 55,
          color,
          fontFamily: '"Noto Sans SC", sans-serif',
          fontSize: 20,
          fontWeight: 700,
          lineHeight: 1,
          transform: 'rotate(-30deg)',
          transformOrigin: '0 100%',
        }}
      >
        {label}
      </span>
    </button>
  );
};

/* ================================================================
   Content Pages
   ================================================================ */

/** Page 1 - 理想城 */
const IdealCityPage: React.FC<{ config: IdealCityConfig }> = ({ config }) => (
  <div className="flex flex-col md:flex-row gap-8 lg:gap-16">
    <div className="space-y-3 flex-shrink-0 max-w-full md:max-w-[425px]">
      <div className="flex items-end justify-between">
        <img src={config.titleImage || '/sucai/902.png'} alt="Ideal City" className="h-[68px] w-auto object-contain" />
        <span className="text-lifurry-orange text-sm font-medium pb-1" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
          {config.date || 'EDI 2026-01-29'}
        </span>
      </div>
      <OrangeDivider width={425} />
      <p
        className="text-lifurry-dark text-sm leading-relaxed whitespace-pre-line"
        style={{ fontFamily: '"Noto Sans SC", sans-serif' }}
      >
        {config.contentCn || DEFAULT_IDEAL_CITY_CONTENT}
      </p>
    </div>

    {/* Photos */}
    <div
      className="relative hidden md:block flex-shrink-0"
      style={{ width: 320, height: 420, marginLeft: 40 }}
    >
      <TiltedPhoto
        rotation={15}
        w={264}
        h={341}
        src={config.photos?.image1}
        style={{ position: 'absolute', top: 68, left: 0 }}
      />
      <TiltedPhoto
        rotation={0}
        w={258}
        h={345}
        src={config.photos?.image2}
        style={{ position: 'absolute', top: 24, left: 27 }}
      />
    </div>
  </div>
);

/** Page 2 - 流星雨 */
const MeteorShowerPage: React.FC<{ config: MeteorShowerConfig }> = ({ config }) => {
  const paragraphs = config.paragraphs?.length > 0 ? config.paragraphs : DEFAULT_METEOR_PARAGRAPHS;

  return (
    <div className="space-y-3" style={{ maxWidth: 941 }}>
      <div className="flex items-end justify-between" style={{ maxWidth: 941 }}>
        <img src={config.titleImage || '/sucai/903.png'} alt="Meteor Shower" className="h-[68px] w-auto object-contain" />
        <span className="text-lifurry-orange text-sm font-medium pb-1" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
          {config.date || 'EDI 2026-01-29'}
        </span>
      </div>
      <OrangeDivider width="100%" />
      {paragraphs.map((para, index) => (
        <p
          key={index}
          className="text-lifurry-dark text-base leading-relaxed"
          style={{ fontFamily: '"Noto Sans SC", sans-serif' }}
        >
          {para}
        </p>
      ))}
    </div>
  );
};

/** Page 3 - 居民 */
const ResidentPage: React.FC<{ config: ResidentPageConfig }> = ({ config }) => {
  const profiles = config.profiles || [];
  const [profileIndex, setProfileIndex] = useState(config.currentProfileIndex || 0);
  const currentProfile = profiles[profileIndex];
  const nextProfile = profiles.length > 1 ? profiles[(profileIndex + 1) % profiles.length] : null;
  // 优先使用 profile 描述，其次使用 introCn，最后使用默认值
  const description = currentProfile?.description || config.introCn || DEFAULT_RESIDENT_INTRO;
  const image = currentProfile?.image || '/sucai/909.png';

  const handleCycleProfile = () => {
    if (profiles.length > 1) {
      setProfileIndex((prev) => (prev + 1) % profiles.length);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
      {/* Character illustration */}
      <div className="relative flex-shrink-0 hidden md:block" style={{ width: 446, height: 486 }}>
        <AnimatePresence mode="wait">
          <motion.img
            key={profileIndex}
            src={image}
            alt={currentProfile?.name || '雾狸'}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full object-contain"
          />
        </AnimatePresence>

        {/* Next character thumbnail - bottom right */}
        {nextProfile && (
          <button
            onClick={handleCycleProfile}
            className="absolute bottom-2 right-2 w-16 h-16 rounded-lg overflow-hidden border-2 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform z-10"
            title={`切换到 ${nextProfile.name}`}
          >
            <img
              src={nextProfile.image || '/sucai/909.png'}
              alt={nextProfile.name}
              className="w-full h-full object-cover"
            />
          </button>
        )}
      </div>

      {/* Info panel */}
      <div className="space-y-3 max-w-full md:max-w-[350px]">
        <div className="flex items-end justify-between">
          <img src={config.titleImage || '/sucai/904.png'} alt="Residents" className="h-[68px] w-auto object-contain" />
          <span className="text-lifurry-orange text-sm font-medium pb-1" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
            {config.date || 'EDI 2026-01-29'}
          </span>
        </div>
        <OrangeDivider width={350} />
        <AnimatePresence mode="wait">
          <motion.p
            key={profileIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="text-lifurry-dark text-base leading-relaxed whitespace-pre-line"
            style={{ fontFamily: '"Noto Sans SC", sans-serif' }}
          >
            {description}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
};

/** Page 4 - 通行证 */
const PassportPage: React.FC<{ config: PassportConfig }> = ({ config }) => (
  <div className="flex flex-col md:flex-row gap-8 lg:gap-16">
    <div className="space-y-3 flex-shrink-0 max-w-full md:max-w-[425px]">
      <div className="flex items-end justify-between">
        <img src={config.titleImage || '/sucai/905.png'} alt="Passport" className="h-[68px] w-auto object-contain" />
        <span className="text-lifurry-orange text-sm font-medium pb-1" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
          {config.date || 'EDI 2026-01-29'}
        </span>
      </div>
      <OrangeDivider width={425} />
      <p
        className="text-lifurry-dark text-sm leading-relaxed"
        style={{ fontFamily: '"Noto Sans SC", sans-serif' }}
      >
        {config.contentCn || DEFAULT_PASSPORT_CONTENT}
      </p>
    </div>

    {/* Photo */}
    {config.photo && (
      <div
        className="relative hidden md:block flex-shrink-0"
        style={{ width: 320, height: 400, marginLeft: 40 }}
      >
        <TiltedPhoto
          rotation={-12}
          w={264}
          h={341}
          src={config.photo}
          style={{ position: 'absolute', top: 0, left: 71 }}
        />
      </div>
    )}
  </div>
);

/** Page 5 - 地理 */
const GeographyPage: React.FC<{ config: GeographyConfig }> = ({ config }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const locations = config.locations?.length > 0 ? config.locations : DEFAULT_LOCATIONS;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between" style={{ maxWidth: 505 }}>
        <img src={config.titleImage || '/sucai/906.png'} alt="Geography" className="h-[68px] w-auto object-contain" />
        <span className="text-lifurry-orange text-sm font-medium pb-1" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
          {config.date || 'EDI 2026-01-29'}
        </span>
      </div>
      <OrangeDivider width={505} />

      <div className="flex flex-col md:flex-row gap-8 lg:gap-16">
        <div className="flex-shrink-0 space-y-6 max-w-full md:max-w-[505px]">
          <p
            className="text-lifurry-dark text-sm leading-relaxed"
            style={{ fontFamily: '"Noto Sans SC", sans-serif' }}
          >
            {config.introCn || DEFAULT_GEOGRAPHY_INTRO}
          </p>

          {/* Location carousel */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveIndex(prev => (prev - 1 + locations.length) % locations.length)}
              className="w-[42px] h-[42px] rounded-full border-4 border-gray-300 bg-white flex items-center justify-center hover:border-lifurry-orange transition-colors flex-shrink-0"
            >
              <ChevronLeft className="w-4 h-4 text-gray-400" />
            </button>

            <div className="flex gap-4 overflow-hidden">
              {locations.map((loc, i) => (
                <button
                  key={loc.id || i}
                  onClick={() => setActiveIndex(i)}
                  className="flex-shrink-0 bg-[#fff7e5] overflow-hidden transition-all duration-300 transform hover:scale-105"
                  style={{
                    width: 105,
                    height: 105,
                    borderRadius: '0 32px 0 32px',
                    border: i === activeIndex ? '4px solid #df6d0a' : '4px solid #bdbdbd',
                    opacity: i === activeIndex ? 1 : 0.7
                  }}
                >
                  <img src={loc.thumbnail} alt={loc.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <button
              onClick={() => setActiveIndex(prev => (prev + 1) % locations.length)}
              className="w-[42px] h-[42px] rounded-full border-4 border-gray-300 bg-white flex items-center justify-center hover:border-lifurry-orange transition-colors flex-shrink-0"
            >
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Right side: Photo + Label */}
        <div className="flex flex-col gap-4 items-center">
          {/* Photo container */}
          <div
            className="relative hidden md:block flex-shrink-0 overflow-hidden"
            style={{ width: 280, height: 370 }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activeIndex}
                src={locations[activeIndex]?.mainImage}
                alt={locations[activeIndex]?.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="w-full h-full object-contain absolute inset-0"
              />
            </AnimatePresence>
          </div>

          {/* Location label */}
          <div className="hidden md:flex items-center gap-2">
            <div className="w-[3px] bg-lifurry-orange" style={{ height: 20 }} />
            <span
              className="text-lifurry-orange text-xs font-medium"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              {locations[activeIndex]?.name || '纪念碑区'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   Main Component
   ================================================================ */

const StoryView: React.FC<StoryViewProps> = ({ t: _t }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const [worldviewConfig, setWorldviewConfig] = useState<WorldviewTabsConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const touchStartY = useRef(0);
  const scrollTimeout = useRef<NodeJS.Timeout>();

  // 从后台获取配置
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const result = await publicApi.getWorldviewConfig();
        if (result.success && result.data) {
          // 合并默认配置，确保所有字段都有值
          const defaultConfig = getDefaultWorldviewConfig();
          const mergedConfig: WorldviewTabsConfig = {
            ...defaultConfig,
            ...result.data,
            intro: { ...defaultConfig.intro, ...(result.data as any).intro },
            idealCity: { ...defaultConfig.idealCity, ...(result.data as any).idealCity },
            meteorShower: { ...defaultConfig.meteorShower, ...(result.data as any).meteorShower },
            resident: { ...defaultConfig.resident, ...(result.data as any).resident },
            passport: { ...defaultConfig.passport, ...(result.data as any).passport },
            geography: { ...defaultConfig.geography, ...(result.data as any).geography },
          };
          setWorldviewConfig(mergedConfig);
        } else {
          // 使用默认配置
          setWorldviewConfig(getDefaultWorldviewConfig());
        }
      } catch (error) {
        console.error('获取世界观配置失败:', error);
        setWorldviewConfig(getDefaultWorldviewConfig());
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  // 获取当前标签页的内容组件
  const renderContent = () => {
    if (!worldviewConfig) return null;

    switch (activeTab) {
      case 0:
        return <IdealCityPage config={worldviewConfig.idealCity} />;
      case 1:
        return <MeteorShowerPage config={worldviewConfig.meteorShower} />;
      case 2:
        return <ResidentPage config={worldviewConfig.resident} />;
      case 3:
        return <PassportPage config={worldviewConfig.passport} />;
      case 4:
        return <GeographyPage config={worldviewConfig.geography} />;
      default:
        return null;
    }
  };

  // 获取介绍文字
  const introText = worldviewConfig?.intro?.contentCn || DEFAULT_INTRO_TEXT;

  // Debounce/Throttle helper to prevent rapid firing
  const handleScrollAction = useCallback((direction: 'up' | 'down') => {
    if (isScrolling) return;

    if (direction === 'down' && activeTab < TABS.length - 1) {
      setIsScrolling(true);
      setActiveTab(prev => prev + 1);
    } else if (direction === 'up' && activeTab > 0) {
      setIsScrolling(true);
      setActiveTab(prev => prev - 1);
    }

    // Unlock scrolling after transition duration
    clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => {
      setIsScrolling(false);
    }, 600); // 0.6s buffer for animation
  }, [activeTab, isScrolling]);

  // Handle Wheel Events
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();

      const threshold = 30;
      if (Math.abs(e.deltaY) > threshold) {
        if (e.deltaY > 0) {
          handleScrollAction('down');
        } else {
          handleScrollAction('up');
        }
      }
    };

    const container = document.getElementById('story-view-container');
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false });
    }

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
    };
  }, [handleScrollAction]);

  // Handle Touch Events
  useEffect(() => {
    const container = document.getElementById('story-view-container');
    if (!container) return;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const touchEndY = e.changedTouches[0].clientY;
      const diff = touchStartY.current - touchEndY;
      const threshold = 50;

      if (Math.abs(diff) > threshold) {
        if (diff > 0) {
          handleScrollAction('down');
        } else {
          handleScrollAction('up');
        }
      }
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleScrollAction]);

  // 加载中状态
  if (loading) {
    return (
      <div
        className="relative w-full bg-[#fdfdf9] overflow-hidden flex items-center justify-center"
        style={{ height: 'calc(100vh - 80px)' }}
      >
        <div className="text-lifurry-orange text-lg">加载中...</div>
      </div>
    );
  }

  return (
    <div
      id="story-view-container"
      className="relative w-full bg-[#fdfdf9] overflow-hidden"
      style={{ height: 'calc(100vh - 80px)' }}
    >
      <div className="max-w-[1440px] mx-auto relative h-full flex flex-col">
        {/* ── Intro text (fixed across all tabs) ── */}
        <div className="px-4 pt-16 md:pt-[83px] flex-shrink-0">
          <p
            className="md:ml-[338px] max-w-full md:max-w-[764px] text-[#8b8b8b] text-base leading-relaxed"
            style={{ fontFamily: '"Noto Sans SC", sans-serif' }}
          >
            {introText}
          </p>
        </div>

        {/* ── Body: Sidebar + Content ── */}
        <div className="flex flex-col md:flex-row mt-4 flex-1 min-h-0">
          {/* Mobile tab bar */}
          <div className="md:hidden flex gap-2 overflow-x-auto px-4 pb-4 hide-scrollbar flex-shrink-0">
            {TABS.map((tab, i) => (
              <button
                key={i}
                onClick={() => setActiveTab(i)}
                className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors flex-shrink-0 ${i === activeTab
                  ? 'bg-lifurry-orange text-white'
                  : 'bg-gray-100 text-lifurry-dark'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Desktop sidebar */}
          <div
            className="hidden md:flex flex-col flex-shrink-0 gap-[23px]"
            style={{ width: 338, paddingLeft: 0, marginTop: -60 }}
          >
            {TABS.map((tab, i) => (
              <SidebarItem
                key={i}
                label={tab.label}
                isActive={i === activeTab}
                onClick={() => setActiveTab(i)}
              />
            ))}
          </div>

          {/* Content area */}
          <div className="flex-1 min-w-0 px-4 md:px-0 md:pr-12 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={TRANSITION}
                className="h-full"
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryView;
