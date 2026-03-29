import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Translations } from '../i18n';
import { NewsItem } from '../types';
import { publicApi, Content } from '../services/api';
import { safeParseJsonObject } from '../utils/safeJson';
import type { NewsPageConfig, NewsCategoryConfig } from './admin/pages/types';
import { getDefaultNewsPageConfig } from './admin/pages/types';
import {
  parseContentBlocks,
  extractTextPreview,
  ContentBlock,
} from '../components/admin/RichContentEditor';

interface NewsViewProps {
  t: Translations;
  initialSelectedNewsId?: string | null;
}

function contentToNews(content: Content): NewsItem {
  const metadata = safeParseJsonObject(content.metadata);
  // 统一日期格式为点号分隔 (2026.01.12)
  let dateStr = metadata.date || new Date(content.createdAt).toLocaleDateString('zh-CN');
  // 将斜杠和横杠统一替换为点号
  dateStr = dateStr.replace(/[\/\-]/g, '.');
  return {
    id: content.id,
    category: metadata.category || '公告',
    date: dateStr,
    title: content.titleCn,
    excerpt: content.contentCn || '',
    // excerpt for list is text-only preview; full contentCn kept in excerpt for detail parsing
    image: content.image || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80',
  };
}

function parseNewsDate(value: string): number {
  if (!value) return 0;
  const normalized = value.replace(/\./g, '-').replace(/\//g, '-');
  const parts = normalized.split('-').map((part) => part.padStart(2, '0'));
  if (parts.length >= 3) {
    const parsed = Date.parse(`${parts[0]}-${parts[1]}-${parts[2]}`);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  const fallback = Date.parse(value);
  return Number.isNaN(fallback) ? 0 : fallback;
}

// 默认分类颜色（后备）
const DEFAULT_CATEGORY_COLORS: Record<string, string> = {
  '公告': '#df6d0a',
  '活动': '#df0a43',
  '新闻': '#7de8d2',
  '回顾': '#ac9b75',
  '市集': '#5c5e48',
  '社区': '#6b7280',
};

/** Renders rich content blocks (text + images) in the detail view */
const NewsContentBody: React.FC<{
  rawContent: string;
  coverImage: string;
  title: string;
}> = ({ rawContent, coverImage, title }) => {
  const blocks = useMemo(() => parseContentBlocks(rawContent), [rawContent]);
  const hasImageBlocks = blocks.some((b) => b.type === 'image');

  return (
    <div className="space-y-6">
      {blocks.map((block, i) =>
        block.type === 'text' ? (
          block.value.trim() ? (
            <div
              key={i}
              className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-line text-base md:text-lg"
            >
              {block.value}
            </div>
          ) : null
        ) : (
          <figure key={i} className="my-6">
            <div className="flex justify-center">
              <img
                src={
                  block.value.startsWith('http') || block.value.startsWith('/')
                    ? block.value
                    : `/${block.value}`
                }
                alt={block.caption || title}
                className="w-full h-auto rounded-sm shadow-sm"
              />
            </div>
            {block.caption && (
              <figcaption className="text-center text-sm text-gray-400 mt-2">
                {block.caption}
              </figcaption>
            )}
          </figure>
        )
      )}
      {/* Fallback: show cover image at bottom if no inline images */}
      {!hasImageBlocks && coverImage && (
        <div className="mt-12 flex justify-center">
          <img
            src={coverImage}
            alt={title}
            className="max-w-full h-auto rounded-sm shadow-sm max-h-[500px] object-contain"
          />
        </div>
      )}
    </div>
  );
};

const NewsView: React.FC<NewsViewProps> = ({ t, initialSelectedNewsId }) => {
  const nav = useNavigate();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<string>('最新');
  const [selectedNews, setSelectedNewsRaw] = useState<NewsItem | null>(null);
  const setSelectedNews = useCallback((item: NewsItem | null) => {
    setSelectedNewsRaw(item);
    if (item) nav(`/news/${item.id}`, { replace: true });
    else nav('/news', { replace: true });
  }, [nav]);
  const [pageConfig, setPageConfig] = useState<NewsPageConfig>(getDefaultNewsPageConfig());

  // 从配置生成颜色映射
  const categoryColors = useMemo(() => {
    const colors: Record<string, string> = { ...DEFAULT_CATEGORY_COLORS };
    pageConfig.categories.forEach((cat) => {
      colors[cat.name] = cat.color;
    });
    return colors;
  }, [pageConfig.categories]);

  // 生成标签栏（最新 + 配置中 showInTabs 的分类）
  const tabs = useMemo(() => {
    const tabNames = ['最新'];
    pageConfig.categories
      .filter((cat) => cat.showInTabs)
      .forEach((cat) => tabNames.push(cat.name));
    return tabNames;
  }, [pageConfig.categories]);

  const pageSize = pageConfig.pageSize || 10;

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setLoadError(null);

      try {
        // 并行加载配置和新闻
        const [configResult, newsResult] = await Promise.all([
          publicApi.getNewsPageConfig(),
          publicApi.getNews(50),
        ]);

        // 处理配置
        if (configResult.success && configResult.data) {
          const defaultConfig = getDefaultNewsPageConfig();
          setPageConfig({
            ...defaultConfig,
            ...configResult.data,
            categories: (configResult.data as any).categories || defaultConfig.categories,
          } as NewsPageConfig);
        }

        // 处理新闻
        if (newsResult.success) {
          const loaded = (newsResult.data || []).map(contentToNews);
          loaded.sort((a, b) => parseNewsDate(b.date) - parseNewsDate(a.date));
          setNews(loaded);
        } else {
          setNews([]);
          setLoadError('获取新闻失败');
        }
      } catch (error) {
        console.error('加载数据失败:', error);
        setNews([]);
        setLoadError(error instanceof Error ? error.message : '加载新闻失败');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredNews = useMemo(() => {
    if (activeTab === '最新') return news;
    return news.filter(item => item.category === activeTab);
  }, [news, activeTab]);

  const totalPages = Math.max(1, Math.ceil(filteredNews.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const currentNews = useMemo(
    () => filteredNews.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredNews, currentPage, pageSize]
  );

  useEffect(() => {
    setPage(1);
  }, [news.length, activeTab]);

  // Auto-select news item when navigated from homepage
  useEffect(() => {
    if (initialSelectedNewsId && news.length > 0 && !selectedNews) {
      const target = news.find((n) => n.id === initialSelectedNewsId);
      if (target) setSelectedNewsRaw(target);
    }
  }, [initialSelectedNewsId, news]);

  return (
    <div
      className="relative w-full max-w-[1440px] mx-auto min-h-[calc(100vh-80px)]"
      style={{ fontFamily: '"Noto Sans SC", "Source Han Sans SC", sans-serif' }}
    >
      {/* Decorations — only show in list view */}
      {!selectedNews && (<>
        {/* "NEWS" watermark text */}
        <div
          className="absolute pointer-events-none select-none hidden md:block"
          style={{ left: '1066px', top: '95px', fontSize: '48px', lineHeight: 1, color: '#f0f0f0', fontFamily: 'NanoByongGyeHei, serif', letterSpacing: '2px' }}
        >NEWS</div>

        {/* Orange L-shape corner */}
        <div className="absolute hidden md:block" style={{ left: '187px', top: '68px' }}>
          <div style={{ width: '57px', height: '16px', backgroundColor: '#df6d0a' }} />
          <div className="absolute top-0 left-0" style={{ width: '16px', height: '57px', backgroundColor: '#df6d0a' }} />
        </div>

        {/* Orange vertical dashed line */}
        <div className="absolute hidden md:block" style={{ left: '187px', top: '96px', width: '2px', bottom: '80px', borderLeft: '2px dashed #df6d0a' }} />

        {/* Image 90 */}
        <img src="/images/sucai/90.png" alt="" className="absolute hidden md:block" style={{ left: '260px', top: '68px', height: '25px', width: 'auto', objectFit: 'contain', zIndex: 10 }} />
      </>)}

      {/* Main content area - responsive padding */}
      <div className="px-4 pt-6 pb-16 md:px-0 md:pt-[103px] md:pb-[80px] md:ml-[220px]">

        {selectedNews ? (
          /* Detail View */
          <div className="max-w-[1024px] md:pr-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Back Action */}
            <button
              onClick={() => setSelectedNews(null)}
              className="mb-4 md:mb-8 flex items-center gap-2 text-gray-500 hover:text-[#df6d0a] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>返回列表</span>
            </button>

            {/* Article Container — no border/shadow */}
            <div className="min-h-[300px] md:min-h-[600px]">
              {/* Header: Title centered + Badge top-aligned */}
              <div className="flex flex-col items-center mb-4 md:mb-8">
                <div className="flex items-start gap-2 sm:gap-3">
                  <h1 className="text-lg sm:text-xl md:text-2xl font-black text-[#212121] tracking-wide break-words text-center">
                    {selectedNews.title}
                  </h1>
                  <span
                    className="text-white text-[10px] font-medium flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: categoryColors[selectedNews.category] || '#df6d0a',
                      borderRadius: '6px 0 6px 0',
                      padding: '1px 8px',
                      lineHeight: '18px',
                    }}
                  >
                    {selectedNews.category}
                  </span>
                </div>
              </div>

              {/* Meta Line */}
              <div className="flex justify-between items-end border-b border-gray-200 pb-2 sm:pb-3 mb-4 md:mb-8">
                <span className="text-sm sm:text-base md:text-lg font-bold text-gray-700">城中快报</span>
                <span className="font-mono text-xs sm:text-sm md:text-base text-gray-500 font-medium tracking-wide">
                  EDI {selectedNews.date.replace(/\./g, '-')}
                </span>
              </div>

              {/* Content Body — renders text + inline images */}
              <NewsContentBody rawContent={selectedNews.excerpt} coverImage={selectedNews.image} title={selectedNews.title} />
            </div>
          </div>
        ) : (
          /* List View */
          <>
            {/* Tab bar - scrollable on mobile */}
            <div className="flex items-center overflow-x-auto hide-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
              {tabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => { setActiveTab(tab); setPage(1); }}
                  className="text-sm sm:text-base font-bold transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    padding: '6px 24px 6px 18px',
                    backgroundColor: activeTab === tab ? '#df6d0a' : 'transparent',
                    color: activeTab === tab ? '#ffffff' : '#212121',
                    border: 'none',
                    outline: 'none',
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Horizontal divider */}
            <div
              className="w-full max-w-full md:max-w-[369px]"
              style={{
                height: '2px',
                backgroundColor: '#dfdedc',
                marginTop: '6px',
              }}
            />

            {/* News list */}
            <div
              className="flex flex-col gap-4 sm:gap-6 md:gap-[38px] mt-4 max-w-[1024px]"
            >
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <RefreshCw className="w-8 h-8 text-[#df6d0a] animate-spin" />
                </div>
              ) : loadError ? (
                <div className="rounded-lg border border-orange-200 bg-orange-50/60 p-5 text-orange-700 text-sm">
                  {loadError}
                </div>
              ) : currentNews.length === 0 ? (
                <div className="py-20 text-center">
                  <p style={{ color: '#5c5e48', opacity: 0.6 }}>暂无已发布的新闻内容</p>
                  <p
                    className="mt-2 font-mono text-xs uppercase tracking-widest"
                    style={{ color: '#5c5e48', opacity: 0.4 }}
                  >
                    请在后台「新闻管理」中创建并发布（PUBLISHED）
                  </p>
                </div>
              ) : (
                <>
                  {currentNews.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      onClick={() => setSelectedNews(item)}
                      className="relative overflow-hidden cursor-pointer transition-shadow hover:shadow-lg w-full md:w-[1024px] md:h-[240px]"
                      style={{
                        backgroundColor: '#ffffff',
                        border: '2px solid #f0f0f0',
                      }}
                    >
                      {/* Mobile: horizontal compact card / Desktop: horizontal card with absolute positioning */}

                      {/* Cover image */}
                      <div className="w-full aspect-[2.5/1] sm:aspect-[2/1] md:absolute md:left-0 md:top-0 md:w-[360px] md:h-[240px] overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>

                      {/* Content area */}
                      <div
                        className="flex flex-col gap-1.5 sm:gap-2 p-3 sm:p-5 md:absolute md:p-0 md:left-[386px] md:top-[23px] md:w-[425px]"
                      >
                        {/* Category badge + date */}
                        <div className="flex items-center gap-3">
                          <span
                            className="text-white text-sm sm:text-base font-medium flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: categoryColors[item.category] || '#df6d0a',
                              borderRadius: '12px 0 12px 0',
                              padding: '0 12px',
                              lineHeight: '26px',
                            }}
                          >
                            {item.category}
                          </span>
                          <span
                            className="text-sm sm:text-base font-bold"
                            style={{ color: '#212121' }}
                          >
                            {item.date}
                          </span>
                        </div>

                        {/* Title */}
                        <h3
                          className="text-base sm:text-lg md:text-xl font-bold leading-tight"
                          style={{ color: '#212121', margin: 0 }}
                        >
                          {item.title}
                        </h3>

                        {/* Excerpt / description (text-only preview) */}
                        <p
                          className="text-xs sm:text-sm md:text-base font-normal leading-relaxed"
                          style={{
                            color: '#5c5e48',
                            margin: 0,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {extractTextPreview(item.excerpt, 200)}
                        </p>
                      </div>
                    </motion.div>
                  ))}

                  {/* Pagination */}
                  {filteredNews.length > pageSize && (
                    <div className="flex items-center justify-center gap-3 sm:gap-4 pt-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); setPage(prev => Math.max(1, prev - 1)); }}
                        disabled={currentPage === 1}
                        className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm transition-colors disabled:opacity-40 cursor-pointer"
                        style={{
                          border: '1px solid rgba(223, 109, 10, 0.4)',
                          color: '#5c5e48',
                          backgroundColor: 'transparent',
                        }}
                      >
                        <ChevronLeft className="w-4 h-4" />
                        上一页
                      </button>
                      <span
                        className="text-xs font-mono"
                        style={{ letterSpacing: '0.3em', color: '#ac9b75' }}
                      >
                        {String(currentPage).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); setPage(prev => Math.min(totalPages, prev + 1)); }}
                        disabled={currentPage === totalPages}
                        className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm transition-colors disabled:opacity-40 cursor-pointer"
                        style={{
                          border: '1px solid rgba(223, 109, 10, 0.4)',
                          color: '#5c5e48',
                          backgroundColor: 'transparent',
                        }}
                      >
                        下一页
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NewsView;
