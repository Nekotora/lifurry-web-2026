/**
 * Default ticket templates — updated to match 2026 Pencil design.
 *
 * Each tier lists ONLY its own unique benefits.
 * The frontend (TicketView.tsx) accumulates benefits cumulatively:
 *   - 普通票 shows Tier 0 benefits
 *   - 赞助   shows Tier 0 + Tier 1 benefits
 *   - 顶赞   shows Tier 0 + Tier 1 + Tier 2 benefits
 */
export const DEFAULT_TICKET_TEMPLATES = [
  {
    name: '普通票权益包',
    originalPrice: '￥338',
    price: '￥298',
    desc: '基础入场与全套周边物料包',
    benefits: [
      '门票/通行证',
      '海报',
      '场刊',
      '吧唧',
      '立牌',
      '钥匙扣',
      '纪念票根',
      '便利贴',
      '物料袋/礼盒',
      '定制亚克力笔',
      '抽奖券',
    ],
  },
  {
    name: '赞助专属权益包',
    price: '￥688',
    desc: '包含普票所有权益及进阶专属装备',
    benefits: [
      '定制身份证',
      '单肩包',
      '兽牌',
      '亚克力砖',
      '赞助合照前排权益',
    ],
  },
  {
    name: '顶赞专属权益包',
    price: '￥998',
    desc: '至高荣耀，包含全部前置权益及顶赞限定礼赠',
    benefits: [
      '顶赞专属全定制身份证',
      '大合照前排专属权益',
      '顶赞专属神秘礼包',
    ],
  },
] as const;
