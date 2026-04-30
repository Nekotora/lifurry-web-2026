





export type Language = 'cn';

export type ViewState = 'home' | 'story' | 'news' | 'profile' | 'tickets' | 'card';

export interface Resident {
  id: string;
  name: string;
  role: string;
  image: string;
  category: string;
  description: string;
  bilibili?: string;
  weibo?: string;
  twitter?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  image: string;
  excerpt: string;
  category: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export interface Artist {
  id: string;
  name: string;
  image: string;
  day: string;
  genre: string;
}
