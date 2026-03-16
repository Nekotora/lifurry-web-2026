import { Translations } from '../types';

export const cn: Translations = {
  title: '狸想城',
  subtitle: '一起走向那次遇见。',
  nav: {
    home: '首页',
    story: '世界观',
    news: '城中快报',
    profile: '个人中心',
    tickets: '票务大厅',
    login: '登入居民系统'
  },
  hero: {
    location: '2025接触季 · 上海',
    date: '5月1日 - 5月4日 (四天三夜)',
    tagline: '搭乘苔藓列车，前往愿望汇聚之地'
  },
  home: {
    storyTitle: '关于狸想城',
    storyDesc: '狸想城是一座只存在于"印象"中的城市。在人类都市中，少有人知道它的存在。它基于"愿望力量"构建，起初只是虚空孤岛，随着梦想的汇聚而逐渐清晰。',
    readMore: '阅读完整设定',
    ticketTitle: '入城通行证',
    ticketDesc: '2025 接触季 (5月) 门票火热预售中。',
    buyNow: '前往票务大厅',
    newsTitle: '近期动态',
    newsMore: '查看全部快报'
  },
  story: {
    intro: {
      title: '印象中的城市',
      content: '狸想城是一座只存在于"印象"中的城市，传说那里充满着奇幻的生物、有趣的故事、神秘的未知。在人类都市中，少有人知道狸想城的存在，而真正去过狸想城的人类更是寥寥无几。'
    },
    origin: {
      title: '起源：愿力的孤岛',
      content: '狸想城是一座基于"愿望力量"的城市，起初只是一座漂浮在虚空中的孤岛，一切都只停留于"零散的幻想"。但随着人类世界中越来越多充满梦想的人出现，他们在印象世界所制造的"愿力"也越来越强，狸想城也逐渐变得清晰可见。'
    },
    entry: {
      title: '入城：追逐彗星的尘埃',
      content: '哈雷彗星每次接近太阳时，都会喷射出大量尘埃和碎石，逐渐在轨道上形成一条广阔的"尘埃带"。地球每年在5月和10月穿越这片区域时，这些微小颗粒进入大气层并燃烧，便在夜空中化作规模宏大的流星雨。\n\n人类若想进入狸想城，就必须把握住每年"愿望力量"最为集中的窗口期。得到电子/纸质邀请函的居民可以前往集合地点，搭乘一辆布满青苔的列车进入到狸想城的世界。',
      archives: [
        {
          id: 'aquariids',
          title: '宝瓶座η流星雨',
          date: 'MAY (05)',
          tag: 'ARRIVAL',
          content: '【天文数据】\n母体：1P/Halley (哈雷彗星)\n活跃期：4月19日 - 5月28日\n极大期：5月5日前后\nZHR (天顶每时出现率)：40-85\n\n【观测特征】\n宝瓶座η流星雨的群内流星速度极快（约66km/s），常伴有明亮且持久的余迹（Persistent trains）。由于辐射点位于宝瓶座η星（Eta Aquarii）附近，在北半球观测时，辐射点通常在黎明前1-2小时升起，因此它常被描述为"在晨光中划过夜空"的流星雨。\n\n【狸想城档案】\n它象征着"苏醒与启程"。当第一颗η流星划破晨曦时，旧剧场的放映机将自动运转，被苔藓覆盖的列车会发出低鸣，标志着接触季的正式开始。'
        },
        {
          id: 'orionids',
          title: '猎户座流星雨',
          date: 'OCT (10)',
          tag: 'CELEBRATION',
          content: '【天文数据】\n母体：1P/Halley (哈雷彗星)\n活跃期：10月2日 - 11月7日\n极大期：10月21日前后\nZHR (天顶每时出现率)：20-25\n\n【观测特征】\n同样源自哈雷彗星的碎片，猎户座流星雨以稳定、快速和亮流星多著称。猎户座作为冬季星空的霸主，在10月的深夜升起，流星雨的出现预示着寒冷季节的到来，视觉效果清晰而震撼。\n\n【狸想城档案】\n它象征着"狂欢与共鸣"。这是愿力最浓郁的时刻，所有的云端生物都会在此时实体化。居民们会点燃南瓜灯，在星空下举行盛大的游行，共赴一年一度的庆典季。'
        }
      ]
    },
    residents: {
      title: '狸想城人物档案',
      content: '狸想城的运转依赖于两股核心力量：连接外部世界的"云"与构筑内部秩序的"雾"。',
      profiles: [
        {
          name: '云狸 (Yun Li)',
          role: '外交官 / Diplomat',
          desc: '作为狸想城对外的门面，云狸总是充满活力与好奇心。他身着复古飞行员夹克，脖子上挂着防风护目镜，常年驻守在苔藓列车的月台。\n\n他负责在流星雨降临的窗口期，向人类世界发放邀请函，并引导迷途的灵魂穿越云层。他象征着"连接"与"启程"，是所有新居民见到的第一个朋友。',
          tag: 'PROJECT_CLOUD'
        },
        {
          name: '雾狸 (Wu Li)',
          role: '策展人 / Architect',
          desc: '相比于云狸的活跃，雾狸更像是一个沉默的观察者。他通常出没于城市的机械核心区或旧剧场的后台，手中总是拿着复杂的建筑蓝图。\n\n雾狸负责城市的规划、场景的实体化以及庆典的幕后统筹。他利用收集到的"愿力"修复古老的石墙与齿轮，确保这座漂浮城市的稳定。他象征着"构建"与"守护"。',
          tag: 'PROJECT_MIST'
        }
      ]
    },
    art: {
      title: '美术风格：蒸汽与自然的共生',
      content: '这是一个被时间遗忘的复古未来世界。巨大的浮空岛屿上，维多利亚时代的红砖建筑与巨大的黄铜齿轮相互咬合，而这一切又被肆意生长的常春藤与发光的苔藓温柔地包裹。\n\n并没有冰冷的赛博科技，取而代之的是带有温度的手工机械感：铆钉、玻璃真空管、木质螺旋桨飞行器。风是这里的动力，云是这里的海洋。这种"文明在自然中缓慢呼吸"的视觉语言，构成了狸想城独有的美学基调。'
    },
    events: {
      title: '庆典与集会',
      list: [
        {
          id: 'encounter',
          month: '05',
          monthLabel: 'MAY',
          title: '狸想城（接触季）',
          subtitle: '交流与共创',
          meta: { theme: '5月1日为接触日', scale: '500 - 2000人', feature: '分享、互动、参与' },
          desc: '每年5月，伴随宝瓶座η流星雨的来临，狸想城会短暂地向人类世界敞开大门。5月1日被视为狸想城与人类世界的正式接触日，这一时期的活动以"交流与共创"为核心。\n\n展会整体规模通常在500至2000人之间，强调分享、互动与参与感，鼓励创作者、设定作者与观众之间产生真实连接。现场更像是一场正在发生的世界构建实验，人类与狸想城居民在同一空间中对话、合作、交换灵感。'
        },
        {
          id: 'celebration',
          month: '10',
          monthLabel: 'OCT',
          title: '狸想城（庆典季）',
          subtitle: '观看与共鸣',
          meta: { theme: '10月1日为庆典日', scale: '1000 - 3000人', feature: '规模庞大、现象级、传承' },
          desc: '每年10月，随着猎户座流星雨的到来，狸想城迎来一年中最盛大的庆典。10月1日被暂定为狸想城的庆典日，这一时期的活动规模更大、参与人数更多，整体规模通常在1000至3000人之间。\n\n庆典季强调"观看与共鸣"，以大型舞台内容、集中展示和整体氛围营造为主，呈现出强烈的节日感与仪式感。相对亲民的参与门槛与票价，使其成为代表furry文化传承与扩散的现象级活动，也是一年中狸想城最完整、最具冲击力的对外呈现。'
        },
        {
          id: 'gathering',
          month: '???',
          monthLabel: 'UNKNOWN',
          title: '狸想城小聚（紧急召回）',
          subtitle: '深度House Party',
          meta: { theme: '突发事件召回', scale: '100 - 200人', feature: '小而精、私密社交' },
          desc: '在寒暑假期间，狸想城偶尔会因特殊事件或临时议题，向部分居民发出"紧急召回"。这类活动被称为"狸想城小聚"，规模控制在100至200人之间，更偏向私密、松散的house party形态。\n\n小聚以深度交流为目的，强调熟人社交、设定讨论与非公开内容的试运行，常被视为狸想城内部的重要缓冲区与实验场。'
        }
      ]
    }
  },
  news: {
    title: '城中快报',
    subtitle: '来自狸想城报社的最新快讯'
  },
  profile: {
    title: '居民档案',
    tabs: {
      info: '个人信息',
      id: '狸想城身份证',
      tickets: '我的票夹',
      apps: '申请通道',
      badges: '上传兽牌'
    },
    card: {
      nameLabel: '姓名 / NAME',
      raceLabel: '种族 / RACE',
      bioLabel: '愿力寄语 / BIO',
      upload: '更换头像',
      edit: '编辑档案',
      save: '保存档案'
    },
    infoForm: {
      nickname: '昵称',
      qq: 'QQ',
      email: '电子邮箱',
      nicknamePlaceholder: '请输入昵称',
      qqPlaceholder: '请输入QQ号',
      emailPlaceholder: '请输入电子邮箱',
      save: '保存'
    },
    tickets: {
      empty: '暂无有效通行证',
      history: '历史订单'
    },
    apps: {
      market: { title: '市集摊主申请', desc: '在狸想城拥有一间属于自己的小摊位' },
      kol: { title: '宣传大使 (KOL)', desc: '如果您是KOL，可以申请成为我们的宣传大使，解锁更多特惠福利！' },
      volunteer: { title: '志愿者申请', desc: '成为狸想城的工作人员，和我们一起完成梦想' },
      creator: { title: '创作者申请', desc: '成为狸想城的创作者，和我们一起准备专属于您的定制活动（舞蹈节目、故事分享、产品宣发、研讨会等）' },
      apply: '立即申请',
      applied: '审核中'
    },
    badges: {
      empty: '什么都没有...',
      upload: '上传兽牌',
      register: '前往登记',
      verified: '已核验',
      pending: '待核验',
      producing: '制作中',
      customizable: '可定制',
    },
    notice: {
      pre: '若您计划参与',
      link: '狸想城·2025接触季',
      post: '活动，请在3月20日前完善个人信息。届时会根据您所上传的头像、姓名、介绍等信息，为您定制专属卡片。'
    }
  },
  tickets: {
    title: '票务大厅',
    subtitle: '2026 接触季 · 通行证',
    eventInfo: {
      season: '接触季',
      title: '接触季',
      quote: '一起 ， 走向那次遇见。',
      date: '2026年5月1日至4日',
      duration: '4天3夜',
      location: '上海/闵行/中庚聚龙酒店（紧邻上海南站）',
      address: '上海市闵行区中庚聚龙酒店'
    },
    sectionTickets: '票务选购',
    sectionTicketsAction: '点击选购！',
    sectionNotice: '展会须知',
    sectionNoticeAction: '点击阅读！',
    tiers: [
      {
        name: '普通票权益包',
        originalPrice: '￥338',
        price: '￥298',
        desc: '基础入场与全套周边物料包',
        benefits: [
          '门票/通行证', '海报', '场刊', '吧唧', '立牌', '钥匙扣',
          '纪念票根', '便利贴', '物料袋/礼盒', '定制亚克力笔', '抽奖券'
        ]
      },
      {
        name: '赞助专属权益包',
        price: '￥688',
        desc: '包含普票所有权益及进阶专属装备',
        benefits: [
          '定制身份证', '单肩包', '兽牌', '亚克力砖', '赞助合照前排权益'
        ]
      },
      {
        name: '顶赞专属权益包',
        price: '￥998',
        desc: '至高荣耀，包含全部前置权益及顶赞限定礼赠',
        benefits: [
          '顶赞专属全定制身份证', '大合照前排专属权益', '顶赞专属神秘礼包'
        ]
      }
    ],
    buy: '申请入场',
    purchasing: '同步愿力中...',
    purchased: '欢迎回家'
  },
  footer: {
    author: '狸想城委员会 · 艺术部策划',
    demo: '演示站点：未进行实际交易',
    specialThanksTitle: '特别鸣谢',
    thanksList: [
      'StarChaser', 'CloudWalker', 'MossGuardian', 'WindWhisperer',
      'NightOwl', 'SunSeeker', 'RiverFlow', 'StoneHeart',
      'SkyDancer', 'DreamWeaver', 'EchoFinder', 'LightKeeper',
      'ForestSpirit', 'MistTraveler', 'TimeWanderer', 'VoidExplorer'
    ],
    icpNumber: '沪ICP备2026000757号',
    icpLink: 'https://beian.miit.gov.cn/',
    policeNumber: '沪公网安备31011502405082号',
    policeLink: 'http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=31011502405082'
  },
  auth: {
    title: '次元同步',
    desc: '使用次元箱 APP 扫码，或通过以下方式登录。',
    username: '手机号',
    code: '验证码',
    sendCode: '获取验证码',
    submit: '立即启程',
    or: '或通过以下方式',
    wechat: '微信',
    qq: 'QQ',
    scanHint: '打开次元箱扫一扫',
    powered: 'powered by 次元箱'
  }
};

