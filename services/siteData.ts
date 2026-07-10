




import { publicApi, Content } from './api';
import { Resident, NewsItem } from '../types';
import { Language } from '../types';
import { safeParseJsonObject, safeParseJson } from '../utils/safeJson';
import { normalizeImageUrl } from '../utils/urlHelper';


let cachedNews: NewsItem[] | null = null;
let cachedGuests: Resident[] | null = null;
let cachedTickets: TicketTier[] | null = null;
let cachedEventInfo: EventInfo | null = null;
let cachedHeroConfig: HeroConfig | null = null;

export interface TicketTier {
  name: string;
  price: string;
  originalPrice?: string;
  priceLabel?: string;
  desc: string;
  benefits: string[];
  image?: string;
}

export interface EventInfo {
  season: string;
  title: string;
  quote: string;
  date: string;
  duration: string;
  location: string;
  address: string;
  image?: string;
}

export interface HeroConfig {
  locationCn: string;
  locationEn: string;
  locationJp: string;
  dateCn: string;
  dateEn: string;
  dateJp: string;
  titleCn: string;
  titleEn: string;
  titleJp: string;
  subtitleCn: string;
  subtitleEn: string;
  subtitleJp: string;
  backgroundImage: string;
}




function contentToNews(content: Content): NewsItem {
  const metadata = safeParseJsonObject(content.metadata);
  return {
    id: content.id,
    category: metadata.category || '公告',
    date: metadata.date || new Date(content.createdAt).toLocaleDateString('zh-CN').replace(/\//g, '.'),
    title: content.titleCn,
    excerpt: content.contentCn || '',
    image: (() => {
      if (!content.image) {
        return 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80';
      }
      
      const decoded = content.image
        .replace(/&\/#x2F;/g, '/')
        .replace(/&#x2F;/g, '/')
        .replace(/&#x27;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
      
      return normalizeImageUrl(decoded);
    })(),
  };
}




function contentToGuest(content: Content): Resident {
  const metadata = safeParseJsonObject(content.metadata);
  return {
    id: content.id,
    name: {
      cn: content.titleCn,
      en: content.titleEn || content.titleCn,
      jp: content.titleJp || content.titleCn,
    },
    role: {
      cn: metadata.role?.cn || '',
      en: metadata.role?.en || '',
      jp: metadata.role?.jp || '',
    },
    category: {
      cn: metadata.category?.cn || '特邀嘉宾',
      en: metadata.category?.en || 'Special Guest',
      jp: metadata.category?.jp || '特別ゲスト',
    },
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
      
      return normalizeImageUrl(decoded);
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




function contentToTicket(content: Content): TicketTier {
  const metadata = safeParseJsonObject(content.metadata);
  return {
    name: content.titleCn,
    price: metadata.price || '¥0',
    originalPrice: metadata.originalPrice,
    priceLabel: metadata.priceLabel,
    desc: content.contentCn || '',
    benefits: metadata.benefits || [],
    image: (() => {
      if (!content.image) return '';
      
      const decoded = content.image
        .replace(/&\/#x2F;/g, '//') 
        .replace(/&#x2F;/g, '/')
        .replace(/&#x27;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
      
      return normalizeImageUrl(decoded);
    })(),
  };
}




export async function fetchNews(forceRefresh = false): Promise<NewsItem[]> {
  if (cachedNews && !forceRefresh) {
    return cachedNews;
  }

  try {
    const response = await publicApi.getNews(10);
    if (response.success && response.data) {
      cachedNews = response.data.map(contentToNews);
      return cachedNews;
    }
  } catch (error) {
    console.error('获取新闻失败:', error);
  }

  return [];
}




export async function fetchGuests(forceRefresh = false): Promise<Resident[]> {
  if (cachedGuests && !forceRefresh) {
    return cachedGuests;
  }

  try {
    const response = await publicApi.getGuests(20);
    if (response.success && response.data) {
      cachedGuests = response.data.map(contentToGuest);
      return cachedGuests;
    }
  } catch (error) {
    console.error('获取嘉宾失败:', error);
  }

  return [];
}




export async function fetchTickets(forceRefresh = false): Promise<TicketTier[]> {
  if (cachedTickets && !forceRefresh) {
    return cachedTickets;
  }

  try {
    const response = await publicApi.getTickets();
    if (response.success && response.data) {
      cachedTickets = response.data
        .map(contentToTicket)
        .sort((a, b) => {
          
          const priceA = parseInt(a.price.replace(/[^\d]/g, '')) || 0;
          const priceB = parseInt(b.price.replace(/[^\d]/g, '')) || 0;
          return priceA - priceB;
        });
      return cachedTickets;
    }
  } catch (error) {
    console.error('获取票务失败:', error);
  }

  return [];
}




export async function fetchEventInfo(forceRefresh = false): Promise<EventInfo | null> {
  if (cachedEventInfo && !forceRefresh) {
    return cachedEventInfo;
  }

  try {
    const response = await publicApi.getPageConfig('event-info');
    if (response.success && response.data?.metadata) {
      const parsed = safeParseJson(response.data.metadata);
      cachedEventInfo = typeof parsed === 'object' && parsed !== null ? (parsed as EventInfo) : null;
      if (cachedEventInfo?.image) {
        cachedEventInfo.image = normalizeImageUrl(cachedEventInfo.image);
      }
      return cachedEventInfo;
    }
  } catch (error) {
    console.error('获取活动信息失败:', error);
  }

  return null;
}




export async function fetchHeroConfig(forceRefresh = false): Promise<HeroConfig | null> {
  if (cachedHeroConfig && !forceRefresh) {
    return cachedHeroConfig;
  }

  try {
    const response = await publicApi.getPageConfig('hero-config');
    if (response.success && response.data?.metadata) {
      const parsed = safeParseJson(response.data.metadata);
      cachedHeroConfig = typeof parsed === 'object' && parsed !== null ? (parsed as HeroConfig) : null;
      if (cachedHeroConfig?.backgroundImage) {
        cachedHeroConfig.backgroundImage = normalizeImageUrl(cachedHeroConfig.backgroundImage);
      }
      return cachedHeroConfig;
    }
  } catch (error) {
    console.error('获取 Hero 配置失败:', error);
  }

  return null;
}




export function getHeroText(config: HeroConfig | null, lang: Language): {
  location: string;
  date: string;
  title: string;
  subtitle: string;
} {
  if (!config) {
    return {
      location: '',
      date: '',
      title: '',
      subtitle: '',
    };
  }

  const langSuffix = lang === 'cn' ? 'Cn' : lang === 'en' ? 'En' : 'Jp';
  
  return {
    location: config[`location${langSuffix}` as keyof HeroConfig] as string || config.locationCn,
    date: config[`date${langSuffix}` as keyof HeroConfig] as string || config.dateCn,
    title: config[`title${langSuffix}` as keyof HeroConfig] as string || config.titleCn,
    subtitle: config[`subtitle${langSuffix}` as keyof HeroConfig] as string || config.subtitleCn,
  };
}




export function clearCache(): void {
  cachedNews = null;
  cachedGuests = null;
  cachedTickets = null;
  cachedEventInfo = null;
  cachedHeroConfig = null;
}
