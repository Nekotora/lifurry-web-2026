import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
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

const NewsView: React.FC<NewsViewProps> = ({ t }) => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const response = await publicApi.getNews(20);
        if (response.success) {
          setNews((response.data || []).map(contentToNews));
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

  return (
    <div className="max-w-5xl mx-auto px-6 pt-32 pb-32">
      <div className="mb-20">
         <h1 className="text-6xl md:text-8xl font-heading font-black text-emerald-950 mb-4">{t.news.title}</h1>
         <p className="text-emerald-900/40 font-mono tracking-widest text-lg uppercase">{t.news.subtitle}</p>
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
              <p className="text-emerald-900/50 font-zh">暂无已发布的新闻内容</p>
              <p className="mt-2 text-emerald-900/30 font-mono text-xs uppercase tracking-widest">
                请在后台「新闻管理」中创建并发布（PUBLISHED）
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-12">
              {news.map((item, i) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex flex-col md:flex-row gap-8 items-stretch bg-white/60 p-6 rounded-[2.5rem] border border-emerald-50 hover:bg-white hover:shadow-xl hover:shadow-emerald-900/5 transition-all group cursor-pointer"
                >
                  <div className="w-full md:w-1/3 aspect-[4/3] rounded-[2rem] overflow-hidden shrink-0">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center py-4 pr-4">
                    <div className="flex items-center gap-4 mb-4">
                      <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{item.category}</span>
                      <span className="text-emerald-900/30 text-xs font-mono">{item.date}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-emerald-950 mb-4 group-hover:text-orange-500 transition-colors">{item.title}</h3>
                    <p className="text-emerald-900/60 font-zh leading-relaxed line-clamp-3">{item.excerpt}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NewsView;
