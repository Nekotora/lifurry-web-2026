




import { contentApi, Content } from './api';
import { MOCK_NEWS } from '../data/mockData';


const DEFAULT_TICKETS = [
  {
    name: '普票',
    originalPrice: '¥338',
    price: '¥298',
    priceLabel: '（特惠）',
    desc: '基础入场与全套周边物料包',
    benefits: [
      '入场门票', '限定海报', '活动场刊', '精美吧唧',
      '定制立牌', '纪念票根', '专属物料礼盒', '定制亚克力笔'
    ]
  },
  {
    name: '赞助',
    price: '¥688',
    desc: '包含普票所有权益及进阶专属装备',
    benefits: [
      '入场门票', '限定海报', '定制实体身份证', '主题单肩包',
      '刻字兽牌', '珍藏亚克力砖', '赞助合照前排权', '专属物料礼盒'
    ]
  },
  {
    name: '顶赞',
    price: '¥998',
    desc: '至高荣耀，包含全部前置权益及顶赞限定礼赠',
    benefits: [
      '入场门票', '顶赞专属全定制身份证', '大合照前排专属权', '顶赞专属神秘礼包',
      '所有普票物料', '所有赞助物料', '全场优先通行', 'VIP休息室权益'
    ]
  }
];


const DEFAULT_EVENT_INFO = {
  season: 'LIFURRY 2025',
  title: '狸想城·2025接触季',
  quote: '"在被绿意吞噬的旧剧场里，一起走向那次遇见"',
  date: '2025年5月1日 - 5月4日',
  duration: '四天三晚',
  location: '上海中庚聚龙酒店',
  address: '上海市闵行区闵虹路80号',
  image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80'
};




export async function initNewsData(): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    
    const existing = await contentApi.getContents({ type: 'NEWS', limit: 1 });
    if (existing.success && existing.data.items.length > 0) {
      return { success: true, count: 0 }; 
    }

    let count = 0;
    for (const news of MOCK_NEWS) {
      await contentApi.createContent({
        type: 'NEWS',
        slug: `news-${news.id}`,
        titleCn: news.title,
        contentCn: news.excerpt,
        image: news.image,
        status: 'PUBLISHED',
        metadata: JSON.stringify({
          category: news.category,
          date: news.date,
        }),
      });
      count++;
    }

    return { success: true, count };
  } catch (error) {
    return { success: false, count: 0, error: error instanceof Error ? error.message : '初始化失败' };
  }
}




export async function initTicketData(): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    let count = 0;
    let created = 0;
    let updated = 0;

    
    const allExisting = await contentApi.getContents({ 
      type: 'TICKET', 
      limit: 100 
    });

    for (let i = 0; i < DEFAULT_TICKETS.length; i++) {
      const ticket = DEFAULT_TICKETS[i];
      
      let slug = `ticket-${i === 0 ? 'pu' : i === 1 ? 'zanzhu' : 'dingzan'}`;

      const ticketData = {
        type: 'TICKET' as const,
        slug,
        titleCn: ticket.name,
        contentCn: ticket.desc,
        sortOrder: i,
        status: 'PUBLISHED' as const,
        metadata: JSON.stringify({
          price: ticket.price,
          originalPrice: ticket.originalPrice,
          priceLabel: ticket.priceLabel,
          benefits: ticket.benefits.map((b: string) => ({ text: b, type: 'basic' })), 
        }),
      };

      
      const existingItem = allExisting.success 
        ? allExisting.data.items.find(item => 
            item.titleCn === ticket.name || 
            item.slug === slug
          )
        : null;

      if (existingItem) {
        
        await contentApi.updateContent(existingItem.id, ticketData);
        updated++;
      } else {
        
        try {
          await contentApi.createContent(ticketData);
          created++;
        } catch (error: unknown) {
          console.error(`创建票务档位失败 ${ticket.name}:`, error);
          
        }
      }
      count++;
    }

    return { 
      success: true, 
      count,
      error: count > 0 ? undefined : '没有票务数据导入'
    };
  } catch (error) {
    return { success: false, count: 0, error: error instanceof Error ? error.message : '初始化失败' };
  }
}




export async function initEventInfoData(): Promise<{ success: boolean; error?: string }> {
  try {
    
    const existing = await contentApi.getContents({ type: 'CONFIG', search: 'event-info', limit: 1 });
    
    const data = {
      type: 'CONFIG' as const,
      slug: 'event-info',
      titleCn: '活动信息配置',
      status: 'PUBLISHED' as const,
      metadata: JSON.stringify(DEFAULT_EVENT_INFO),
    };

    if (existing.success && existing.data.items.length > 0) {
      await contentApi.updateContent(existing.data.items[0].id, data);
    } else {
      await contentApi.createContent(data);
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : '初始化失败' };
  }
}




export async function initFooterConfigData(): Promise<{ success: boolean; error?: string }> {
  try {
    const defaultFooterConfig = {
      authorCn: '狸想城委员会 · 艺术部策划',
      authorEn: 'Lifurry Committee · Art Department',
      authorJp: '狸想城委員会 · アート部企画',
      thanksList: [],
    };

    
    const existing = await contentApi.getContents({ type: 'CONFIG', search: 'footer-config', limit: 1 });
    
    const data = {
      type: 'CONFIG' as const,
      slug: 'footer-config',
      titleCn: '页脚配置',
      status: 'PUBLISHED' as const,
      metadata: JSON.stringify(defaultFooterConfig),
    };

    if (existing.success && existing.data.items.length > 0) {
      await contentApi.updateContent(existing.data.items[0].id, data);
    } else {
      await contentApi.createContent(data);
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : '初始化失败' };
  }
}




export async function initAllData(): Promise<{
  news: { success: boolean; count: number; error?: string };
  tickets: { success: boolean; count: number; error?: string };
  eventInfo: { success: boolean; error?: string };
  footerConfig: { success: boolean; error?: string };
}> {
  const [news, tickets, eventInfo, footerConfig] = await Promise.all([
    initNewsData(),
    initTicketData(),
    initEventInfoData(),
    initFooterConfigData(),
  ]);

  return { news, tickets, eventInfo, footerConfig };
}

