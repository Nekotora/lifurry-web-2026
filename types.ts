
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export type Language = 'cn' | 'en' | 'jp';

export interface Resident {
  id: string;
  name: { [key in Language]: string };
  role: { [key in Language]: string };
  image: string;
  category: { [key in Language]: string };
  description: { [key in Language]: string };
  bilibili: string; // 新增跳转链接
}

export interface Artist {
  id: string;
  name: string;
  genre: string;
  day: string;
  image: string;
  description: string;
  bilibili?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export enum Section {
  HERO = 'hero',
  STORY = 'story',
  RESIDENTS = 'residents',
  TICKETS = 'tickets',
}
