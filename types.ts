
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export type Language = 'cn' | 'en' | 'jp';

export type ViewState = 'home' | 'story' | 'news' | 'profile' | 'tickets';

export interface Resident {
  id: string;
  name: { [key in Language]: string };
  role: { [key in Language]: string };
  image: string;
  category: { [key in Language]: string };
  description: { [key in Language]: string };
  bilibili: string;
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
