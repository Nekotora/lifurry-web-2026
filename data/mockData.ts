import { NewsItem, Resident } from '../types';

export const MOCK_NEWS: NewsItem[] = [
  {
    id: 'n1',
    category: '公告',
    date: '2024.12.15',
    title: '关于2025接触季（5月）定档通知',
    excerpt: '哈雷彗星的尘埃带即将再次经过地球轨道。委员会确认，下一次愿力窗口期将于5月1日开启。请各位居民做好返程准备，清理飞行石上的苔藓。',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80'
  },
  {
    id: 'n2',
    category: '回顾',
    date: '2024.10.05',
    title: '猎户座流星雨庆典圆满落幕',
    excerpt: '超过3000名居民在旧剧场共同目睹了火流星划破夜空的瞬间。今年的庆典季愿力值达到了历史峰值，云端废墟的实体化程度提升了15%。',
    image: 'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?w=800&q=80'
  },
  {
    id: 'n3',
    category: '市集',
    date: '2024.09.20',
    title: '废墟集市摊主招募计划启动',
    excerpt: '想在石墙下开一家属于自己的魔法杂货铺吗？第12期市集摊主申请通道现已开启，寻找会发光的矿石商人与遗迹探险家。',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80'
  }
];

export const GUESTS: Resident[] = [
  {
    id: 'g1',
    name: { cn: '演武大虎', en: 'Yanwu Tiger', jp: 'エンムタイガー' },
    role: { cn: '旧剧场指挥', en: 'Theater Conductor', jp: '劇場の指挥者' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: 'resource/lifurry-yanwu.jpg',
    description: {
      cn: '在被绿意覆盖的旧剧场里，他是唯一记得那架钢琴旋律的人。用镜头捕捉愿力，用快门记录永恒。',
      en: 'In the theater covered in green, he is the only one who remembers the melody of that old piano.',
      jp: '緑に覆われた旧劇場で、钢琴的メロディーを觉えている唯一の人。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g2',
    name: { cn: '银碳Gintan', en: 'Gintan', jp: 'ギンタン' },
    role: { cn: '风之使者', en: 'Wind Messenger', jp: '风の使者' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: 'resource/lifurry-yintan.jpg',
    description: {
      cn: '随着流星雨而至的顶级舞者，他的动作在草坪上划过，带起属于狸想城的温热季风。',
      en: 'A top dancer who arrives with the meteor shower, his moves carrying the warm monsoon of Liffury.',
      jp: '流星群と共に现れたトップダンサー。彼の动きはリフューリー前温かい季节风を运びます。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g3',
    name: { cn: '一块电鹿板', en: 'Circuit Deer', jp: '回路ジカ' },
    role: { cn: '石刻守护', en: 'Stone Guardian', jp: '石の守護者' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: 'resource/lifurry-dianlu.jpg',
    description: {
      cn: '守护着那些刻在古老石墙上的幻想。他负责将苔藓下的电磁波转化为城市跳动的心率。',
      en: 'Guarding the fantasies carved on old stone walls, converting waves into the city\'s pulse.',
      jp: '古い石壁に刻まれた幻想を守り、电磁波を街的鼓动に変える者。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  },
  {
    id: 'g4',
    name: { cn: '魔法少年电池er', en: 'Battery-er', jp: '魔法少年バッテリー' },
    role: { cn: '飞行石同步', en: 'Aether Sync', jp: 'エーテル同期' },
    category: { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    image: 'resource/lifurry-dianchi.jpg',
    description: {
      cn: '寻找坠落飞行石的少年。他的镜头不仅能看清云海，还能听见流星划过空气的低鸣。',
      en: 'A young man searching for fallen flight stones. His lens hears the hum of shooting stars.',
      jp: '坠落した飞行石を探す少年。彼のレンズは流星的鸣き声を聞くことができます。'
    },
    bilibili: 'https://space.bilibili.com/37495776'
  }
];

