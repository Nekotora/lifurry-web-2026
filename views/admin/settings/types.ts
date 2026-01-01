export interface SiteSettings {
  
  siteName: {
    cn: string;
    en: string;
    jp: string;
  };
  siteDescription: {
    cn: string;
    en: string;
    jp: string;
  };
  
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  
  socialLinks: {
    bilibili: string;
    weibo: string;
    wechat: string;
    twitter: string;
    qq: string;
  };
  
  ticketLinks: {
    primary: string;
    secondary: string;
    label: string;
  };
  
  icp: string;
}


