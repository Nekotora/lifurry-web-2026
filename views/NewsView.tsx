import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Translations } from '../i18n';
import { NewsItem } from '../types';
import { publicApi, Content } from '../services/api';
import { safeParseJsonObject } from '../utils/safeJson';

interface NewsViewProps {
  t: Translations;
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

const NewsView: React.FC<NewsViewProps> = ({ t }) => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const response = await publicApi.getNews(20);
        if (response.success) {
          const loaded = (response.data || []).map(contentToNews);
          loaded.sort((a, b) => parseNewsDate(b.date) - parseNewsDate(a.date));
          setNews(loaded);
          return;
        }
        setNews([]);
        setLoadError('获取新闻失败');
      } catch (error) {
        console.error('加载新闻失败:', error);
        setNews([]);
        setLoadError(error instanceof Error ? error.message : '加载新闻失败');
      } finally {
        setLoading(false);
      }
    };

    loadNews();
  }, []);

  const totalPages = Math.max(1, Math.ceil(news.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const currentNews = useMemo(
    () => news.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [news, currentPage]
  );

  useEffect(() => {
    setPage(1);
  }, [news.length]);

  return (
    <div className="max-w-6xl mx-auto px-6 pt-28 pb-28">
      <div className="mb-12">
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-lifurry-gold mb-4">
          <span className="h-px w-10 bg-lifurry-gold/70" />
          <span className="font-mono">CITY.BULLETIN</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-heading font-black text-lifurry-black mb-3">{t.news.title}</h1>
        <p className="text-lifurry-dark/60 font-mono tracking-[0.35em] text-sm uppercase">{t.news.subtitle}</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : (
        <>
          {loadError && (
            <div className="mb-8 rounded-2xl border border-orange-200 bg-orange-50/60 p-5 text-orange-700 text-sm font-zh">
              {loadError}
            </div>
          )}

          {news.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-lifurry-dark/60 font-zh">暂无已发布的新闻内容</p>
              <p className="mt-2 text-lifurry-dark/40 font-mono text-xs uppercase tracking-widest">
                请在后台「新闻管理」中创建并发布（PUBLISHED）
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {currentNews.map((item, i) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex flex-col md:flex-row gap-8 items-stretch bg-white p-6 rounded-[2rem] border border-lifurry-gold/20 hover:shadow-xl hover:shadow-orange-900/5 transition-all group cursor-pointer"
                >
                  <div className="w-full md:w-1/3 aspect-[4/3] rounded-[1.5rem] overflow-hidden shrink-0">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center py-4 pr-4">
                    <div className="flex items-center gap-4 mb-4">
                      <span className="bg-orange-100 text-lifurry-orange px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{item.category}</span>
                      <span className="text-lifurry-dark/40 text-xs font-mono">{item.date}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-lifurry-black mb-4 group-hover:text-lifurry-orange transition-colors">{item.title}</h3>
                    <p className="text-lifurry-dark/70 font-zh leading-relaxed line-clamp-3">{item.excerpt}</p>
                  </div>
                </motion.div>
              ))}
              {news.length > pageSize && (
                <div className="flex items-center justify-center gap-4 pt-4">
                  <button
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="flex items-center gap-2 px-4 py-2 border border-lifurry-gold/40 rounded-full text-sm text-lifurry-dark hover:border-lifurry-orange hover:text-lifurry-orange transition-colors disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    上一页
                  </button>
                  <span className="text-xs font-mono tracking-[0.3em] text-lifurry-gold">
                    {String(currentPage).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
                  </span>
                  <button
                    onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-2 px-4 py-2 border border-lifurry-gold/40 rounded-full text-sm text-lifurry-dark hover:border-lifurry-orange hover:text-lifurry-orange transition-colors disabled:opacity-40"
                  >
                    下一页
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NewsView;
