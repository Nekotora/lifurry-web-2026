import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, RefreshCw, FileText, ChevronLeft } from 'lucide-react';
import { Translations } from '../i18n';
import { publicApi, Content } from '../services/api';
import { safeParseJsonObject } from '../utils/safeJson';
import { normalizeImageUrl } from '../utils/urlHelper';

/* ─── Types ──────────────────────────────────────────── */

interface TicketViewProps {
  t: Translations;
  onBuy: () => void;
}

interface TicketCardData {
  name: string;
  price: string;
  originalPrice?: string;
  image?: string;
  benefits: BenefitDisplay[];
}

interface BenefitDisplay {
  text: string;
  color: string;
}

/* ─── Constants (from Pencil design) ─────────────────── */

const TIER_COLORS = ['#45c3ea', '#e059f8', '#fa9020'];
const TIER_BADGE_COLORS = ['#45c4ea', '#e059f8', '#fa9020'];
const TIER_BG_IMAGES = ['images/98.png', 'images/99.png', 'images/100.png'];
const TIER_COVER_IMAGES = ['images/93.png', 'images/94.png', 'images/95.png'];

/** Map API color names to hex values */
const BENEFIT_COLOR_MAP: Record<string, string> = {
  blue: '#45c3ea',
  purple: '#e059f8',
  orange: '#fa9020',
};
const BENEFIT_COLOR_ORDER: Record<string, number> = { '#45c3ea': 0, '#e059f8': 1, '#fa9020': 2 };

/** Benefits grouped by tier, matching the Pencil design exactly */
const TIER_BENEFITS: string[][] = [
  // Tier 0 — Basic (blue #45c3ea)
  ['门票/通行证', '海报', '场刊', '吧唧', '立牌', '钥匙扣', '纪念票根', '便利贴', '物料袋/礼盒', '定制亚克力笔', '抽奖券'],
  // Tier 1 — Sponsor (purple #e059f8)
  ['定制身份证', '单肩包', '兽牌', '亚克力砖', '赞助合照前排权益'],
  // Tier 2 — Elite (orange #fa9020)
  ['顶赞专属全定制身份证', '大合照前排专属权益', '顶赞专属神秘礼包'],
];

const DEFAULT_TICKETS: TicketCardData[] = [
  { name: '普通票权益包', price: '￥298', originalPrice: '￥338', benefits: buildBenefitsForTier(0) },
  { name: '赞助专属权益包', price: '￥688', benefits: buildBenefitsForTier(1) },
  { name: '顶赞专属权益包', price: '￥998', benefits: buildBenefitsForTier(2) },
];

const DEFAULT_EVENT = {
  season: '接触季',
  date: '2026年5月1日至4日',
  duration: '4天3夜',
  location: '上海/闵行/中庚聚龙酒店（紧邻上海南站）',
  year: '2026',
  quote: '一起 ， 走向那次遇见。',
};

interface NoticeData {
  id: string;
  title: string;
  date: string;
  desc: string;
  category?: string;
  image?: string;
}

const DEFAULT_NOTICES: NoticeData[] = [
  {
    id: 'default-notice-1',
    title: '狸想城福瑞主题展会・购票须知',
    date: '2026-01-16',
    desc: '亲爱的福瑞同好们：\n欢迎选购狸想城福瑞主题展会门票！为保障大家的购票体验和权益……',
    category: '公告',
  },
  {
    id: 'default-notice-2',
    title: '狸想城福瑞主题展会・摊主参展须知',
    date: '2026-01-15',
    desc: '尊敬的摊主 / 创作者：\n欢迎加入狸想城福瑞主题展会！为保障展会顺利开展……',
    category: '公告',
  },
];

/** 分类颜色映射 */
const CATEGORY_COLORS: Record<string, string> = {
  '公告': '#df6d0a',
  '活动': '#df0a43',
  '新闻': '#7de8d2',
};

/* ─── Helpers ────────────────────────────────────────── */

/** Build the cumulative benefit list for a given tier index */
function buildBenefitsForTier(tierIndex: number): BenefitDisplay[] {
  const result: BenefitDisplay[] = [];
  for (let ti = 0; ti <= tierIndex && ti < TIER_BENEFITS.length; ti++) {
    const color = TIER_COLORS[ti];
    for (const text of TIER_BENEFITS[ti]) {
      result.push({ text, color });
    }
  }
  return result;
}

/** Normalize API benefits to BenefitDisplay[], sorted by color */
function normalizeBenefitsFromApi(raw: any[]): BenefitDisplay[] {
  return raw.map((b: any) => {
    if (typeof b === 'string') return { text: b, color: '#45c3ea' };
    if (b.color && BENEFIT_COLOR_MAP[b.color]) {
      return { text: b.text || '', color: BENEFIT_COLOR_MAP[b.color] };
    }
    // Legacy format
    if (b.type === 'premium') return { text: b.text || '', color: '#e059f8' };
    return { text: b.text || '', color: '#45c3ea' };
  }).sort((a, b) => (BENEFIT_COLOR_ORDER[a.color] ?? 0) - (BENEFIT_COLOR_ORDER[b.color] ?? 0));
}

/** Map API content to card data */
function contentToCard(content: Content, tierIndex: number): TicketCardData {
  const metadata = safeParseJsonObject(content.metadata);
  const rawBenefits = Array.isArray(metadata.benefits) ? metadata.benefits : [];
  return {
    name: content.titleCn,
    price: metadata.price || '¥0',
    originalPrice: metadata.originalPrice,
    image: content.image ? normalizeImageUrl(content.image) : undefined,
    benefits: rawBenefits.length > 0 ? normalizeBenefitsFromApi(rawBenefits) : buildBenefitsForTier(tierIndex),
  };
}

/* ─── Decorative font helper ─────────────────────────── */
const decorativeFont: React.CSSProperties = {
  fontFamily: '"NanoByongGyeHei", "Noto Sans SC", sans-serif',
};

/* ─── Sub-components ─────────────────────────────────── */

/**
 * Section title — "票务选购" / "展会须知" style.
 * Design: title on left (orange 48px), subtitle + line on right (gray 40px).
 */
/**
 * Section title — "票务选购" / "展会须知" style.
 * Design: title on left (orange 48px).
 * Subtitle ("点击选购") aligned to center (50%), above the line.
 */
function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="mb-8 md:mb-10 relative"
    >
      <div className="flex flex-col md:block h-[120px] md:h-auto">
        {/* Title: Left aligned */}
        <h2
          className="text-4xl md:text-[48px] font-normal text-[#df6d0a] leading-none shrink-0"
          style={decorativeFont}
        >
          {title}
        </h2>

        {/* Subtitle + Line Group: Starts at 50% width */}
        <div className="md:absolute md:left-1/2 md:right-0 md:bottom-2 flex flex-col mt-4 md:mt-0">
          {/* Subtitle: Above the line, aligned to start of this block (which is center of screen) */}
          <span
            className="text-2xl md:text-[40px] font-normal text-[#ededed] leading-none whitespace-nowrap mb-2"
            style={decorativeFont}
          >
            {subtitle}
          </span>
          {/* Line: Full width of the remaining space */}
          <div className="w-full h-[4px] bg-[#ededed]" />
        </div>
      </div>
    </motion.div>
  );
}

/** A single ticket card */
interface TicketCardProps {
  ticket: TicketCardData;
  tierIndex: number;
  delay: number;
  onBuy: () => void;
}

const TicketCard: React.FC<TicketCardProps> = React.memo(({
  ticket,
  tierIndex,
  delay,
  onBuy,
}) => {
  const benefits = ticket.benefits;
  const badgeColor = TIER_BADGE_COLORS[tierIndex];
  const badgeImage = TIER_BG_IMAGES[tierIndex];
  const coverImage = TIER_COVER_IMAGES[tierIndex];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="relative cursor-pointer group flex flex-col"
      onClick={onBuy}
    >
      {/* Corner Badge — Replaced colored div with Image. z-0 to be behind card body */}
      <img
        src={badgeImage}
        alt="Badge"
        className="absolute top-0 left-0 w-[100px] h-[100px] sm:w-[128px] sm:h-[128px] z-0 object-contain"
      />

      {/* Card Body — [128,0,0,0] corner radius. z-10 to sit ON TOP of badge */}
      <div className="relative z-10 w-full max-w-[350px] rounded-tl-[100px] sm:rounded-tl-[128px] bg-white overflow-hidden shadow-[0_3.5px_14px_rgba(0,0,0,0.25)] group-hover:shadow-[0_8px_30px_rgba(0,0,0,0.18)] transition-shadow duration-300 flex-1 flex flex-col">
        {/* Cover Image Area — 324×180 at (13,15) */}
        <div className="mx-[13px] mt-[15px] h-[140px] sm:h-[180px] rounded-tl-[100px] sm:rounded-tl-[128px] bg-gray-100 overflow-hidden relative">
          <img
            src={coverImage}
            alt={ticket.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content Area — starts at y:211, px:25 */}
        <div className="px-[25px] pt-4 pb-6 flex-1">
          {/* Price + Name — vertical, gap 8 */}
          <div className="flex flex-col gap-2 mb-2">
            <div className="flex items-end gap-[10px]">
              <span className="text-[32px] sm:text-[40px] font-bold text-[#df6d0a] leading-none">
                {ticket.price}
              </span>
              {ticket.originalPrice && (
                <span className="text-xl sm:text-2xl text-[#bdbdbd] line-through leading-none font-normal">
                  {ticket.originalPrice}
                </span>
              )}
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[#212121]">
              {ticket.name}
            </h3>
          </div>

          {/* Benefits Grid — 2 columns, items positioned at x:0 and x:150, row gap ~27px */}
          <div className="flex flex-wrap gap-y-[11px] gap-x-0">
            {benefits.map((benefit, bi) => (
              <div key={bi} className="flex items-center gap-[10px] py-0 px-2 w-1/2 shrink-0" style={{ minWidth: 'fit-content' }}>
                <div
                  className="w-[3px] h-[16px] rounded-sm flex-shrink-0"
                  style={{ backgroundColor: benefit.color }}
                />
                <span className="text-[#212121] text-xs sm:text-sm leading-tight whitespace-nowrap">
                  {benefit.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

/** A single notice card — image left, content right */
interface NoticeCardProps {
  notice: NoticeData;
  delay: number;
  onClick?: () => void;
}

const NoticeCard: React.FC<NoticeCardProps> = React.memo(({
  notice,
  delay,
  onClick,
}) => {
  const categoryColor = CATEGORY_COLORS[notice.category || '公告'] || '#df6d0a';
  const coverImage = notice.image ? normalizeImageUrl(notice.image) : 'images/96.png';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="flex flex-col sm:flex-row border-2 border-[#f0f0f0] overflow-hidden bg-white hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      {/* Cover Image — width 360, height stretching */}
      <div className="sm:w-[45%] md:w-[360px] min-h-[180px] bg-gray-100 flex-shrink-0 relative">
        <img src={coverImage} alt="Notice Cover" className="absolute inset-0 w-full h-full object-cover" />
      </div>

      {/* Content — at (386, 23) */}
      <div className="flex-1 p-6">
        <div className="flex items-center gap-3 mb-2">
          {/* Category badge — cornerRadius [12,0,12,0] */}
          <span
            className="inline-flex items-center gap-1 text-xs font-bold text-white px-4 py-1"
            style={{ borderRadius: '12px 0 12px 0', backgroundColor: categoryColor }}
          >
            <FileText className="w-3.5 h-3.5" />
            {notice.category || '公告'}
          </span>
          <span className="text-base font-bold text-[#212121]">
            {notice.date}
          </span>
        </div>
        <h4 className="text-lg sm:text-xl font-bold text-[#212121] mb-2">
          {notice.title}
        </h4>
        <p className="text-[#5c5e48] text-sm sm:text-base leading-relaxed line-clamp-2">
          {notice.desc}
        </p>
      </div>
    </motion.div>
  );
});

/* ─── Main Component ─────────────────────────────────── */

/** 将 API Content 转换为 NoticeData */
function contentToNotice(content: Content): NoticeData {
  const metadata = safeParseJsonObject(content.metadata);
  // 统一日期格式为横杠分隔
  let dateStr = metadata.date || new Date(content.createdAt).toLocaleDateString('zh-CN');
  dateStr = dateStr.replace(/[\/\.]/g, '-');
  return {
    id: content.id,
    title: content.titleCn,
    date: dateStr,
    desc: content.contentCn || '',
    category: metadata.category || '公告',
    image: content.image ? normalizeImageUrl(content.image) : undefined,
  };
}

const TicketView: React.FC<TicketViewProps> = ({ t, onBuy }) => {
  const [tickets, setTickets] = useState<TicketCardData[]>(DEFAULT_TICKETS);
  const [notices, setNotices] = useState<NoticeData[]>(DEFAULT_NOTICES);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedNotice, setSelectedNotice] = useState<NoticeData | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        // 并行加载票务和展会须知
        const [ticketRes, noticeRes] = await Promise.all([
          publicApi.getTickets(),
          publicApi.getTicketNotices(10),
        ]);

        // 处理票务数据
        if (ticketRes.success && ticketRes.data?.length > 0) {
          const loaded = ticketRes.data
            .map((c, i) => contentToCard(c, i))
            .sort((a, b) => {
              const pa = parseInt(a.price.replace(/[^\d]/g, '')) || 0;
              const pb = parseInt(b.price.replace(/[^\d]/g, '')) || 0;
              return pa - pb;
            });
          if (loaded.length > 0) setTickets(loaded);
        }

        // 处理展会须知数据
        if (noticeRes.success && noticeRes.data?.length > 0) {
          const loadedNotices = noticeRes.data.map(contentToNotice);
          setNotices(loadedNotices);
        }
        // 如果没有配置展会须知，保持默认值
      } catch (err) {
        console.error('加载票务数据失败:', err);
        setLoadError(err instanceof Error ? err.message : '加载票务数据失败');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const event = DEFAULT_EVENT;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-[#df6d0a] animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen overflow-x-hidden">
      {/* Error notice */}
      {loadError && (
        <div className="max-w-[1200px] mx-auto px-6 pt-6">
          <div className="rounded-lg border border-orange-200 bg-orange-50/60 p-4 text-orange-700 text-sm">
            {loadError}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          Hero Section
          ═══════════════════════════════════════════════════ */}
      <section className="relative pt-4 md:pt-20">
        {/*
          Image: on mobile = static full-width block;
          on desktop (lg) = absolute on the left, spanning the full hero height.
          This lets the banner + location flow tightly after the title without
          being pushed below the image.
        */}
        <div className="max-w-[1200px] mx-auto px-6 relative">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:absolute lg:left-6 lg:top-0 lg:w-[42%] mb-6 lg:mb-0"
            style={{ zIndex: 10 }}
          >
            {/* Replace Gray placeholder with 896.png. Removed cropping and rounded corners. */}
            <div className="relative">
              <img src="images/896.png" alt="Hero Left" className="w-full h-auto object-contain" />
            </div>
          </motion.div>
        </div>

        {/* Title + Date — right side on desktop */}
        <div className="max-w-[1200px] mx-auto px-6 relative z-[2]">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:pl-[50%]"
          >
            {/* Replace Title + Date with 897.png */}
            <img src="images/897.png" alt="Season and Date" className="w-auto h-auto max-w-[400px]" />
          </motion.div>
        </div>

        {/* Orange duration banner — full width, tight below title */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-[#df6d0a] h-[42px] flex items-center relative z-[2]"
        >
          <div className="max-w-[1200px] mx-auto px-6 w-full">
            <div className="flex items-center gap-2 lg:pl-[50%]">
              <Calendar className="w-5 h-5 text-[#222]" strokeWidth={2.5} />
              <span className="text-white font-bold text-lg">
                {event.duration}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Location + Welcome badge — right side, below banner */}
        <div className="max-w-[1200px] mx-auto px-6 mt-1.5 relative z-[2]">
          <div className="lg:pl-[50%]">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-[#212121] flex-shrink-0" />
              <span className="text-[#212121] font-bold text-base md:text-lg">
                {event.location}
              </span>
            </div>
            <div className="inline-block bg-[#7de8d2] rounded px-4 py-1">
              <span className="text-white font-bold text-sm tracking-wide">
                WELCOME !
              </span>
            </div>
          </div>
        </div>

        {/* Decorative row: cross + quote + year */}
        {/* Decorative row: Replace Cross + Quote + Year with 895.png */}
        <div className="max-w-[1200px] mx-auto px-6 mt-20 md:mt-36 relative z-[2]">
          <img
            src="images/895.png"
            alt="Decorative Element"
            className="w-full h-auto object-contain"
          />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          Ticket Selection Section
          ═══════════════════════════════════════════════════ */}
      <section className="max-w-[1200px] mx-auto px-6 mt-10 md:mt-16 mb-16">
        {/* Removed SectionTitle "票务选购" as requested */}

        {/* Ticket Cards — 3 cards, 350px each. Reduced gap to ensure they fit in 1200px row */}
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 xl:gap-8 items-stretch">
          {tickets.map((ticket, i) => (
            <TicketCard
              key={ticket.name || i}
              ticket={ticket}
              tierIndex={Math.min(i, 2)}
              delay={i * 0.15}
              onBuy={onBuy}
            />
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          Exhibition Notice Section
          ═══════════════════════════════════════════════════ */}
      <section className="max-w-[1200px] mx-auto px-6 mb-16">
        {selectedNotice ? (
          /* Notice Detail View — same style as 城中快报 */
          <div className="max-w-[1024px] animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Back Action */}
            <button
              onClick={() => setSelectedNotice(null)}
              className="mb-8 flex items-center gap-2 text-gray-500 hover:text-[#df6d0a] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>返回列表</span>
            </button>

            {/* Article Container */}
            <div className="bg-white p-4 sm:p-6 md:p-12 border border-gray-100 shadow-sm min-h-[400px] md:min-h-[600px]">
              {/* Header: Title + Badge */}
              <div className="flex flex-col sm:flex-row justify-center items-start sm:items-center gap-2 sm:gap-4 mb-6 md:mb-8">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-[#212121] tracking-wide">
                  {selectedNotice.title}
                </h1>
                <span
                  className="text-white text-base font-medium flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: CATEGORY_COLORS[selectedNotice.category || '公告'] || '#df6d0a',
                    borderRadius: '12px 0 12px 0',
                    padding: '0 16px',
                    lineHeight: '28px',
                  }}
                >
                  {selectedNotice.category || '公告'}
                </span>
              </div>

              {/* Meta Line */}
              <div className="flex justify-between items-end border-b border-gray-200 pb-3 mb-8">
                <span className="text-lg font-bold text-gray-700">展会须知</span>
                <span className="font-mono text-gray-500 font-medium tracking-wide">
                  EDI {selectedNotice.date}
                </span>
              </div>

              {/* Content Body */}
              <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-line text-lg">
                {selectedNotice.desc}
              </div>

              {/* Image */}
              {selectedNotice.image && (
                <div className="mt-12 flex justify-center">
                  <img
                    src={selectedNotice.image}
                    alt={selectedNotice.title}
                    className="max-w-full h-auto rounded-sm shadow-sm max-h-[500px] object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Notice List View */
          <>
            {/* Replace SectionTitle "展会须知" with 898.png */}
            <div className="mb-8 md:mb-10">
              <img src="images/898.png" alt="Exhibition Notice" className="max-w-full h-auto" />
            </div>

            <div className="flex flex-col gap-4 max-w-[1024px]">
              {notices.map((notice, i) => (
                <NoticeCard key={notice.id} notice={notice} delay={i * 0.1} onClick={() => setSelectedNotice(notice)} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default TicketView;
