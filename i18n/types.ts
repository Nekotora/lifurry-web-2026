export interface NavTranslations {
  home: string;
  story: string;
  news: string;
  profile: string;
  tickets: string;
  login: string;
}

export interface HeroTranslations {
  location: string;
  date: string;
  tagline: string;
}

export interface HomeTranslations {
  storyTitle: string;
  storyDesc: string;
  readMore: string;
  ticketTitle: string;
  ticketDesc: string;
  buyNow: string;
  newsTitle: string;
  newsMore: string;
}

export interface StoryArchive {
  id: string;
  title: string;
  date: string;
  tag: string;
  content: string;
}

export interface StoryProfile {
  name: string;
  role: string;
  desc: string;
  tag: string;
}

export interface StoryEvent {
  id: string;
  month: string;
  monthLabel: string;
  title: string;
  subtitle: string;
  meta: {
    theme: string;
    scale: string;
    feature: string;
  };
  desc: string;
}

export interface StoryTranslations {
  intro: {
    title: string;
    content: string;
  };
  origin: {
    title: string;
    content: string;
  };
  entry: {
    title: string;
    content: string;
    archives: StoryArchive[];
  };
  residents: {
    title: string;
    content: string;
    profiles: StoryProfile[];
  };
  art: {
    title: string;
    content: string;
  };
  events: {
    title: string;
    list: StoryEvent[];
  };
}

export interface NewsTranslations {
  title: string;
  subtitle: string;
}

export interface ProfileCardTranslations {
  nameLabel: string;
  raceLabel: string;
  bioLabel: string;
  upload: string;
  edit: string;
  save: string;
}

export interface ProfileAppItem {
  title: string;
  desc: string;
}

export interface ProfileAppsTranslations {
  market: ProfileAppItem;
  kol: ProfileAppItem;
  volunteer: ProfileAppItem;
  creator: ProfileAppItem;
  apply: string;
  applied: string;
}

export interface ProfileInfoFormTranslations {
  nickname: string;
  qq: string;
  email: string;
  nicknamePlaceholder: string;
  qqPlaceholder: string;
  emailPlaceholder: string;
  save: string;
}

export interface ProfileTranslations {
  title: string;
  tabs: {
    info: string;
    id: string;
    tickets: string;
    apps: string;
    badges: string;
  };
  card: ProfileCardTranslations;
  infoForm: ProfileInfoFormTranslations;
  tickets: {
    empty: string;
    history: string;
  };
  apps: ProfileAppsTranslations;
  badges: {
    empty: string;
    upload: string;
    register: string;
    verified: string;
    pending: string;
    producing: string;
    customizable: string;
  };
  notice: {
    pre: string;
    link: string;
    post: string;
  };
}

export interface TicketTier {
  name: string;
  price: string;
  originalPrice?: string;
  priceLabel?: string;
  desc: string;
  benefits: string[];
}

export interface TicketsTranslations {
  title: string;
  subtitle: string;
  eventInfo: {
    season: string;
    title: string;
    quote: string;
    date: string;
    duration: string;
    location: string;
    address: string;
  };
  sectionTickets?: string;
  sectionTicketsAction?: string;
  sectionNotice?: string;
  sectionNoticeAction?: string;
  tiers: TicketTier[];
  buy: string;
  purchasing: string;
  purchased: string;
}

export interface FooterTranslations {
  author: string;
  demo?: string;
  specialThanksTitle?: string;
  thanksList?: string[];
  icpNumber?: string;
  icpLink?: string;
  policeNumber?: string;
  policeLink?: string;
}

export interface AuthTranslations {
  title: string;
  desc: string;
  username: string;
  code: string;
  sendCode: string;
  submit: string;
  or: string;
  wechat: string;
  qq: string;
  scanHint: string;
  powered: string;
}

export interface Translations {
  title: string;
  subtitle: string;
  nav: NavTranslations;
  hero: HeroTranslations;
  home: HomeTranslations;
  story: StoryTranslations;
  news: NewsTranslations;
  profile: ProfileTranslations;
  tickets: TicketsTranslations;
  footer: FooterTranslations;
  auth: AuthTranslations;
}

