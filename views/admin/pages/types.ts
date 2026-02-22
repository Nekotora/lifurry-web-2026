export interface HeroConfig {
  backgroundImage: string;
}

export interface StoryIntroConfig {
  titleCn?: string;
  contentCn: string;
}

export interface FooterConfig {
  authorCn: string;
  authorEn: string;
  authorJp: string;
  thanksList: string[];
}


export type StoryBlockType = 'text';


export interface StoryBlock {
  id: string;
  type: StoryBlockType;

  titleCn?: string;
  contentCn?: string;

  sortOrder: number;
}


export interface StoryConfig {
  blocks: StoryBlock[];
}

// ============================================================
// 世界观标签页配置 - 完整的5个标签页数据结构
// ============================================================

/** 标签页1：理想城 */
export interface IdealCityConfig {
  titleImage: string;        // 标题图片路径 (如 /sucai/902.png)
  date: string;              // 日期标识 (如 EDI 2026-01-29)
  contentCn: string;         // 主要内容（支持\n换行）
  photos: {                  // 右侧照片组
    image1?: string;
    image2?: string;
  };
}

/** 标签页2：流星雨 */
export interface MeteorShowerConfig {
  titleImage: string;        // 标题图片路径
  date: string;
  paragraphs: string[];      // 多段落内容
}

/** 居民档案条目 */
export interface ResidentProfile {
  id: string;
  name: string;              // 角色名 (如 云狸/雾狸)
  role: string;              // 角色职责 (如 外交官/策展人)
  image: string;             // 角色图片
  description: string;       // 角色描述
  tag?: string;              // 项目标签 (如 PROJECT_CLOUD)
}

/** 标签页3：居民 */
export interface ResidentPageConfig {
  titleImage: string;        // 标题图片路径
  date: string;
  introCn: string;           // 简介内容
  profiles: ResidentProfile[]; // 居民档案列表
  currentProfileIndex: number; // 当前显示的居民索引
}

/** 标签页4：通行证 */
export interface PassportConfig {
  titleImage: string;        // 标题图片路径
  date: string;
  contentCn: string;         // 主要内容
  photo?: string;            // 右侧照片
}

/** 地理位置条目 */
export interface GeographyLocation {
  id: string;
  name: string;              // 地点名称
  thumbnail: string;         // 缩略图
  mainImage: string;         // 主图
  description?: string;      // 地点描述
}

/** 标签页5：地理 */
export interface GeographyConfig {
  titleImage: string;        // 标题图片路径
  date: string;
  introCn: string;           // 简介内容
  locations: GeographyLocation[]; // 地点列表
}

/** 世界观标签页配置 - 整合所有5个标签页 */
export interface WorldviewTabsConfig {
  intro: StoryIntroConfig;           // 页面顶部介绍文字
  idealCity: IdealCityConfig;        // 标签1：理想城
  meteorShower: MeteorShowerConfig;  // 标签2：流星雨
  resident: ResidentPageConfig;      // 标签3：居民
  passport: PassportConfig;          // 标签4：通行证
  geography: GeographyConfig;        // 标签5：地理
}

/** 世界观标签页配置的键列表 */
export const WORLDVIEW_TABS_KEYS = [
  'intro',
  'idealCity',
  'meteorShower',
  'resident',
  'passport',
  'geography'
] as const;

/** 获取默认的世界观配置 - 预填充前端已有的文字内容 */
export function getDefaultWorldviewConfig(): WorldviewTabsConfig {
  return {
    intro: {
      titleCn: '',
      contentCn: '狸想城是一座只存在于"印象"中的城市，传说那里充满着奇幻的生物、有趣的故事、神秘的未知。在人类都市中，少有人知道狸想城的存在，而真正去过狸想城的人类更是寥寥无几。',
    },
    idealCity: {
      titleImage: '/sucai/902.png',
      date: 'EDI 2026-01-29',
      contentCn: '狸想城是一座基于"愿望力量"的城市，起初只是一座漂浮在虚空中的孤岛，一切都只停留于"零散的幻想"。但随着人类世界中越来越多充满梦想的人出现，他们在印象世界所制造的"愿力"也越来越强，狸想城也逐渐变得清晰可见。\n哈雷彗星每次接近太阳时，都会喷射出大量尘埃和碎石，逐渐在轨道上形成一条广阔的"尘埃带"。地球每年在5月和10月穿越这片区域时，这些微小颗粒进入大气层并燃烧，便在夜空中化作规模宏大的流星雨。\n而人类若想进入狸想城，就必须把握住每年"愿望力量"最为集中的窗口期，也正是对应这两场流星雨——10月的猎户座流星雨，以及5月的宝瓶座η流星雨。（至于原因，猜测是每当流星雨来临时许愿的人很多）\n得到电子/纸质邀请函的居民可以前往集合地点，搭乘一辆布满青苔的列车进入到狸想城的世界。但切记要在窗口期内返回，否则将会永远困在印象的世界中。',
      photos: {
        image1: '/sucai/93.png',
        image2: '/sucai/94.png',
      },
    },
    meteorShower: {
      titleImage: '/sucai/903.png',
      date: 'EDI 2026-01-29',
      paragraphs: [
        '猎户座流星雨出现在每年10月，是一场活跃周期从10月上旬持续到11月上旬的流星雨，通常在10月21日前后达到极大。它的母体同样是哈雷彗星。流星的辐射点位于猎户座附近，因此得名。在理想条件下，这场流星雨的理论极大天顶流量通常在每小时15到25颗之间，而在部分年份中，受彗星尘埃密度影响，流量甚至可能短暂上升到每小时40颗以上。猎户座流星雨的一个显著特征是速度极快，流星进入地球大气层时的速度约为每秒66公里，是已知流星雨中速度最快的类型之一。正因为速度极高，它往往能产生明亮的火流星，并留下持续数秒甚至十几秒的烟痕，给人一种猛烈、锋利、仿佛撕裂夜空的视觉感受。最佳观测时间通常在后半夜到清晨，尤其是凌晨两点之后。',
        '宝瓶座η流星雨发生在每年5月，活跃期大致从4月中旬持续到5月下旬，极大期多出现在5月5日前后。它同样源自哈雷彗星留下的尘埃带，流星的辐射点位于宝瓶座η星附近。与猎户座流星雨一样，这些流星进入大气层时的速度也接近每秒66公里，因此亮度高、轨迹长，火流星出现的比例较大。在北半球，宝瓶座η流星雨在极大期的理论流量通常为每小时20到30颗，而在南半球，由于辐射点高度更高，观测条件更好，流量可达到每小时40到60颗。它的最佳观测时间集中在黎明前的几个小时，往往伴随着天空逐渐泛白的过程，因此常被描述为"在晨光中划过夜空"的流星雨，给人一种苏醒、启程和希望将至的感觉。',
      ],
    },
    resident: {
      titleImage: '/sucai/904.png',
      date: 'EDI 2026-01-29',
      introCn: '比起喧闹的环境，雾狸更倾向于独处的环境。\n他的工作通常都在幕后进行，包括调查人类的居住环境、为整个城市规划、策展、确保接触季和庆典可以正常举行。',
      profiles: [
        {
          id: 'resident-yunli-1',
          name: '云狸',
          role: '外交官',
          image: '/images/yunli1.png',
          description: '云狸是狸想城的外交官，负责与人类世界的沟通与联络。\n她性格开朗、善于交际，是狸想城中最常出现在人类面前的居民之一。',
          tag: 'PROJECT_CLOUD',
        },
        {
          id: 'resident-wuli',
          name: '雾狸',
          role: '策展人',
          image: '/images/yunli2.png',
          description: '比起喧闹的环境，雾狸更倾向于独处的环境。\n他的工作通常都在幕后进行，包括调查人类的居住环境、为整个城市规划、策展、确保接触季和庆典可以正常举行。',
          tag: 'PROJECT_FOG',
        },
      ],
      currentProfileIndex: 0,
    },
    passport: {
      titleImage: '/sucai/905.png',
      date: 'EDI 2026-01-29',
      contentCn: '通行证是进入狸想城的必要证件，参与接触季与庆典季的人类需要佩戴证件进入会场。任何美术风格和设定完善度达标的作品都可以在lifury.com上申请成为狸想城居民，成为居民后即可通过网站购买狸想城通行证。',
      photo: '/sucai/tongxingcard 1.png',
    },
    geography: {
      titleImage: '/sucai/906.png',
      date: 'EDI 2026-01-29',
      introCn: '理想城是一座基于"愿望力量的城市"，数百年间，无数的"愿望"在此落脚，一层层地将狸想城堆叠成一座数百米高的垂直浮空城。',
      locations: [
        { id: 'loc-1', name: '纪念碑区', thumbnail: '/sucai/910.png', mainImage: '/sucai/911.png', description: '狸想城的大门，位于狸想城的地面层，这里有着纪念开拓者们的雄狮纪念碑，迎接狸想城游客与新居民的登岛中心，以及高大雄伟的石桥城电梯。' },
        { id: 'loc-2', name: '石桥城区', thumbnail: '/sucai/910.png', mainImage: '/sucai/911.png', description: '位于狸想城的上层，庞大的石桥传说源于百年前一次巨大的愿望潮，巨量的愿望涌入导致狸想石堆积成一座高高的石塔，这座石塔在愿望潮结束后轰然倒塌，变成一座悬与地面层之上的巨大石桥。如今，它变成了石桥城区的地基。' },
        { id: 'loc-3', name: '石桥下区', thumbnail: '/sucai/910.png', mainImage: '/sucai/911.png', description: '是狸想城历史最悠久的区域，位于巨大石桥的正下方，这里有着全城最为古老，最为神秘的文化。据说这里还有些不为人知的狸想城的古老秘密。' },
        { id: 'loc-4', name: '主城区', thumbnail: '/sucai/910.png', mainImage: '/sucai/911.png', description: '主城区有着全城最高大的建筑和最繁华的街道，也有着全市最令人心旷神怡的绿地和公园，街道旁，建筑上还有令人兴奋的空中轨道。' },
        { id: 'loc-5', name: '多巴胺区', thumbnail: '/sucai/910.png', mainImage: '/sucai/911.png', description: '位于狸想城的最上层，这里是狸想城最新形成的城区，五彩缤纷的建筑和街道，穿梭于楼宇间的浮空车。这里是狸想城最年轻，最有活力，最有创造力的城区。' },
      ],
    },
  };
}

// ============================================================
// 城中快报配置 - 新闻页面配置
// ============================================================

/** 新闻分类配置 */
export interface NewsCategoryConfig {
  id: string;
  name: string;           // 分类名称
  color: string;          // 分类颜色 (hex)
  showInTabs: boolean;    // 是否在前台标签栏显示
}

/** 城中快报页面配置 */
export interface NewsPageConfig {
  categories: NewsCategoryConfig[];  // 分类列表
  defaultCategory: string;           // 默认分类（用于新建新闻）
  pageSize: number;                  // 每页显示数量
}

/** 默认新闻分类 */
export const DEFAULT_NEWS_CATEGORIES: NewsCategoryConfig[] = [
  { id: 'announcement', name: '公告', color: '#df6d0a', showInTabs: true },
  { id: 'event', name: '活动', color: '#df0a43', showInTabs: true },
  { id: 'news', name: '新闻', color: '#7de8d2', showInTabs: true },
];

/** 获取默认的新闻页面配置 */
export function getDefaultNewsPageConfig(): NewsPageConfig {
  return {
    categories: DEFAULT_NEWS_CATEGORIES,
    defaultCategory: '公告',
    pageSize: 10,
  };
}
