
import { Language } from './types';

export const translations: Record<Language, any> = {
  cn: {
    title: '狸想城',
    subtitle: '一场只存在于“印象”中的奇幻福瑞盛会',
    nav: {
      story: '世界观',
      residents: '城中居民',
      tickets: '入城邀请',
      getTickets: '获取邀请函'
    },
    hero: {
      location: '印象世界 · 极北',
      date: '10月 猎户座流星雨期',
      tagline: '搭乘苔藓列车，前往愿望汇聚之地'
    },
    story: {
      title: '狸想城的起源',
      desc: '狸想城是一座基于“愿望力量”的城市，起初只是一座漂浮在虚空中的孤岛。随着人类世界中梦想的汇聚，它逐渐变得清晰。',
      entryTitle: '如何进入狸想城',
      entryDesc: '人类必须在愿力最强的窗口期——10月猎户座或5月宝瓶座流星雨降临时，持邀请函搭乘布满青苔的列车方可进入。',
      residentsTitle: '城中居民',
      residentsDesc: '这里居住着各种原创设定与艺术作品。任何美术风格达标的作品都可申请成为居民。'
    },
    tickets: {
      title: '通行权限',
      subtitle: '锁定你的次元频率',
      tiers: [
        { name: '单日通行证', price: '¥149', desc: '包含基础入场许可' },
        { name: '双日联票', price: '¥299', desc: '额外赠送限定居民徽章' },
        { name: '居民特权通', price: '¥899', desc: '包含后台导览与限定周边' }
      ],
      buy: '申请入城',
      purchasing: '同步愿力中...',
      purchased: '申请成功'
    },
    footer: {
      author: '由狸想城委员会策划',
      demo: '演示站点：未进行实际交易'
    },
    view: '查看'
  },
  en: {
    title: 'Liffury',
    subtitle: 'A mystical Furry gathering existing only in "Impressions"',
    nav: {
      story: 'Worldview',
      residents: 'Residents',
      tickets: 'Invitations',
      getTickets: 'Get Tickets'
    },
    hero: {
      location: 'Impression World · North',
      date: 'Oct Orionids Window',
      tagline: 'Board the mossy train to the confluence of wishes'
    },
    story: {
      title: 'Origin of Liffury',
      desc: 'Liffury is a city built on the "Power of Wishes", starting as a floating island in the void, crystallizing as human dreams grow.',
      entryTitle: 'Entering the City',
      entryDesc: 'One must catch the window of the meteor showers in Oct or May, using a moss-covered train with a formal invitation.',
      residentsTitle: 'The Residents',
      residentsDesc: 'The city hosts OCs and art pieces. Any qualifying work can apply for residency via lifurry.com.'
    },
    tickets: {
      title: 'Access Levels',
      subtitle: 'Secure your frequency',
      tiers: [
        { name: 'Day Pass', price: '$25', desc: 'Standard entry permit' },
        { name: 'Weekend Pass', price: '$45', desc: 'Includes limited resident badge' },
        { name: 'Elite Resident', price: '$125', desc: 'Backstage tour & premium merch' }
      ],
      buy: 'Join Liffury',
      purchasing: 'Syncing...',
      purchased: 'Joined'
    },
    footer: {
      author: 'Curated by Liffury Committee',
      demo: 'Demo only: No real transaction'
    },
    view: 'View'
  },
  jp: {
    title: 'リフューリー',
    subtitle: '「印象」の中にのみ存在する幻想的なケモノの街',
    nav: {
      story: '世界観',
      residents: '住民',
      tickets: '招待状',
      getTickets: '招待状を入手'
    },
    hero: {
      location: '印象世界 · 極北',
      date: '10月 オリオン座流星雨期',
      tagline: '苔むした列車に乗り、願いが集まる場所へ'
    },
    story: {
      title: 'リフューリーの起源',
      desc: '「願いの力」に基づく街であり、最初は虚空に浮かぶ孤島でした。夢を持つ人間が増えるにつれ、その姿は鮮明になりました。',
      entryTitle: '入街方法',
      entryDesc: '10月または5月の流星雨の時期に、苔むした列車に乗ってのみ入ることが可能です。窓口期間内に戻らねばなりません。',
      residentsTitle: '街の住民',
      residentsDesc: 'オリジナルのキャラクターや芸術作品が住んでいます。基準を満たせば誰でも住民登録が可能です。'
    },
    tickets: {
      title: '通行権限',
      subtitle: '周波数を固定する',
      tiers: [
        { name: '1日券', price: '¥3500', desc: '基本入場許可' },
        { name: '2日通し券', price: '¥6000', desc: '限定住民バッジ付き' },
        { name: '特別住民パス', price: '¥20000', desc: 'バックステージツアーと限定品' }
      ],
      buy: '入街申請',
      purchasing: '同期中...',
      purchased: '申請完了'
    },
    footer: {
      author: 'リフューリー委員会 企画',
      demo: 'デモサイト：実際の取引は行われません'
    },
    view: '見る'
  }
};
